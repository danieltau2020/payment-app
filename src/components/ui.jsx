import { forwardRef } from 'react';
import clsx from 'clsx';

export const Button = forwardRef(({ variant = 'primary', className, children, ...props }, ref) => {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    ghost: 'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100',
  };
  return (
    <button ref={ref} className={clsx(variants[variant], className)} {...props}>
      {children}
    </button>
  );
});
Button.displayName = 'Button';

export const Input = forwardRef(({ label, error, icon: Icon, className, ...props }, ref) => {
  return (
    <div className={className}>
      {label && <label className="label-text">{label}</label>}
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />}
        <input
          ref={ref}
          className={clsx('input-field', Icon && 'pl-9')}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
});
Input.displayName = 'Input';

export const Select = forwardRef(({ label, error, options = [], className, children, ...props }, ref) => {
  return (
    <div className={className}>
      {label && <label className="label-text">{label}</label>}
      <select ref={ref} className="input-field" {...props}>
        <option value="">— Select —</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
});
Select.displayName = 'Select';

export const TextArea = forwardRef(({ label, error, className, ...props }, ref) => {
  return (
    <div className={className}>
      {label && <label className="label-text">{label}</label>}
      <textarea ref={ref} className="input-field min-h-[80px]" {...props} />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
});
TextArea.displayName = 'TextArea';

export function Badge({ status, statusMap, children, color }) {
  const config = statusMap?.[status] || { label: children || status, color: 'bg-slate-100 text-slate-700' };
  return (
    <span className={clsx('badge', color || config.color)}>
      {config.label}
    </span>
  );
}

export function Card({ className, children, title, action }) {
  return (
    <div className={clsx('card p-5', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="text-base font-semibold text-slate-900">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}