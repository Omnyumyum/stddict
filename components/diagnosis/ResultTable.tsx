import Link from 'next/link';
import type { DiagnosisRow, Violation } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

function ViolationItem({ violation }: { violation: Violation }) {
  const codeColor =
    violation.level === 'error'
      ? 'bg-status-error-bg text-status-error border-status-error-border'
      : 'bg-status-warning-bg text-status-warning border-status-warning-border';

  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span
        className={`inline-flex items-center rounded-full border px-2 py-[2px] font-mono text-[11px] font-medium leading-[14px] ${codeColor}`}
      >
        {violation.code}
      </span>
      <span className="text-[14px] leading-5 text-ink">{violation.message}</span>
      {violation.code === 'V2' && violation.suggestion ? (
        <span className="text-[12px] leading-4 text-muted">
          제안:{' '}
          <span className="font-medium text-ink">{violation.suggestion}</span>
        </span>
      ) : null}
      {violation.code === 'V1' && violation.token ? (
        <Link
          href={`/words?add=${encodeURIComponent(violation.token)}`}
          aria-label={`'${violation.token}' 사전에 추가`}
          className="inline-flex items-center min-h-11 md:min-h-8 px-3 rounded-lg border border-border bg-card text-[13px] font-medium leading-4 text-ink whitespace-nowrap hover:bg-surface focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
        >
          사전에 추가
        </Link>
      ) : null}
    </li>
  );
}

function Reasons({ row }: { row: DiagnosisRow }) {
  if (row.violations.length === 0) {
    return <span className="text-[14px] leading-5 text-muted">–</span>;
  }
  if (row.status === 'pass') {
    // 모든 위반이 V5 → 기존 표준용어와 일치하는 컬럼
    return (
      <span className="text-[14px] leading-5 text-muted">
        기존 표준용어 재사용
      </span>
    );
  }
  return (
    <ul className="flex flex-col gap-1">
      {row.violations.map((violation, index) => (
        <ViolationItem key={index} violation={violation} />
      ))}
    </ul>
  );
}

export function ResultTable({ rows }: { rows: DiagnosisRow[] }) {
  return (
    <section
      aria-labelledby="result-title"
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6 border-b border-border">
        <h2
          id="result-title"
          className="text-[16px] font-semibold leading-6 text-ink"
        >
          진단 결과
        </h2>
        <span className="text-[12px] leading-4 text-muted tabular-nums">
          {rows.length}건
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="px-4 py-6 md:px-6 text-[14px] leading-5 text-muted">
          진단 결과가 여기에 표시됩니다.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="h-9 bg-surface border-b border-border">
                <th className="px-4 md:px-6 text-[12px] font-medium leading-4 text-muted whitespace-nowrap">
                  입력값
                </th>
                <th className="px-3 text-[12px] font-medium leading-4 text-muted whitespace-nowrap">
                  생성 약어
                </th>
                <th className="px-3 text-[12px] font-medium leading-4 text-muted whitespace-nowrap">
                  결과
                </th>
                <th className="px-3 pr-4 md:pr-6 text-[12px] font-medium leading-4 text-muted whitespace-nowrap">
                  위반 사유
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={index}
                  className="h-10 border-b border-border last:border-b-0 hover:bg-surface align-middle"
                >
                  <td className="px-4 md:px-6 py-2 text-[14px] leading-5 text-ink whitespace-nowrap">
                    {row.input}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {row.abbr ? (
                      <span className="inline-block rounded bg-surface border border-border px-2 py-[2px] font-mono text-[13px] font-medium leading-[18px] text-ink">
                        {row.abbr}
                      </span>
                    ) : (
                      <span className="text-[14px] leading-5 text-muted">–</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-3 pr-4 md:pr-6 py-2">
                    <Reasons row={row} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
