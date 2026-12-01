# AGENTS.md — StdDict 에이전트 작업 규칙

이 파일은 이 프로젝트의 모든 AI 에이전트가 **항상** 지켜야 하는 규칙입니다.
문서 우선순위: `README.md`(무엇을 만드는가) > `DESIGN.md`(어떻게 보이는가) > `AGENTS.md`(어떻게 일하는가)

## 1. 기술 스택 (변경 금지)

- Next.js(App Router) + TypeScript(strict) + Tailwind CSS
- 차트 라이브러리, UI 컴포넌트 라이브러리, 상태관리 라이브러리를 쓰지 않는다. 막대 차트는 Tailwind div로 그린다.
- 새 npm 패키지를 추가해야 하면 **설치 전에 이유를 보고하고 사람의 승인을 받는다.**
- 프로젝트를 만들 때: 루트에 README.md·AGENTS.md·DESIGN.md·docs/·.github/가 이미 있어서 `create-next-app .`이 실패할 수 있다. 임시 폴더에 생성한 뒤 루트로 옮기고, **기존 문서 파일은 절대 덮어쓰지 않는다.**

## 2. 파일 소유권

README.md 5장 표의 "소유 파일"만 수정한다. 다른 에이전트의 파일은 **읽기만** 한다.
수정이 필요하면 직접 고치지 말고 코디네이터에게 "누구의 어떤 파일을 왜 바꿔야 하는지" 보고한다.

| 공유 파일 | 규칙 |
| ----- | ----- |
| `lib/types.ts` | Phase 1(foundation) 이후 **동결.** 바꿔야 하면 보고 → 사람 승인 후 Agent A만 수정 |
| `lib/store.ts` | Agent A 소유. 다른 에이전트는 `useWords`, `useTerms`, `useLastDiagnosis`, `resetToSeed`만 import |
| `lib/validator.ts` | Phase 1에서 시그니처만 맞춘 stub으로 생성(통과 결과를 반환). **이후에는 Agent B만 수정** |
| `lib/seed.ts` | Agent A 소유. 데이터는 README 부록 A와 정확히 일치해야 한다 |

## 3. 금지 사항

- `localStorage`를 컴포넌트에서 직접 접근하지 않는다. 반드시 `lib/store.ts`를 거친다.
- LocalStorage는 클라이언트에서만 읽는다(`'use client'` + `useEffect`). 서버 렌더링 중에 접근하면 hydration 오류가 난다.
- `dangerouslySetInnerHTML`, `eval`, 외부 `fetch`/API 호출을 쓰지 않는다.
- `main`에 직접 push, `git push --force`, merge를 하지 않는다. **Merge와 배포는 사람이 한다.**
- 요청받지 않은 리팩터링, 파일 이동, 이름 변경을 하지 않는다.

## 4. 디자인 규칙

- 색·간격·폰트·모서리는 DESIGN.md의 토큰만 쓴다. 임의의 hex 값을 쓰지 않는다.
- 상태 색은 의미를 고정한다: 통과 `#1F9D55` / 경고 `#E08A00` / 오류 `#D93A3A`. 칩·배지·위반 아이콘에만 쓴다.
- 영문 약어 값(`CUST_NO` 등)은 항상 모노스페이스 폰트로 표시한다.

## 5. 커밋 규칙

- 형식: `type(scope): 설명` — type은 `feat` `fix` `style` `refactor` `docs` `chore`, scope는 `words` `terms` `diagnosis` `dashboard` `core` `qa`
  - 예: `feat(terms): 금칙어 검출(V2)과 표준단어 제안 추가`
- 기능 하나당 커밋 하나. "작업 완료" 같은 뭉뚱그린 커밋은 금지

## 6. 완료의 정의 ("다 했다"고 보고하기 전에)

1. `npm run lint`, `npx tsc --noEmit`, `npm run build`가 모두 통과한다.
2. 내 모듈에 해당하는 README 5-3 QA 항목을 `npm run dev`로 브라우저에서 직접 확인했다.
3. 아래 형식으로 보고한다.

```
[완료 보고] Agent ?
- 브랜치 / 커밋 수:
- 변경 파일:
- 확인한 QA 항목: (번호와 결과)
- 남은 문제 / 다른 에이전트에게 요청할 것:
```
