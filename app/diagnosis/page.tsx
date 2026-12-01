import { DiagnosisClient } from '@/components/diagnosis/DiagnosisClient';

export default function DiagnosisPage() {
  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[20px] font-semibold leading-7 text-ink">진단</h1>
        <p className="text-[14px] leading-5 text-muted">
          기존 테이블 컬럼명을 일괄 진단하고 표준화율과 위반 사유를 확인합니다.
        </p>
      </div>

      <DiagnosisClient />
    </div>
  );
}
