export default function TermsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[20px] font-semibold leading-7 text-ink">
          용어 만들기
        </h1>
        <p className="text-[14px] leading-5 text-muted">
          한글 용어를 분해해 영문 약어와 데이터 타입을 생성하고 표준 위반을
          검증합니다.
        </p>
      </div>

      <section className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold leading-6 text-ink">
              Phase 1 기반 라우트 준비 완료
            </h2>
            <p className="mt-1 text-[14px] leading-5 text-muted">
              Phase 2에서 Agent B가 용어 생성·검증기와 표준용어 목록을
              구현합니다.
            </p>
          </div>
          <span className="px-2 py-1 rounded bg-surface border border-border font-mono text-[11px] font-medium text-muted shrink-0">
            /terms
          </span>
        </div>
      </section>
    </div>
  );
}
