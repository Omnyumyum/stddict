'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  clampPercent,
  COUNTED_CODES,
  formatRate,
} from '@/components/diagnosis/diagnose';
import type { CountedCode } from '@/components/diagnosis/diagnose';
import { useLastDiagnosis, useTerms, useWords } from '@/lib/store';

const RULE_LABEL: Record<CountedCode, string> = {
  V1: '미등록 단어',
  V2: '금칙어 사용',
  V3: '분류어 미종결',
  V4: '약어 30자 초과',
};

function KpiCard({
  label,
  value,
  sub,
  muted = false,
}: {
  label: string;
  value: ReactNode;
  sub: ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 md:p-6">
      <p className="text-[12px] leading-4 text-muted">{label}</p>
      <p
        className={`mt-2 text-[24px] leading-8 md:text-[32px] md:leading-10 font-bold tabular-nums ${
          muted ? 'text-muted' : 'text-ink'
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-[14px] leading-5 text-muted tabular-nums">{sub}</p>
    </div>
  );
}

export function DashboardClient() {
  const { words } = useWords();
  const { terms } = useTerms();
  const { last } = useLastDiagnosis();

  const classWordCount = words.filter((word) => word.isClassWord).length;
  const recentTerms = [...terms]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const counts: Record<CountedCode, number> = {
    V1: last?.counts?.V1 ?? 0,
    V2: last?.counts?.V2 ?? 0,
    V3: last?.counts?.V3 ?? 0,
    V4: last?.counts?.V4 ?? 0,
  };
  const maxCount = Math.max(...COUNTED_CODES.map((code) => counts[code]));

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
        <KpiCard
          label="표준단어"
          value={`${words.length}개`}
          sub={`그중 분류어 ${classWordCount}개`}
        />
        <KpiCard
          label="표준용어"
          value={`${terms.length}개`}
          sub="등록된 표준용어"
        />
        {last ? (
          <KpiCard
            label="최근 진단 표준화율"
            value={`${formatRate(last.rate)}%`}
            sub={`${last.total}개 중 ${last.passCount}개 통과`}
          />
        ) : (
          <KpiCard
            label="최근 진단 표준화율"
            value="–"
            sub="진단 기록 없음"
            muted
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        <section
          aria-labelledby="violation-title"
          className="bg-card border border-border rounded-xl p-4 md:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="violation-title"
              className="text-[16px] font-semibold leading-6 text-ink"
            >
              위반 유형별 건수
            </h2>
            <span className="text-[12px] leading-4 text-muted">
              {last ? '최근 진단 기준' : '진단 기록 없음'}
            </span>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {COUNTED_CODES.map((code) => {
              const count = counts[code];
              const width =
                maxCount > 0 ? clampPercent((count / maxCount) * 100) : 0;
              return (
                <li key={code} className="flex items-center gap-3">
                  <span className="w-8 shrink-0 font-mono text-[13px] font-medium leading-[18px] text-ink">
                    {code}
                  </span>
                  <span className="w-24 shrink-0 text-[12px] leading-4 text-muted truncate">
                    {RULE_LABEL[code]}
                  </span>
                  <div className="h-2 flex-1 min-w-0 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-[14px] font-medium leading-5 text-ink tabular-nums">
                    {count}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="recent-title"
          className="bg-card border border-border rounded-xl overflow-hidden"
        >
          <div className="px-4 py-3 md:px-6 md:py-4 border-b border-border">
            <h2
              id="recent-title"
              className="text-[16px] font-semibold leading-6 text-ink"
            >
              최근 등록 용어
            </h2>
          </div>
          {recentTerms.length === 0 ? (
            <p className="px-4 py-6 md:px-6 text-[14px] leading-5 text-muted">
              등록된 표준용어가 없습니다.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="h-9 bg-surface border-b border-border">
                    <th className="px-4 md:px-6 text-[12px] font-medium leading-4 text-muted whitespace-nowrap">
                      용어명
                    </th>
                    <th className="px-4 md:px-6 text-[12px] font-medium leading-4 text-muted whitespace-nowrap">
                      영문 약어
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentTerms.map((term) => (
                    <tr
                      key={term.id}
                      className="h-10 border-b border-border last:border-b-0 hover:bg-surface"
                    >
                      <td className="px-4 md:px-6 text-[14px] leading-5 text-ink whitespace-nowrap">
                        {term.name}
                      </td>
                      <td className="px-4 md:px-6 whitespace-nowrap">
                        <span className="inline-block rounded bg-surface border border-border px-2 py-[2px] font-mono text-[13px] font-medium leading-[18px] text-ink">
                          {term.abbr}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function DiagnosisLinkButton() {
  return (
    <Link
      href="/diagnosis"
      className="inline-flex items-center justify-center h-11 md:h-9 px-4 rounded-lg bg-primary text-[13px] font-medium leading-4 text-card whitespace-nowrap hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
    >
      진단하러 가기
    </Link>
  );
}
