import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { fetchPaymentYears } from '../lib/query';
import { formatCurrency, formatDateTime } from '../lib/format';
import { Badge, PageHeader, Button, Input, Select, TextArea } from '../components/ui';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { BATCH_STATUS } from '../lib/constants';
import { Plus, Download, Send, Eye } from 'lucide-react';
import { generateBatchListPDF } from '../lib/pdf';
import { useAuth } from '../context/AuthContext';

export default function Batches() {
  const { profile } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [years, setYears] = useState([]);
  const [createModal, setCreateModal] = useState(false);
  const [viewModal, setViewModal] = useState({ open: false, batch: null, payments: [] });

  useEffect(() => { loadYears(); }, []);
  useEffect(() => { load(); }, [page]);

  async function loadYears() {
    const y = await fetchPaymentYears();
    setYears(y);
  }

  async function load() {
    setLoading(true);
    try {
      const from = (page - 1) * 20;
      const { data: rows, error, count } = await supabase
        .from('payment_batches')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, from + 19);
      if (error) throw error;
      setData(rows || []);
      setTotal(count || 0);
      setTotalPages(Math.ceil((count || 0) / 20));
    } catch (err) {
      toast.error('Failed to load batches');
    } finally {
      setLoading(false);
    }
  }

  const handleCreate = async (formData) => {
    try {
      const batchNumber = `B-${formData.payment_year_id}-${Date.now().toString().slice(-6)}`;
      const { error } = await supabase.from('payment_batches').insert({
        batch_number: batchNumber,
        payment_year_id: formData.payment_year_id,
        batch_type: formData.batch_type,
        description: formData.description,
        status: 'draft',
        created_by: profile?.id,
      });
      if (error) throw error;
      toast.success('Batch created');
      setCreateModal(false);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to create batch');
    }
  };

  const handleSubmitToFinance = async (batch) => {
    if (!confirm(`Submit batch ${batch.batch_number} to Finance?`)) return;
    try {
      const { error } = await supabase
        .from('payment_batches')
        .update({ status: 'submitted', submitted_at: new Date().toISOString() })
        .eq('id', batch.id);
      if (error) throw error;
      toast.success('Batch submitted to Finance');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to submit');
    }
  };

  const handleView = async (batch) => {
    const { data: payments } = await supabase
      .from('payments')
      .select(`
        *,
        distribution:distribution_id(
          household_population,
          village:village_id(village_name, region:region_id(region_name)),
          household:household_id(dwelling_number, household_number)
        ),
        person:person_id(first_name, last_name)
      `)
      .eq('batch_id', batch.id);

    const mapped = (payments || []).map((p) => ({
      ...p,
      region_name: p.distribution?.village?.region?.region_name,
      village_name: p.distribution?.village?.village_name,
      dwelling_number: p.distribution?.household?.dwelling_number,
      household_number: p.distribution?.household?.household_number,
      first_name: p.person?.first_name,
      last_name: p.person?.last_name,
    }));

    setViewModal({ open: true, batch, payments: mapped });
  };

  const handleExportBatch = () => {
    generateBatchListPDF(viewModal.batch, viewModal.payments);
    toast.success('Batch PDF exported');
  };

  const columns = [
    { key: 'batch_number', label: 'Batch #', render: (v) => <span className="font-mono font-semibold">{v}</span> },
    { key: 'batch_type', label: 'Type', render: (v) => <span className="capitalize">{v}</span> },
    { key: 'description', label: 'Description' },
    { key: 'total_payments', label: 'Payments', align: 'right' },
    {
      key: 'total_amount',
      label: 'Amount',
      align: 'right',
      render: (v) => <span className="font-semibold">{formatCurrency(v)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge status={v} statusMap={BATCH_STATUS} />,
    },
    {
      key: 'submitted_at',
      label: 'Submitted',
      render: (v) => formatDateTime(v),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Payment Batches"
        subtitle="Create and manage payment batches for Finance"
        action={
          <Button onClick={() => setCreateModal(true)}>
            <Plus className="h-4 w-4" /> New Batch
          </Button>
        }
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
        actions={(row) => (
          <>
            <button onClick={() => handleView(row)} className="p-1.5 rounded hover:bg-slate-100" title="View">
              <Eye className="h-4 w-4" />
            </button>
            {row.status === 'draft' && (
              <button onClick={() => handleSubmitToFinance(row)} className="p-1.5 rounded hover:bg-slate-100 text-brand-600" title="Submit to Finance">
                <Send className="h-4 w-4" />
              </button>
            )}
          </>
        )}
      />

      {/* Create Modal */}
      <CreateBatchModal
        open={createModal}
        onClose={() => setCreateModal(false)}
        years={years}
        onSubmit={handleCreate}
      />

      {/* View Modal */}
      <Modal
        open={viewModal.open}
        onClose={() => setViewModal({ open: false, batch: null, payments: [] })}
        title={`Batch ${viewModal.batch?.batch_number || ''}`}
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setViewModal({ open: false, batch: null, payments: [] })}>Close</Button>
            <Button onClick={handleExportBatch}>
              <Download className="h-4 w-4" /> Export PDF
            </Button>
          </>
        }
      >
        {viewModal.batch && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Status</p>
                <Badge status={viewModal.batch.status} statusMap={BATCH_STATUS} />
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Payments</p>
                <p className="text-lg font-bold">{viewModal.payments.length}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Total</p>
                <p className="text-lg font-bold">{formatCurrency(viewModal.batch.total_amount)}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Type</p>
                <p className="text-sm font-medium capitalize">{viewModal.batch.batch_type}</p>
              </div>
            </div>

            <div className="table-container max-h-96 overflow-y-auto">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Region</th>
                    <th>Village</th>
                    <th>DW</th>
                    <th>HH</th>
                    <th>Name</th>
                    <th>Account Name</th>
                    <th>Account #</th>
                    <th>Bank</th>
                    <th className="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {viewModal.payments.map((p, i) => (
                    <tr key={p.id}>
                      <td>{i + 1}</td>
                      <td>{p.region_name}</td>
                      <td>{p.village_name}</td>
                      <td>{p.dwelling_number}</td>
                      <td>{p.household_number}</td>
                      <td>{p.first_name} {p.last_name}</td>
                      <td>{p.account_name}</td>
                      <td className="font-mono text-xs">{p.account_number}</td>
                      <td>{p.bank}</td>
                      <td className="text-right font-semibold">{formatCurrency(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function CreateBatchModal({ open, onClose, years, onSubmit }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { batch_type: 'regular' },
  });

  const handle = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Payment Batch"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(handle)}>Create Batch</Button>
        </>
      }
    >
      <form className="space-y-3">
        <Select
          label="Payment Year"
          options={years.map((y) => ({ value: y.id, label: String(y.year) }))}
          error={errors.payment_year_id?.message}
          {...register('payment_year_id', { required: 'Required', valueAsNumber: true })}
        />
        <Select
          label="Batch Type"
          options={[
            { value: 'regular', label: 'Regular' },
            { value: 'outstanding', label: 'Outstanding' },
            { value: 'deceased', label: 'Deceased Transfer' },
          ]}
          {...register('batch_type')}
        />
        <TextArea label="Description" {...register('description')} placeholder="Optional description..." />
      </form>
    </Modal>
  );
}