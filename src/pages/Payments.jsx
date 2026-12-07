import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { fetchPaymentYears, fetchRegions } from '../lib/query';
import { formatCurrency, formatDateTime } from '../lib/format';
import { Badge, Select, PageHeader, Button } from '../components/ui';
import DataTable from '../components/DataTable';
import { PAYMENT_STATUS } from '../lib/constants';
import { Download, Eye } from 'lucide-react';
import { generatePaymentStatementPDF } from '../lib/pdf';

export default function Payments() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [regions, setRegions] = useState([]);
  const [regionId, setRegionId] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { loadFilters(); }, []);
  useEffect(() => { load(); }, [page, selectedYear, regionId, status, search]);

  async function loadFilters() {
    const [y, r] = await Promise.all([fetchPaymentYears(), fetchRegions()]);
    setYears(y);
    setRegions(r);
    if (y.length) setSelectedYear(y[0].id);
  }

  async function load() {
    if (!selectedYear) return;
    setLoading(true);
    try {
      const from = (page - 1) * 20;
      let query = supabase
        .from('payments')
        .select(`
          *,
          distribution:distribution_id(
            household_population, per_capita_rate,
            village:village_id(village_name, village_code, region:region_id(region_name)),
            household:household_id(dwelling_number, household_number)
          ),
          person:person_id(first_name, last_name, sex)
        `, { count: 'exact' })
        .eq('payment_year_id', selectedYear);

      if (regionId) query = query.eq('distribution.village.region_id', regionId);
      if (status) query = query.eq('payment_status', status);
      if (search) {
        query = query.or(`account_name.ilike.%${search}%,account_number.ilike.%${search}%`);
      }

      query = query.order('created_at', { ascending: false }).range(from, from + 19);
      const { data: rows, error, count } = await query;
      if (error) throw error;

      const mapped = (rows || []).map((r) => ({
        ...r,
        region_name: r.distribution?.village?.region?.region_name,
        village_name: r.distribution?.village?.village_name,
        dwelling_number: r.distribution?.household?.dwelling_number,
        household_number: r.distribution?.household?.household_number,
        first_name: r.person?.first_name,
        last_name: r.person?.last_name,
        sex: r.person?.sex,
        household_population: r.distribution?.household_population,
      }));

      setData(mapped);
      setTotal(count || 0);
      setTotalPages(Math.ceil((count || 0) / 20));
    } catch (err) {
      console.error(err);
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  }

  const handleViewStatement = (row) => {
    generatePaymentStatementPDF(row, row);
    toast.success('Statement downloaded');
  };

  const columns = [
    { key: 'region_name', label: 'Region' },
    { key: 'village_name', label: 'Village' },
    { key: 'dwelling_number', label: 'DW', width: '60px' },
    { key: 'household_number', label: 'HH', width: '60px' },
    {
      key: 'first_name',
      label: 'Name',
      render: (_, r) => `${r.first_name || ''} ${r.last_name || ''}`.trim(),
    },
    { key: 'account_name', label: 'Account Name' },
    { key: 'account_number', label: 'Account #' },
    { key: 'bank', label: 'Bank' },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: (v) => <span className="font-semibold">{formatCurrency(v)}</span>,
    },
    {
      key: 'payment_status',
      label: 'Status',
      render: (v) => <Badge status={v} statusMap={PAYMENT_STATUS} />,
    },
    {
      key: 'payment_date',
      label: 'Date',
      render: (v) => formatDateTime(v),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle="Track all payments across batches"
      />

      <div className="card p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Select
            label="Year"
            value={selectedYear || ''}
            onChange={(e) => { setSelectedYear(Number(e.target.value)); setPage(1); }}
            options={years.map((y) => ({ value: y.id, label: String(y.year) }))}
          />
          <Select
            label="Region"
            value={regionId || ''}
            onChange={(e) => { setRegionId(e.target.value || null); setPage(1); }}
            options={regions.map((r) => ({ value: r.id, label: r.region_name }))}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            options={Object.entries(PAYMENT_STATUS).map(([k, v]) => ({ value: k, label: v.label }))}
          />
          <div />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={20}
        onPageChange={setPage}
        onSearch={(v) => { setSearch(v); setPage(1); }}
        searchValue={search}
        searchPlaceholder="Search by account name or number..."
        actions={(row) => (
          <button
            onClick={() => handleViewStatement(row)}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
            title="View statement"
          >
            <Eye className="h-4 w-4" />
          </button>
        )}
      />
    </div>
  );
}