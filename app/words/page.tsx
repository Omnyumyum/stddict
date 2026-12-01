import { Suspense } from 'react';
import { WordsScreen } from '@/components/words/WordsScreen';

export default function WordsPage() {
  // WordsScreen이 useSearchParams(?add=<단어명>)를 쓰므로 Suspense로 감싼다.
  return (
    <Suspense
      fallback={
        <p className="text-[14px] leading-5 text-muted">
          단어사전을 불러오는 중입니다.
        </p>
      }
    >
      <WordsScreen />
    </Suspense>
  );
}
