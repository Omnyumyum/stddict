import type { LastDiagnosis } from '@/lib/types';
import { clampPercent, formatRate } from './diagnose';

export function RateCard({ last }: { last: LastDiagnosis | null }) {
  return (
    <section
      aria-labelledby="rate-title"
      className="h-full bg-card border border-border rounded-xl p-4 md:p-6"
    >
      <h2
        id="rate-title"
        className="text-[16px] font-semibold leading-6 text-ink"
      >
        표준화율
      </h2>

      {last ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-[24px] leading-8 md:text-[32px] md:leading-10 font-bold text-ink tabular-nums">
              {formatRate(last.rate)}%
            </p>
            <p className="text-[14px] leading-5 text-muted tabular-nums">
              {last.total}개 중 {last.passCount}개 통과
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="표준화율"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={clampPercent(last.rate)}
            className="mt-4 h-3 w-full rounded-full bg-border overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${clampPercent(last.rate)}%` }}
            />
          </div>
          <p className="mt-3 text-[12px] leading-4 text-muted">
            경고가 있는 항목은 통과로 세지 않으며, 기존 표준용어와 일치하는
            항목은 통과로 셉니다.
          </p>
          <p className="mt-1 text-[12px] leading-4 text-muted tabular-nums">
            마지막 진단: {new Date(last.runAt).toLocaleString('ko-KR')}
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-[24px] leading-8 md:text-[32px] md:leading-10 font-bold text-muted tabular-nums">
            –%
          </p>
          <div className="mt-4 h-3 w-full rounded-full bg-border" />
          <p className="mt-3 text-[14px] leading-5 text-muted">
            아직 진단 기록이 없습니다. 컬럼명을 입력하고 [진단]을 누르세요.
          </p>
        </div>
      )}
    </section>
  );
}
