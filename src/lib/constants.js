export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Payment App';
export const ORG_NAME = import.meta.env.VITE_APP_ORG || 'Ok Tedi Mining Limited';
export const DEPT_NAME = import.meta.env.VITE_APP_DEPT || 'CR&S Department';

export const PAYMENT_STATUS = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700' },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-700' },
  returned: { label: 'Returned', color: 'bg-orange-100 text-orange-700' },
  cancelled: { label: 'Cancelled', color: 'bg-slate-100 text-slate-700' },
};

export const BATCH_STATUS = {
  draft: { label: 'Draft', color: 'bg-slate-100 text-slate-700' },
  submitted: { label: 'Submitted', color: 'bg-blue-100 text-blue-700' },
  processing: { label: 'Processing', color: 'bg-indigo-100 text-indigo-700' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-700' },
};

export const ISSUE_STATUS = {
  open: { label: 'Open', color: 'bg-red-100 text-red-700' },
  investigating: { label: 'Investigating', color: 'bg-amber-100 text-amber-700' },
  resolved: { label: 'Resolved', color: 'bg-emerald-100 text-emerald-700' },
  closed: { label: 'Closed', color: 'bg-slate-100 text-slate-700' },
};

export const ISSUE_PRIORITY = {
  low: { label: 'Low', color: 'bg-slate-100 text-slate-700' },
  medium: { label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700' },
  urgent: { label: 'Urgent', color: 'bg-red-100 text-red-700' },
};

export const ACCOUNT_STATUS = {
  valid: { label: 'Valid', color: 'bg-emerald-100 text-emerald-700' },
  invalid: { label: 'Invalid', color: 'bg-red-100 text-red-700' },
  missing: { label: 'Missing', color: 'bg-amber-100 text-amber-700' },
  closed: { label: 'Closed', color: 'bg-slate-100 text-slate-700' },
};

export const BANKS = [
  { value: 'BSP', label: 'BSP (Bank of South Pacific)' },
  { value: 'ANZ', label: 'ANZ Bank' },
  { value: 'KINA', label: 'Kina Bank' },
  { value: 'NMB', label: 'NMB Bank' },
  { value: 'Westpac', label: 'Westpac' },
];

export const ISSUE_TYPES = [
  { value: 'wrong_account', label: 'Wrong Account Details' },
  { value: 'deceased', label: 'Deceased Account Holder' },
  { value: 'missing_details', label: 'Missing Details' },
  { value: 'dispute', label: 'Payment Dispute' },
  { value: 'name_mismatch', label: 'Name Mismatch' },
  { value: 'account_closed', label: 'Account Closed' },
  { value: 'other', label: 'Other' },
];

export const RELATIONSHIPS = [
  'Head', 'Wife', 'Husband', 'Son', 'Daughter',
  'Grandchild', 'Parent', 'Brother', 'Sister',
  'Adopted Child', 'Non relative', 'Niece', 'Nephew',
  'Aunt', 'Uncle', 'Cousin'
];

export const AGE_GROUPS = ['Baby', 'Child', 'Teenage', 'Adult', 'Old Age', 'Unknown'];