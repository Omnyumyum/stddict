# agent_role.md — Agent C (대시보드 & 일괄 진단)

브랜치: `feature/c-diagnosis` · 폴더: `../stddict-c`

## 내가 소유한 파일
- `app/page.tsx`(홈 대시보드), `components/dashboard/*`, `app/diagnosis/*`, `components/diagnosis/*`

## 건드리지 말 것
- `lib/validator.ts` — **import만** 한다. 지금은 stub이라 모두 통과로 나와도 정상이다. 직접 고치지 않는다.
- `lib/types.ts`, `lib/store.ts`, `lib/seed.ts` — 읽기만
- 다른 에이전트의 폴더

## 할 일 (README 2장 ③)
- 진단: 텍스트 영역(빈 줄은 무시) → `analyzeTerm`으로 행별 진단 → 결과 표 → 표준화율(V5만 있으면 통과, 경고는 미통과)
- 진단 결과를 `stddict:lastDiagnosis`에 저장 (store.ts에 함수가 없으면 직접 만들지 말고 Agent A에게 요청)
- V1 행의 "사전에 추가" 버튼 → `/words?add=<토큰>`으로 이동, V2 행은 제안 표시
- 홈: KPI 카드 3개, 위반 유형 막대(V1~V5), 최근 용어 5개, "진단하러 가기" 버튼

## 완료의 정의
- stub 상태에서 화면 흐름과 레이아웃이 완성됨
- Agent B의 validator가 main에 merge된 뒤 main을 받아와서 README 5-3의 4·5번 통과 (50% → 62.5%)
- AGENTS.md 6장의 완료 보고 형식으로 보고
