import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { formatCurrency, formatDateTime } from '../lib/format';
import { Badge, PageHeader, Button, TextArea, Select } from '../components/ui';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Plus, CheckCircle } from 'lucide-react';

const RETURN_STATUS = {
  received: { label: 'Received', color: 'bg-orange-100 text-orange-700' },
  reissued: { label: 'Reissued', color: 'bg-emerald-100 text-emerald-700' },
  written_off: { label: 'Written Off', color: 'bg-slate-100 text-slate-700' },
};

export default function Returns() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [resolveModal, setResolveModal] = useState({ open: false, return: null });

  useEffect(() => { load(); }, [page]);

  async function load() {
    setLoading(true);
    try {
      const from = (page - 1) * 20;
      const { data: rows, error, count } = await supabase
        .from('payment_returns')
        .select(`
          *,
          payment:payment_id(
            account_name, account_number, bank, amount,
            distribution:distribution_id(
              village:village_id(village_name, region:region_id(region_name)),
              household:household_id(dwelling_number, household_number)
            ),
            person:person_id(first_name, last_name)
          )
        `, { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, from + 19);
      if (error) throw error;

      const mapped = (rows || []).map((r) => ({
        ...r,
        region_name: r.payment?.distribution?.village?.region?.region_name,
        village_name: r.payment?.distribution?.village?.village_name,
        dwelling_number: r.payment?.distribution?.household?.dwelling_number,
        household_number: r.payment?.distribution?.household?.household_number,
        first_name: r.payment?.person?.first_name,
        last_name: r.payment?.person?.last_name,
        account_name: r.payment?.account_name,
        account_number: r.payment?.account_number,
      }));

      setData(mapped);
      setTotal(count || 0);
      setTotalPages(Math.ceil((count || 0) / 20));
    } catch (err) {
      toast.error('Failed to load returns');
    } finally {
      setLoading(false);
    }
  }

  const handleResolve = async (formData) => {
    try {
      const { error } = await supabase
        .from('payment_returns')
        .update({
          status: formData.status,
          notes: formData.notes,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', resolveModal.return.id);
      if (error) throw error;
      toast.success('Return resolved');
      setResolveModal({ open: false, return: null });
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to resolve');
    }
  };

  const columns = [
    { key: 'region_name', label: 'Region' },
    { key: 'village_name', label: 'Village' },
    {
      key: 'first_name',
      label: 'Name',
      render: (_, r) => `${r.first_name || ''} ${r.last_name || ''}`.trim(),
    },
    { key: 'account_name', label: 'Account Name' },
    { key: 'account_number', label: 'Account #' },
    { key: 'return_reason', label: 'Reason' },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: (v) => <span className="font-semibold">{formatCurrency(v)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge status={v} statusMap={RETURN_STATUS} />,
    },
    {
      key: 'return_date',
      label: 'Date',
      render: (v) => formatDateTime(v),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Payment Returns"
        subtitle="Track funds returned by banks"
      />

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={20}
        onPageChange={setPage}
        emptyMessage="No returns recorded yet."
        actions={(row) => row.status === 'received' ? (
          <button
            onClick={() => setResolveModal({ open: true, return: row })}
            className="p-1.5 rounded hover:bg-slate-100 text-emerald-600"
            title="Resolve"
          >
            <CheckCircle className="h-4 w-4" />
          </button>
        ) : null}
      />

      <ResolveReturnModal
        open={resolveModal.open}
        onClose={() => setResolveModal({ open: false, return: null })}
        returnData={resolveModal.return}
        onSubmit={handleResolve}
      />
    </div>
  );
}

function ResolveReturnModal({ open, onClose, returnData, onSubmit }) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { status: 'reissued', notes: '' },
  });

  const handle = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Resolve Return"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(handle)}>Resolve</Button>
        </>
      }
    >
      {returnData && (
        <div className="mb-4 p-3 bg-slate-50 rounded-lg text-sm">
          <p className="font-medium">{returnData.first_name} {returnData.last_name}</p>
          <p className="text-slate-500">{returnData.region_name} • {returnData.village_name}</p>
          <p className="text-slate-500">Amount: {formatCurrency(returnData.amount)}</p>
          <p className="text-slate-500">Reason: {returnData.return_reason}</p>
        </div>
      )}
      <form className="space-y-3">
        <Select
          label="Resolution"
          options={[
            { value: 'reissued', label: 'Reissued to new account' },
            { value: 'written_off', label: 'Written off' },
          ]}
          {...register('status')}
        />
        <TextArea label="Notes" {...register('notes')} placeholder="Resolution notes..." />
      </form>
    </Modal>
  );
}