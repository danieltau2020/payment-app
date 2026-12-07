import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { supabase } from '../lib/supabase';
import { Card, PageHeader, Button, Input } from '../components/ui';
import { Save, Users, Shield } from 'lucide-react';

export default function Settings() {
  const { profile, isAdmin } = useAuth();
  const { settings, updateSetting } = useSettings();
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [tab, setTab] = useState('general');

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
      loadAuditLogs();
    }
  }, [isAdmin]);

  async function loadUsers() {
    const { data } = await supabase.from('profiles').select('*').order('created_at');
    setUsers(data || []);
  }

  async function loadAuditLogs() {
    const { data } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    setAuditLogs(data || []);
  }

  const handleUpdateRole = async (userId, role) => {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
    if (error) {
      toast.error('Update failed');
      return;
    }
    toast.success('Role updated');
    loadUsers();
  };

  const { register, handleSubmit } = useForm({
    defaultValues: {
      app_name: settings.app_name || '',
      org_name: settings.org_name || '',
      department: settings.department || '',
      finance_email: settings.finance_email || '',
    },
  });

  const onSaveSettings = async (data) => {
    try {
      await Promise.all(
        Object.entries(data).map(([k, v]) => updateSetting(k, v))
      );
      toast.success('Settings saved');
    } catch (err) {
      toast.error('Save failed');
    }
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage app configuration and users" />

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 mb-6">
        {[
          { id: 'general', label: 'General' },
          ...(isAdmin ? [
            { id: 'users', label: 'Users' },
            { id: 'audit', label: 'Audit Log' },
          ] : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              tab === t.id
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <Card>
          <form onSubmit={handleSubmit(onSaveSettings)} className="space-y-4 max-w-xl">
            <Input label="App Name" {...register('app_name')} />
            <Input label="Organization Name" {...register('org_name')} />
            <Input label="Department" {...register('department')} />
            <Input label="Finance Email" type="email" {...register('finance_email')} />
            <Button type="submit">
              <Save className="h-4 w-4" /> Save Settings
            </Button>
          </form>
        </Card>
      )}

      {tab === 'users' && isAdmin && (
        <Card>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="font-medium">{u.full_name || '—'}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="text-right">
                      {u.id !== profile?.id && (
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                          className="input-field text-xs w-28"
                        >
                          <option value="staff">Staff</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'audit' && isAdmin && (
        <Card>
          <div className="table-container max-h-[600px] overflow-y-auto">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>ID</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="text-xs">{new Date(log.created_at).toLocaleString()}</td>
                    <td><span className="badge bg-slate-100 text-slate-700">{log.action}</span></td>
                    <td className="font-mono text-xs">{log.entity_type}</td>
                    <td className="font-mono text-xs">#{log.entity_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}