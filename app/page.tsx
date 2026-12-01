import {
  DashboardClient,
  DiagnosisLinkButton,
} from '@/components/dashboard/DashboardClient';

export default function DashboardPage() {
  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[20px] font-semibold leading-7 text-ink">
            대시보드
          </h1>
          <p className="text-[14px] leading-5 text-muted">
            등록된 표준단어·표준용어 현황과 최근 일괄 진단 표준화율을 요약합니다.
          </p>
        </div>
        <DiagnosisLinkButton />
      </div>

      <DashboardClient />
    </div>
  );
}
