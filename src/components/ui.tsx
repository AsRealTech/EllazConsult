import { type ReactNode } from 'react';
import { Loader2, PackageOpen } from 'lucide-react';
import type { ApplicationStatus } from '@/lib/types';
import { STATUS_STYLES } from '@/lib/constants';

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink-500">
      <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
      {label && <p className="text-sm font-medium">{label}</p>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 bg-ink-50/50 px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-card text-brand-700">
        {icon ?? <PackageOpen className="h-7 w-7" />}
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-ink-900">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatusBadge({ status }: { status: ApplicationStatus | string }) {
  const style = STATUS_STYLES[status as ApplicationStatus] ?? 'bg-ink-100 text-ink-700';
  return <span className={`badge ${style}`}>{status}</span>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && (
        <span className="badge bg-brand-100 text-brand-800 mb-3">{eyebrow}</span>
      )}
      <h2 className="text-3xl font-bold text-ink-900 sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-base text-ink-600">{description}</p>}
    </div>
  );
}
