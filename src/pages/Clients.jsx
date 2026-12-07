import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { fetchClients, fetchRegions, fetchVillages } from '../lib/query';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../lib/format';
import { Badge } from '../components/ui';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Button, Input, Select, PageHeader } from '../components/ui';
import { Edit, Download } from 'lucide-react';
import { ACCOUNT_STATUS, BANKS } from '../lib/constants';
import { generateClientListPDF } from '../lib/pdf';

export default function Clients() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [regionId, setRegionId] = useState(null);
  const [villageId, setVillageId] = useState(null);
  const [regions, setRegions] = useState([]);
  const [villages, setVillages] = useState([]);
  const [editModal, setEditModal] = useState({ open: false, client: null });

  useEffect(() => { load(); }, [page, search, regionId, villageId]);
  useEffect(() => { loadRegions(); }, []);
  useEffect(() => { if (regionId) loadVillages(regionId); else setVillages([]); }, [regionId]);

  async function loadRegions() {
    const r = await fetchRegions();
    setRegions(r);
  }

  async function loadVillages(rId) {
    const v = await fetchVillages(rId);
    setVillages(v);
  }

  async function load() {
    setLoading(true);
    try {
      const res = await fetchClients({ page, pageSize: 20, search, regionId, villageId });
      setData(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  }

  const handleExport = () => {
    generateClientListPDF(data);
    toast.success('PDF exported');
  };

  const handleEdit = (client) => {
    setEditModal({ open: true, client });
  };

  const columns = [
    { key: 'region_name', label: 'Region' },
    { key: 'village_name', label: 'Village' },
    { key: 'dwelling_number', label: 'DW', width: '60px' },
    { key: 'household_number', label: 'HH', width: '60px' },
    {
      key: 'first_name',
      label: 'Head of Household',
      render: (_, r) => `${r.first_name || ''} ${r.last_name || ''}`.trim() || '—',
    },
    { key: 'sex', label: 'Sex', width: '50px' },
    { key: 'household_population', label: 'Pop', width: '60px', align: 'right' },
    {
      key: 'account_number',
      label: 'Account #',
      render: (v) => v || <span className="text-slate-400">—</span>,
    },
    { key: 'bank', label: 'Bank' },
    {
      key: 'account_status',
      label: 'Status',
      render: (v) => <Badge status={v} statusMap={ACCOUNT_STATUS} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Clients"
        subtitle={`${total.toLocaleString()} households across ${regions.length} regions`}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" /> Export PDF
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className="card p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Select
            label="Region"
            value={regionId || ''}
            onChange={(e) => { setRegionId(e.target.value || null); setVillageId(null); setPage(1); }}
            options={regions.map((r) => ({ value: r.id, label: r.region_name }))}
          />
          <Select
            label="Village"
            value={villageId || ''}
            onChange={(e) => { setVillageId(e.target.value || null); setPage(1); }}
            options={villages.map((v) => ({ value: v.id, label: v.village_name }))}
            disabled={!regionId}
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
        searchPlaceholder="Search by name or account number..."
        actions={(row) => (
          <button
            onClick={() => handleEdit(row)}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
            title="Edit bank account"
          >
            <Edit className="h-4 w-4" />
          </button>
        )}
      />

      {/* Edit Bank Account Modal */}
      {editModal.open && (
        <EditBankAccountModal
          client={editModal.client}
          onClose={() => setEditModal({ open: false, client: null })}
          onSaved={() => { setEditModal({ open: false, client: null }); load(); }}
        />
      )}
    </div>
  );
}

function EditBankAccountModal({ client, onClose, onSaved }) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      account_name: client.account_name || '',
      account_number: client.account_number || '',
      bank: client.bank || 'BSP',
      branch_code: client.branch_code || '',
      status: client.account_status || 'valid',
      notes: '',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { error } = await supabase.from('bank_accounts').upsert({
        household_id: client.household_id,
        account_name: data.account_name,
        account_number: data.account_number,
        bank: data.bank,
        branch_code: data.branch_code,
        status: data.status,
        notes: data.notes,
      }, { onConflict: 'household_id' });

      if (error) throw error;
      toast.success('Bank account updated');
      onSaved();
    } catch (err) {
      toast.error(err.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Update Bank Account"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="mb-4 p-3 bg-slate-50 rounded-lg text-sm">
        <p className="font-medium">{client.first_name} {client.last_name}</p>
        <p className="text-slate-500">{client.region_name} • {client.village_name} • DW {client.dwelling_number} / HH {client.household_number}</p>
      </div>

      <form className="space-y-3">
        <Input label="Account Name" error={errors.account_name?.message} {...register('account_name', { required: 'Required' })} />
        <Input label="Account Number" error={errors.account_number?.message} {...register('account_number', { required: 'Required' })} />
        <Select label="Bank" options={BANKS} {...register('bank')} />
        <Input label="Branch/BSB Code" {...register('branch_code')} />
        <Select
          label="Status"
          options={[
            { value: 'valid', label: 'Valid' },
            { value: 'invalid', label: 'Invalid' },
            { value: 'missing', label: 'Missing' },
            { value: 'closed', label: 'Closed' },
          ]}
          {...register('status')}
        />
        <div>
          <label className="label-text">Notes</label>
          <textarea className="input-field min-h-[60px]" {...register('notes')} />
        </div>
      </form>
    </Modal>
  );
}