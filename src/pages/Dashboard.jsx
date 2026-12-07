import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, PieChart as RPieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Users, Wallet, Package, AlertTriangle, RotateCcw, Building2, TrendingUp } from 'lucide-react';
import { fetchDashboardStats, fetchPaymentSummary, fetchRegions } from '../lib/query';
import { supabase } from '../lib/supabase';
import { formatCurrency, formatNumber } from '../lib/format';
import StatCard from '../components/StatCard';
import { Card, PageHeader } from '../components/ui';
import LoadingSpinner from '../components/LoadingSpinner';

const COLORS = ['#1d55f5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#6366f1'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [summary, setSummary] = useState([]);
  const [regionData, setRegionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const [s, sm, regions] = await Promise.all([
        fetchDashboardStats(),
        fetchPaymentSummary(),
        fetchRegions(),
      ]);
      setStats(s);
      setSummary(sm);

      // Region distribution for current year
      const { data: dists } = await supabase
        .from('region_distributions')
        .select('total_distribution_amount, region:region_id(region_name)')
        .eq('payment_year_id', 1)
        .gt('total_distribution_amount', 0);

      const rd = (dists || []).map((d) => ({
        name: d.region?.region_name || 'Unknown',
        value: Number(d.total_distribution_amount || 0),
      }));
      setRegionData(rd);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const activeYear = summary[0];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of CMCA payment operations"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Households"
          value={formatNumber(stats?.total_households)}
          icon={Users}
          color="brand"
          onClick={() => navigate('/clients')}
        />
        <StatCard
          label="Total People"
          value={formatNumber(stats?.total_people)}
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard
          label="Active Budget"
          value={formatCurrency(stats?.active_budget)}
          icon={Wallet}
          color="blue"
          onClick={() => navigate('/distributions')}
        />
        <StatCard
          label="Pending Batches"
          value={formatNumber(stats?.pending_batches)}
          icon={Package}
          color="amber"
          onClick={() => navigate('/batches')}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Open Issues"
          value={formatNumber(stats?.open_issues)}
          icon={AlertTriangle}
          color="red"
          onClick={() => navigate('/issues')}
        />
        <StatCard
          label="Pending Returns"
          value={formatNumber(stats?.pending_returns)}
          icon={RotateCcw}
          color="purple"
          onClick={() => navigate('/returns')}
        />
        <StatCard
          label="Villages"
          value={formatNumber(stats?.total_villages)}
          icon={Building2}
          color="brand"
        />
        <StatCard
          label="Regions"
          value={formatNumber(stats?.total_regions)}
          icon={Building2}
          color="emerald"
        />
      </div>

      {/* Year summary */}
      {activeYear && (
        <Card title={`Payment Year ${activeYear.payment_year}`} className="mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-slate-500">Total Allocated</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(activeYear.total_amount)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Paid</p>
              <p className="text-lg font-bold text-emerald-600">{formatCurrency(activeYear.paid_amount)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Pending</p>
              <p className="text-lg font-bold text-amber-600">{formatCurrency(activeYear.pending_amount)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Returned</p>
              <p className="text-lg font-bold text-red-600">{formatCurrency(activeYear.returned_amount)}</p>
            </div>
          </div>
          {activeYear.total_amount > 0 && (
            <div className="mt-4">
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="bg-emerald-500" style={{ width: `${(activeYear.paid_amount / activeYear.total_amount) * 100}%` }} />
                <div className="bg-amber-500" style={{ width: `${(activeYear.pending_amount / activeYear.total_amount) * 100}%` }} />
                <div className="bg-red-500" style={{ width: `${(activeYear.returned_amount / activeYear.total_amount) * 100}%` }} />
              </div>
              <div className="flex gap-4 mt-2 text-xs">
                <span className="flex items-center gap-1"><span className="h-2 w-2 bg-emerald-500 rounded-full" /> Paid</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 bg-amber-500 rounded-full" /> Pending</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 bg-red-500 rounded-full" /> Returned</span>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Distribution by Region">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RPieChart>
                <Pie
                  data={regionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={(e) => e.name}
                >
                  {regionData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
              </RPieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Region Allocation Amounts">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" tickFormatter={(v) => `K${(v / 1000000).toFixed(1)}M`} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="value" fill="#1d55f5" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}