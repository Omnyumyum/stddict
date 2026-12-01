export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[20px] font-semibold leading-7 text-ink">
          대시보드
        </h1>
        <p className="text-[14px] leading-5 text-muted">
          등록된 표준단어·표준용어 현황과 최근 일괄 진단 표준화율을 요약합니다.
        </p>
      </div>

      <section className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold leading-6 text-ink">
              Phase 1 기반 라우트 준비 완료
            </h2>
            <p className="mt-1 text-[14px] leading-5 text-muted">
              Phase 2에서 Agent C가 KPI 카드, 위반 유형 막대(V1–V4), 최근 등록
              용어 대시보드를 구현합니다.
            </p>
          </div>
          <span className="px-2 py-1 rounded bg-surface border border-border font-mono text-[11px] font-medium text-muted shrink-0">
            /
          </span>
        </div>
      </section>
    </div>
  );
}
