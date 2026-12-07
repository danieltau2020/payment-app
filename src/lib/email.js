import { supabase } from './supabase';

export async function sendEmail({ to, subject, html, from }) {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: { to, subject, html, from },
    });
    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Email send failed:', err);
    throw err;
  }
}

export function buildBatchNotificationHTML(batch, totalAmount, paymentCount) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1d55f5; color: white; padding: 24px; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0;">CMCA Payment Batch Submitted</h2>
        <p style="margin: 8px 0 0; opacity: 0.9;">Ok Tedi Mining Limited — CR&S Department</p>
      </div>
      <div style="background: white; padding: 24px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
        <p>Hello Finance Team,</p>
        <p>A new payment batch has been submitted for processing:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;"><strong>Batch Number:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${batch.batch_number}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;"><strong>Type:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${batch.batch_type}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;"><strong>Payments:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${paymentCount}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;"><strong>Total Amount:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">K${totalAmount.toLocaleString('en-PG', { minimumFractionDigits: 2 })}</td></tr>
          <tr><td style="padding: 8px;"><strong>Description:</strong></td><td style="padding: 8px;">${batch.description || '—'}</td></tr>
        </table>
        <p>Please process this batch at your earliest convenience.</p>
        <p style="color: #64748b; font-size: 12px; margin-top: 24px;">This is an automated message from the CMCA Payment App.</p>
      </div>
    </div>
  `;
}