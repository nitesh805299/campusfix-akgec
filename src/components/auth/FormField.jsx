import { useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  icon: Icon,
  error,
  hint,
  required = false,
  autoComplete,
  disabled = false,
  options = null,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const baseControlClasses = `w-full rounded-xl border bg-white/80 dark:bg-slate-950/60 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 ${
    Icon ? 'pl-10' : 'pl-3.5'
  } ${isPassword ? 'pr-10' : 'pr-3.5'} ${
    error
      ? 'border-rose-500/80 ring-2 ring-rose-500/20 focus:border-rose-500'
      : 'border-slate-300/80 dark:border-white/15 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20'
  } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
        {hint && !error && (
          <span className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</span>
        )}
      </div>

      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
        )}

        {options ? (
          <select
            id={id}
            name={id}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            className={baseControlClasses}
          >
            <option value="">{placeholder || `Select ${label}`}</option>
            {options.map((opt) => {
              const optVal = typeof opt === 'string' ? opt : opt.value;
              const optLabel = typeof opt === 'string' ? opt : opt.label;
              return (
                <option key={optVal} value={optVal} className="bg-white dark:bg-slate-900">
                  {optLabel}
                </option>
              );
            })}
          </select>
        ) : (
          <input
            id={id}
            name={id}
            type={inputType}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            autoComplete={autoComplete}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={baseControlClasses}
          />
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error && (
        <p className="flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
