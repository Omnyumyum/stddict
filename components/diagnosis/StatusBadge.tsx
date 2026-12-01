import type { DiagnosisRow } from '@/lib/types';

const BADGE: Record<DiagnosisRow['status'], { label: string; className: string }> = {
  pass: {
    label: '통과',
    className: 'bg-status-pass-bg text-status-pass border-status-pass-border',
  },
  warning: {
    label: '경고',
    className:
      'bg-status-warning-bg text-status-warning border-status-warning-border',
  },
  error: {
    label: '오류',
    className: 'bg-status-error-bg text-status-error border-status-error-border',
  },
};

export function StatusBadge({ status }: { status: DiagnosisRow['status'] }) {
  const badge = BADGE[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-[2px] text-[12px] font-medium leading-4 whitespace-nowrap ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}
