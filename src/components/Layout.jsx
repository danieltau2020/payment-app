import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../lib/format';
import {
  LayoutDashboard, Users, PieChart, Wallet, Package, RotateCcw,
  AlertTriangle, FileText, Settings as SettingsIcon, LogOut, Menu, X, ShieldCheck
} from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/clients', icon: Users, label: 'Clients' },
  { to: '/distributions', icon: PieChart, label: 'Distributions' },
  { to: '/payments', icon: Wallet, label: 'Payments' },
  { to: '/batches', icon: Package, label: 'Batches' },
  { to: '/returns', icon: RotateCcw, label: 'Returns' },
  { to: '/issues', icon: AlertTriangle, label: 'Issues' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/settings', icon: SettingsIcon, label: 'Settings' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  // Derive display identity from profile, falling back to the auth session
  // (the session always exists; the profile row may lag or be incomplete)
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'User';

  const displayEmail = profile?.email || user?.email || '';

  const displayRole = profile?.role
    ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
    : isAdmin ? 'Admin' : 'Staff';

  const initials = getInitials(displayName) || getInitials(displayEmail) || 'U';

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin');
  };

  const SidebarContent = () => (
    <>
      {/* Brand */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold">
            P
          </div>
          <div>
            <div className="text-white font-semibold">Payment App</div>
            <div className="text-xs text-slate-400">CR&S • OTML</div>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-brand-500 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User card — name, email, role */}
      <div className="p-3 border-t border-slate-800">
        <div className="flex items-center gap-3 rounded-lg bg-slate-800/60 p-3">
          <div className="h-10 w-10 rounded-full bg-brand-500 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-white truncate">{displayName}</div>
            <div className="text-xs text-slate-400 truncate">{displayEmail}</div>
            <div
              className={clsx(
                'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                isAdmin
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-600/40 text-slate-300'
              )}
            >
              {isAdmin && <ShieldCheck className="h-3 w-3" />}
              {displayRole}
            </div>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 flex flex-col',
          'transform transition-transform lg:translate-x-0 lg:static lg:z-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top header — avatar only, no dropdown */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="flex items-center justify-between px-4 sm:px-6 h-16">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden lg:block" />

            {/* Static avatar with initials (tooltip shows identity) */}
            <div
              title={`${displayName} — ${displayEmail} (${displayRole})`}
              className="h-9 w-9 rounded-full bg-brand-500 text-white flex items-center justify-center text-sm font-semibold ring-2 ring-brand-100"
            >
              {initials}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}