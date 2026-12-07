import { supabase } from './supabase';

// Generic paginated query helper
export async function fetchPaginated(table, { page = 1, pageSize = 20, filters = {}, select = '*', orderBy = 'id.desc' } = {}) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from(table).select(select, { count: 'exact' });

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      query = query.in(key, value);
    } else if (typeof value === 'string' && value.includes('*')) {
      query = query.ilike(key, value);
    } else {
      query = query.eq(key, value);
    }
  });

  const [col, dir] = orderBy.split('.');
  query = query.order(col, { ascending: dir !== 'desc' });
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

// Dashboard stats
export async function fetchDashboardStats() {
  const { data, error } = await supabase.from('v_dashboard_stats').select('*').maybeSingle();
  if (error) throw error;
  return data;
}

// Payment summary by year
export async function fetchPaymentSummary() {
  const { data, error } = await supabase.from('v_payment_summary').select('*').order('payment_year', { ascending: false });
  if (error) throw error;
  return data || [];
}

// Clients with full details
export async function fetchClients({ page = 1, pageSize = 20, search = '', regionId = null, villageId = null } = {}) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from('v_clients').select('*', { count: 'exact' });

  if (regionId) query = query.eq('region_id', regionId);
  if (villageId) query = query.eq('village_id', villageId);
  if (search) {
    query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,account_number.ilike.%${search}%`);
  }

  query = query.order('region_name').order('village_name').order('dwelling_number').order('household_number');
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

// Regions list
export async function fetchRegions() {
  const { data, error } = await supabase.from('region').select('*').order('region_name');
  if (error) throw error;
  return data || [];
}

// Villages by region
export async function fetchVillages(regionId = null) {
  let query = supabase.from('village').select('*').order('village_name');
  if (regionId) query = query.eq('region_id', regionId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

// Payment years
export async function fetchPaymentYears() {
  const { data, error } = await supabase.from('payment_years').select('*').order('year', { ascending: false });
  if (error) throw error;
  return data || [];
}