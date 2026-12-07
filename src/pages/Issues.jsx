import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { formatDateTime } from '../lib/format';
import { Badge, PageHeader, Button, Input, Select, TextArea } from '../components/ui';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { ISSUE_STATUS, ISSUE_PRIORITY, ISSUE_TYPES } from '../lib/constants';
import { Plus, Edit } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Issues() {
  const { profile } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState({ open: false, issue: null });

  useEffect(() => { load(); }, [page, statusFilter]);

  async function load() {
    setLoading(true);
    try {
      const from = (page - 1) * 20;
      let query = supabase
        .from('payment_issues')
        .select(`
          *,
          household:household_id(
            dwelling_number, household_number,
            village:village_id(village_name, region:region_id(region_name))
          ),
          people:household_id(
            people(first_name, last_name)
          )
        `, { count: 'exact' })
        .order('created_at', { ascending: false });

      if (statusFilter) query = query.eq('status', statusFilter);
      query = query.range(from, from + 19);

      const { data: rows, error, count } = await query;
      if (error) throw error;

      const mapped = (rows || []).map((r) => {
        const head = r.people?.[0];
        return {
          ...r,
          region_name: r.household?.village?.region?.region_name,
          village_name: r.household?.village?.village_name,
          dwelling_number: r.household?.dwelling_number,
          household_number: r.household?.household_number,
          first_name: head?.first_name,
          last_name: head?.last_name,
        };
      });

      setData(mapped);
      setTotal(count || 0);
      setTotalPages(Math.ceil((count || 0) / 20));
    } catch (err) {
      toast.error('Failed to load issues');
    } finally {
      setLoading(false);
    }
  }

  const handleSubmitIssue = async (formData) => {
    try {
      if (modal.issue) {
        const { error } = await supabase
          .from('payment_issues')
          .update({
            issue_type: formData.issue_type,
            description: formData.description,
            priority: formData.priority,
            status: formData.status,
            resolution_notes: formData.resolution_notes,
            resolved_at: formData.status === 'resolved' ? new Date().toISOString() : null,
          })
          .eq('id', modal.issue.id);
        if (error) throw error;
        toast.success('Issue updated');
      } else {
        const { error } = await supabase.from('payment_issues').insert({
          payment_year_id: 1,
          household_id: formData.household_id,
          issue_type: formData.issue_type,
          description: formData.description,
          reported_by: formData.reported_by,
          contact_phone: formData.contact_phone,
          priority: formData.priority,
          status: 'open',
        });
        if (error) throw error;
        toast.success('Issue registered');
      }
      setModal({ open: false, issue: null });
      load();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  const columns = [
    {
      key: 'id',
      label: '#',
      render: (v) => <span className="font-mono text-xs">#{v}</span>,
    },
    { key: 'region_name', label: 'Region' },
    { key: 'village_name', label: 'Village' },
    {
      key: 'first_name',
      label: 'Client',
      render: (_, r) => `${r.first_name || ''} ${r.last_name || ''}`.trim() || '—',
    },
    {
      key: 'issue_type',
      label: 'Type',
      render: (v) => {
        const t = ISSUE_TYPES.find((x) => x.value === v);
        return t?.label || v;
      },
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (v) => <Badge status={v} statusMap={ISSUE_PRIORITY} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge status={v} statusMap={ISSUE_STATUS} />,
    },
    {
      key: 'created_at',
      label: 'Reported',
      render: (v) => formatDateTime(v),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Payment Issues"
        subtitle="Track and resolve client-reported issues"
        action={
          <Button onClick={() => setModal({ open: true, issue: null })}>
            <Plus className="h-4 w-4" /> Register Issue
          </Button>
        }
      />

      <div className="card p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            options={Object.entries(ISSUE_STATUS).map(([k, v]) => ({ value: k, label: v.label }))}
          />
          <div />
          <div />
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
        actions={(row) => (
          <button
            onClick={() => setModal({ open: true, issue: row })}
            className="p-1.5 rounded hover:bg-slate-100"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
        )}
      />

      <IssueModal
        open={modal.open}
        onClose={() => setModal({ open: false, issue: null })}
        issue={modal.issue}
        onSubmit={handleSubmitIssue}
      />
    </div>
  );
}

function IssueModal({ open, onClose, issue, onSubmit }) {
  const isEdit = !!issue;
  const { register, handleSubmit, reset } = useForm({
    defaultValues: issue || {
      issue_type: 'wrong_account',
      priority: 'medium',
      status: 'open',
    },
  });

  useEffect(() => {
    if (open) reset(issue || { issue_type: 'wrong_account', priority: 'medium', status: 'open' });
  }, [open, issue]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Update Issue' : 'Register New Issue'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>{isEdit ? 'Update' : 'Register'}</Button>
        </>
      }
    >
      <form className="space-y-3">
        {!isEdit && (
          <>
            <Input
              label="Household ID"
              type="number"
              error="Required"
              {...register('household_id', { required: true, valueAsNumber: true })}
            />
            <Input label="Reported By" {...register('reported_by')} placeholder="Client name" />
            <Input label="Contact Phone" {...register('contact_phone')} placeholder="+675..." />
          </>
        )}
        <Select
          label="Issue Type"
          options={ISSUE_TYPES}
          {...register('issue_type')}
        />
        <TextArea label="Description" {...register('description')} />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Priority"
            options={Object.entries(ISSUE_PRIORITY).map(([k, v]) => ({ value: k, label: v.label }))}
            {...register('priority')}
          />
          {isEdit && (
            <Select
              label="Status"
              options={Object.entries(ISSUE_STATUS).map(([k, v]) => ({ value: k, label: v.label }))}
              {...register('status')}
            />
          )}
        </div>
        {isEdit && (
          <TextArea label="Resolution Notes" {...register('resolution_notes')} />
        )}
      </form>
    </Modal>
  );
}