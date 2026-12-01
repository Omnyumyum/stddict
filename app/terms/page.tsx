import { TermBuilder } from '@/components/terms/TermBuilder';
import { TermTable } from '@/components/terms/TermTable';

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

      <TermBuilder />
      <TermTable />
    </div>
  );
}
