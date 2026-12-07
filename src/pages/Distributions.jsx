import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { fetchPaymentYears, fetchRegions } from '../lib/query';
import { formatCurrency, formatNumber } from '../lib/format';
import { Card, PageHeader, Button, Select } from '../components/ui';
import DataTable from '../components/DataTable';
import { Calculator, Download, RefreshCw } from 'lucide-react';
import { generateDistributionPDF } from '../lib/pdf';

export default function Distributions() {
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [regions, setRegions] = useState([]);
  const [distributions, setDistributions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => { loadYears(); }, []);
  useEffect(() => { if (selectedYear) loadDistributions(); }, [selectedYear]);

  async function loadYears() {
    const y = await fetchPaymentYears();
    setYears(y);
    if (y.length > 0) setSelectedYear(y[0].id);
    const r = await fetchRegions();
    setRegions(r);
  }

  async function loadDistributions() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('region_distributions')
        .select('*, region:region_id(region_name)')
        .eq('payment_year_id', selectedYear)
        .order('region_id');
      if (error) throw error;
      setDistributions(data || []);
    } catch (err) {
      toast.error('Failed to load distributions');
    } finally {
      setLoading(false);
    }
  }

  const handleCalculate = async () => {
    if (!confirm('This will recalculate all distributions for this year. Continue?')) return;
    setCalculating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-distribution', {
        body: { payment_year_id: selectedYear },
      });
      if (error) throw error;
      toast.success(`Calculated ${data.total_households} household distributions`);
      loadDistributions();
    } catch (err) {
      toast.error(err.message || 'Calculation failed');
    } finally {
      setCalculating(false);
    }
  };

  const handleUpdateAmount = async (id, amount) => {
    const { error } = await supabase
      .from('region_distributions')
      .update({ total_distribution_amount: amount })
      .eq('id', id);
    if (error) {
      toast.error('Update failed');
      return;
    }
    toast.success('Amount updated');
    loadDistributions();
  };

  const handleExportRegion = async (regionId, regionName) => {
    const { data } = await supabase
      .from('payment_distributions')
      .select('*, village:village_id(village_name), person:person_id(first_name, last_name)')
      .eq('payment_year_id', selectedYear)
      .eq('region_id', regionId)
      .order('village_id')
      .order('dwelling_number');

    const mapped = (data || []).map((d) => ({
      ...d,
      village_name: d.village?.village_name,
      head_first_name: d.person?.first_name,
      head_last_name: d.person?.last_name,
    }));

    const year = years.find((y) => y.id === selectedYear)?.year;
    generateDistributionPDF(mapped, regionName, year);
    toast.success('PDF exported');
  };

  const totalBudget = distributions.reduce((s, d) => s + Number(d.total_distribution_amount || 0), 0);
  const totalPop = distributions.reduce((s, d) => s + Number(d.total_region_population || 0), 0);

  const columns = [
    { key: 'region', label: 'Region', render: (_, r) => r.region?.region_name },
    {
      key: 'total_distribution_amount',
      label: 'Budget (PGK)',
      align: 'right',
      render: (v) => <span className="font-semibold">{formatCurrency(v)}</span>,
    },
    {
      key: 'total_region_population',
      label: 'Population',
      align: 'right',
      render: (v) => formatNumber(v),
    },
    {
      key: 'per_capita_rate',
      label: 'Per Capita',
      align: 'right',
      render: (v) => formatCurrency(v),
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => (
        <span className={`badge ${v === 'calculated' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
          {v}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Annual Distributions"
        subtitle="Configure per-region budgets and calculate per-capita distributions"
        action={
          <Button onClick={handleCalculate} disabled={calculating || !selectedYear}>
            {calculating ? <><RefreshCw className="h-4 w-4 animate-spin" /> Calculating...</> : <><Calculator className="h-4 w-4" /> Calculate All</>}
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <Select
            label="Payment Year"
            value={selectedYear || ''}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            options={years.map((y) => ({ value: y.id, label: `${y.year} — ${y.status}` }))}
          />
          <div className="flex-1 grid grid-cols-3 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Total Budget</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(totalBudget)}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Total Population</p>
              <p className="text-lg font-bold text-slate-900">{formatNumber(totalPop)}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Regions</p>
              <p className="text-lg font-bold text-slate-900">{distributions.filter((d) => d.total_distribution_amount > 0).length}</p>
            </div>
          </div>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={distributions}
        loading={loading}
        emptyMessage="No distributions configured. Click 'Calculate All' to generate."
        actions={(row) => (
          <>
            <button
              onClick={() => handleExportRegion(row.region_id, row.region?.region_name)}
              className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
              title="Export region PDF"
              disabled={row.status !== 'calculated'}
            >
              <Download className="h-4 w-4" />
            </button>
          </>
        )}
      />
    </div>
  );
}