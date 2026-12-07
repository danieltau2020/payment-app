import { useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { fetchPaymentYears, fetchRegions } from '../lib/query';
import { formatCurrency } from '../lib/format';
import { Card, PageHeader, Button, Select } from '../components/ui';
import { FileText, Download, Users, Package } from 'lucide-react';
import { generateClientListPDF, generateDistributionPDF } from '../lib/pdf';
import { useEffect } from 'react';

export default function Reports() {
  const [years, setYears] = useState([]);
  const [regions, setRegions] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const [y, r] = await Promise.all([fetchPaymentYears(), fetchRegions()]);
      setYears(y);
      setRegions(r);
      if (y.length) setSelectedYear(y[0].id);
    })();
  }, []);

  const handleClientRegister = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from('v_clients').select('*').order('region_name').order('village_name').limit(1000);
      generateClientListPDF(data || []);
      toast.success('Client register exported');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDistributionReport = async () => {
    if (!selectedYear || !selectedRegion) {
      toast.error('Select year and region');
      return;
    }
    setLoading(true);
    try {
      const { data } = await supabase
        .from('payment_distributions')
        .select('*, village:village_id(village_name), person:person_id(first_name, last_name)')
        .eq('payment_year_id', selectedYear)
        .eq('region_id', selectedRegion);

      const mapped = (data || []).map((d) => ({
        ...d,
        village_name: d.village?.village_name,
        head_first_name: d.person?.first_name,
        head_last_name: d.person?.last_name,
      }));

      const region = regions.find((r) => r.id === Number(selectedRegion));
      const year = years.find((y) => y.id === Number(selectedYear))?.year;
      generateDistributionPDF(mapped, region?.region_name || '', year);
      toast.success('Distribution report exported');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchList = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('payment_batches')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      // Simple CSV export for batch list
      const csv = [
        ['Batch #', 'Type', 'Status', 'Payments', 'Amount', 'Created'].join(','),
        ...(data || []).map((b) => [
          b.batch_number,
          b.batch_type,
          b.status,
          b.total_payments,
          b.total_amount,
          b.created_at,
        ].join(',')),
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `batch-list-${Date.now()}.csv`;
      a.click();
      toast.success('Batch list exported');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Generate and download payment reports"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-brand-50 text-brand-600">
              <Users className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900">Client Register</h3>
              <p className="text-sm text-slate-500 mt-1">Complete list of all households with bank details</p>
              <Button onClick={handleClientRegister} disabled={loading} className="mt-3">
                <Download className="h-4 w-4" /> Export PDF
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
              <FileText className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900">Distribution Report</h3>
              <p className="text-sm text-slate-500 mt-1">Per-capita distribution by region</p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <Select
                  value={selectedYear || ''}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  options={years.map((y) => ({ value: y.id, label: String(y.year) }))}
                />
                <Select
                  value={selectedRegion || ''}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  options={regions.map((r) => ({ value: r.id, label: r.region_name }))}
                />
              </div>
              <Button onClick={handleDistributionReport} disabled={loading} className="mt-3">
                <Download className="h-4 w-4" /> Export PDF
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
              <Package className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900">Batch List</h3>
              <p className="text-sm text-slate-500 mt-1">All payment batches in CSV format</p>
              <Button onClick={handleBatchList} disabled={loading} className="mt-3">
                <Download className="h-4 w-4" /> Export CSV
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}