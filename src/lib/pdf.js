import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency, formatDate, formatDateTime } from './format';
import { APP_NAME, ORG_NAME, DEPT_NAME } from './constants';

const BRAND_BLUE = [29, 85, 245];
const DARK = [15, 23, 42];
const GRAY = [100, 116, 139];

function addHeader(doc, title, subtitle) {
  // Header band
  doc.setFillColor(...BRAND_BLUE);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(APP_NAME.toUpperCase(), 14, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`${ORG_NAME} — ${DEPT_NAME}`, 14, 19);

  doc.setFontSize(8);
  doc.text(`Generated: ${formatDateTime(new Date())}`, 196, 19, { align: 'right' });

  // Title
  doc.setTextColor(...DARK);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 42);

  if (subtitle) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...GRAY);
    doc.text(subtitle, 14, 49);
  }

  return subtitle ? 55 : 48;
}

function addFooter(doc) {
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
    doc.text('CONFIDENTIAL — Ok Tedi Mining Limited', 14, 290);
    doc.text('CMCA Payment System', 196, 290, { align: 'right' });
  }
}

export function generateClientListPDF(clients, filters = {}) {
  const doc = new jsPDF();
  const startY = addHeader(doc, 'Client Register', `Total: ${clients.length} households`);

  const rows = clients.map((c, i) => [
    i + 1,
    c.region_name || '',
    c.village_name || '',
    c.dwelling_number || '',
    c.household_number || '',
    `${c.first_name || ''} ${c.last_name || ''}`.trim(),
    c.sex || '',
    c.household_population || 0,
    c.account_name || '',
    c.account_number || '',
    c.bank || '',
  ]);

  autoTable(doc, {
    startY,
    head: [['#', 'Region', 'Village', 'DW', 'HH', 'Name', 'Sex', 'Pop', 'Account Name', 'Account #', 'Bank']],
    body: rows,
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: BRAND_BLUE, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 8 },
      3: { cellWidth: 10 },
      4: { cellWidth: 10 },
      6: { cellWidth: 10 },
      7: { cellWidth: 10 },
    },
    margin: { left: 10, right: 10 },
  });

  addFooter(doc);
  doc.save(`client-register-${Date.now()}.pdf`);
}

export function generateBatchListPDF(batch, payments) {
  const doc = new jsPDF();
  const total = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const startY = addHeader(
    doc,
    `Payment Batch: ${batch.batch_number}`,
    `${batch.description || ''} • ${payments.length} payments • Total: ${formatCurrency(total)}`
  );

  const rows = payments.map((p, i) => [
    i + 1,
    p.region_name || '',
    p.village_name || '',
    p.dwelling_number || '',
    p.household_number || '',
    `${p.first_name || ''} ${p.last_name || ''}`.trim(),
    p.account_name || '',
    p.account_number || '',
    p.bank || '',
    formatCurrency(p.amount),
  ]);

  autoTable(doc, {
    startY,
    head: [['#', 'Region', 'Village', 'DW', 'HH', 'Head', 'Account Name', 'Account #', 'Bank', 'Amount']],
    body: rows,
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: BRAND_BLUE, textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      9: { halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 10, right: 10 },
    didDrawPage: () => {},
  });

  // Total row
  const finalY = doc.lastAutoTable.finalY + 5;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.text(`TOTAL: ${formatCurrency(total)}`, 196, finalY, { align: 'right' });

  addFooter(doc);
  doc.save(`batch-${batch.batch_number}-${Date.now()}.pdf`);
}

export function generatePaymentStatementPDF(payment, client) {
  const doc = new jsPDF();
  const startY = addHeader(
    doc,
    'Payment Statement',
    `Payment Reference: #${payment.id}`
  );

  let y = startY;
  doc.setFontSize(10);
  doc.setTextColor(...DARK);

  const fields = [
    ['Payment Year', payment.payment_year],
    ['Payment Date', formatDateTime(payment.payment_date)],
    ['Status', payment.payment_status?.toUpperCase() || '—'],
    ['Amount', formatCurrency(payment.amount)],
    ['', ''],
    ['Client Name', `${client?.first_name || ''} ${client?.last_name || ''}`.trim()],
    ['Region', client?.region_name || '—'],
    ['Village', client?.village_name || '—'],
    ['Dwelling #', client?.dwelling_number || '—'],
    ['Household #', client?.household_number || '—'],
    ['Household Population', client?.household_population || '—'],
    ['', ''],
    ['Account Name', payment.account_name || '—'],
    ['Account Number', payment.account_number || '—'],
    ['Bank', payment.bank || '—'],
    ['Branch/BSB', payment.branch_code || '—'],
  ];

  fields.forEach(([label, value]) => {
    if (!label) {
      y += 4;
      return;
    }
    doc.setFont('helvetica', 'bold');
    doc.text(label + ':', 14, y);
    doc.setFont('helvetica', 'normal');
    doc.text(String(value), 80, y);
    y += 7;
  });

  // Signature section
  y += 15;
  doc.setDrawColor(...GRAY);
  doc.line(14, y, 90, y);
  doc.line(120, y, 196, y);
  y += 5;
  doc.setFontSize(9);
  doc.text('Prepared By', 14, y);
  doc.text('Authorized Signature', 120, y);

  addFooter(doc);
  doc.save(`statement-${payment.id}-${Date.now()}.pdf`);
}

export function generateDistributionPDF(distributions, regionName, year) {
  const doc = new jsPDF();
  const total = distributions.reduce((sum, d) => sum + Number(d.total_amount || 0), 0);
  const totalPop = distributions.reduce((sum, d) => sum + Number(d.household_population || 0), 0);

  const startY = addHeader(
    doc,
    `${year} Distribution — ${regionName}`,
    `Households: ${distributions.length} • Population: ${totalPop.toLocaleString()} • Total: ${formatCurrency(total)}`
  );

  const rows = distributions.map((d, i) => [
    i + 1,
    d.village_name || '',
    d.dwelling_number || '',
    d.household_number || '',
    `${d.head_first_name || ''} ${d.head_last_name || ''}`.trim(),
    d.household_population || 0,
    d.per_capita_rate?.toFixed(4) || '0',
    formatCurrency(d.total_amount),
  ]);

  autoTable(doc, {
    startY,
    head: [['#', 'Village', 'DW', 'HH', 'Head of Household', 'Pop', 'Per Capita', 'Amount']],
    body: rows,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: BRAND_BLUE, textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 10, right: 10 },
  });

  const finalY = doc.lastAutoTable.finalY + 5;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.text(`TOTAL DISTRIBUTION: ${formatCurrency(total)}`, 196, finalY, { align: 'right' });

  addFooter(doc);
  doc.save(`distribution-${regionName.replace(/\s+/g, '-')}-${year}-${Date.now()}.pdf`);
}