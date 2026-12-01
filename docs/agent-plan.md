# StdDict 구현 계획서 (Implementation Plan)

> 기준 문서 우선순위: [README.md](../README.md) (요구사항) > [DESIGN.md](../DESIGN.md) (디자인 시스템) > [AGENTS.md](../AGENTS.md) (작업 규칙)

---

## 1. 공통 아키텍처 및 작업 제약

- **기술 스택 (변경 금지):** Next.js (App Router) + TypeScript (`strict`) + Tailwind CSS
  - 차트·UI·상태관리 외부 라이브러리 금지 (위반 유형 막대·프로그레스 바는 Tailwind `div`로 구현).
  - 신규 npm 패키지 추가 시 설치 전 사유 보고 및 사람 승인 필수.
- **프로젝트 스캐폴딩 주의:** 루트에 기존 문서(`README.md`, `DESIGN.md`, `AGENTS.md`, `RUNBOOK.md`, `docs/`, `agent_roles/`, `.github/`)가 존재하므로 임시 디렉터리에서 `create-next-app`을 생성한 뒤 루트로 이동하며, **기존 문서 파일은 절대 덮어쓰지 않는다.**
- **데이터 저장 및 안전성:**
  - 컴포넌트에서 `localStorage` 직접 접근 금지 → 반드시 `lib/store.ts` 경유 (`'use client'` + `useEffect`로 SSR hydration 오류 방지).
  - LocalStorage 키 고정: `stddict:words`, `stddict:terms`, `stddict:lastDiagnosis`, `stddict:version`.
  - `dangerouslySetInnerHTML`, `eval`, 외부 `fetch`/API 호출 금지. 모든 사용자 입력(예: `<script>alert(1)</script>`)은 일반 텍스트로 렌더링하고 빈 값 제출을 차단한다.
- **디자인 토큰 준수 (`DESIGN.md`):**
  - Light Mode 전용 (`surface: #F6F8FB`, `card: #FFFFFF`, `primary: #2B59C3`, `primary-hover: #2248A3`, `ink: #111827`, `muted: #6B7280`, `border: #E3E8EF`).
  - 상태 색(`#1F9D55` 통과 / `#E08A00` 경고 / `#D93A3A` 오류)은 칩·배지·위반 아이콘에만 사용.
  - 폰트: 본문 Pretendard(폴백 `Inter, -apple-system, sans-serif`), 영문 약어(`CUST_NO`, `DLVR_?_CN`) 및 데이터 타입(`VARCHAR(20)`)은 **JetBrains Mono**, 수치(KPI·건수·퍼센트)는 `tabular-nums`.
  - 반응형: Desktop(`>=1280px`) 좌측 고정 사이드바, Tablet(`768–1279px`) 축소/반응형, Mobile(`<768px`, 375px 검증) 하단 고정 탭바 4개 + 터치 영역 최소 `44px` + 표 `overflow-x-auto` 가로 스크롤 유지.
- **Git 및 커밋 규칙:**
  - `main` 직접 push, `git push --force`, 임의 merge 금지 (**Merge와 배포는 사람이 수행**).
  - 커밋 형식: `type(scope): 설명` (`type`: `feat|fix|style|refactor|docs|chore`, `scope`: `words|terms|diagnosis|dashboard|core|qa`), 기능당 1커밋 원칙.

---

## 2. Phase 1–3 전체 실행 로드맵 (README 5-2 순서)

```mermaid
flowchart LR
    P1["Phase 1: Foundation<br>Agent A (feature/a-foundation)<br>타입·스토어·시드·stub·레이아웃"]
    P2A["Phase 2: 단어사전 UI<br>Agent A (feature/a-words)"]
    P2B["Phase 2: validator + 용어 UI<br>Agent B (feature/b-terms)"]
    P2C["Phase 2: 대시보드·진단 UI<br>Agent C (feature/c-diagnosis)"]
    P3["Phase 3: 통합·QA·PR·배포<br>QA Agent (feature/qa) & 통합<br>PR 순서: b-terms -> a-words -> c-diagnosis"]

    P1 -->|"main Merge (인터페이스 동결)"| P2A
    P1 -->|"main Merge (stub 기반 병렬 착수)"| P2B
    P1 -->|"main Merge (stub 기반 병렬 착수)"| P2C
    P2A --> P3
    P2B -->|"실제 validator 반영"| P3
    P2C --> P3
```

---

## 3. Phase별 상세 계획

### Phase 1 — Foundation (기반 구축 및 모듈 계약 고정)

| 항목 | 내용 |
| --- | --- |
| **담당 에이전트** | **Agent A** |
| **브랜치** | `feature/a-foundation` |
| **소유 파일** | 프로젝트 기본 설정(`package.json`, `tsconfig.json`, `next.config.*`, Tailwind 설정, `app/globals.css`), `.github/workflows/ci.yml`, `lib/types.ts`, `lib/store.ts`, `lib/seed.ts`, `lib/validator.ts`*(Phase 1 stub 한정)*, `app/layout.tsx`, `components/nav/*`, 4개 빈 라우트 페이지(`app/page.tsx`, `app/words/page.tsx`, `app/terms/page.tsx`, `app/diagnosis/page.tsx`) |
| **핵심 구현 내용** | 1. Next.js(App Router) + TypeScript(`strict`) + Tailwind 초기화 (임시 폴더 생성 후 이동, 기존 문서 보존).<br>2. `lib/types.ts`: README 5-1의 `StdWord`, `StdTerm`, `RuleCode`, `Violation`, `AnalysisResult`, `DiagnosisRow`, `LastDiagnosis` 정의 후 **동결**.<br>3. `lib/seed.ts`: README 부록 A 데이터 100% 일치 구현 (일반 단어 15개 + 분류어 9개 = 24개, 표준용어 8개, 진단 예시 컬럼 8줄).<br>4. `lib/store.ts`: `useWords`, `useTerms`, `useLastDiagnosis`, `resetToSeed` 구현 (LocalStorage 4개 키, 클라이언트 전용 로드, 최초 진입 시 시드 자동 초기화).<br>5. `lib/validator.ts`: `analyzeTerm(input, words, terms): AnalysisResult` 시그니처만 맞춘 **stub** 생성 (항상 `passed: true`, `violations: []` 반환). Phase 1 이후 수정 권한은 Agent B로 이관.<br>6. `app/layout.tsx` & `components/nav/*`: DESIGN.md 토큰·폰트 적용, 데스크톱 좌측 사이드바(`홈`/`단어사전`/`용어 만들기`/`진단` + 하단 `샘플 데이터로 초기화`) 및 `<768px` 하단 고정 탭바 4개(최소 `44px` 터치 영역).<br>7. `.github/workflows/ci.yml`을 이 브랜치에 포함해 첫 PR에서 CI 활성화. |
| **완료 조건** | - 기존 루트 문서 파일 무손상 유지<br>- `lib/types.ts`가 README 5-1과 완전 일치, `lib/seed.ts`가 부록 A(24단어/9분류어/8용어/8진단예시)와 완전 일치<br>- 4개 경로(`/`, `/words`, `/terms`, `/diagnosis`) 정상 이동 및 375px 모바일 하단 탭바·hydration 오류 없음 확인<br>- `npm run lint`, `npx tsc --noEmit`, `npm run build` 통과<br>- GitHub PR 생성 → Actions CI 초록불 → 사람 Diff 리뷰 후 `main` Merge |

---

### Phase 2 — 병렬 기능 개발 (3개 독립 모듈 동시 구현)

> Phase 1이 `main`에 merge된 뒤, 각 에이전트는 독립 브랜치(워크트리)에서 **자기 소유 파일만** 수정하며 병렬로 개발합니다. 공유 파일(`lib/types.ts`, `lib/store.ts`, `lib/seed.ts`, `app/layout.tsx`, `components/nav/*`)은 읽기 전용입니다.

| 담당 에이전트 | 브랜치 | 소유 파일 | 핵심 구현 내용 | 완료 조건 |
| --- | --- | --- | --- | --- |
| **Agent A**<br>(단어사전 · S2) | `feature/a-words` | `app/words/*`<br>`components/words/*` | - 단어 표(단어명·영문약어 모노스페이스·영문명·분류어 여부·금칙어 칩)<br>- 검색(단어명·약어) 및 `분류어만 보기` 토글<br>- 등록·수정 모달: 단어명(한글, 필수, 중복 불가), 영문약어(대문자·숫자, 필수, 중복 불가), 영문명, 정의, 분류어 여부 + 기본 타입, 금칙어 태그 입력(Enter 추가)<br>- 삭제 보호: 표준용어에서 사용 중인 단어는 사용 중인 용어 목록을 표시하고 삭제 차단<br>- 수정 안내: 사용 중인 단어 수정 시 `"N개 용어는 기존 약어를 유지합니다"` 안내 표시 및 기존 `StdTerm.abbr` 불변 유지<br>- URL 쿼리 `?add=<단어명>` 진입 시 단어명이 채워진 등록 모달 자동 열기 | - **README 5-3 #1, #2** 통과 (새로고침 영속성, 삭제 차단, 수정 안내 및 기존 약어 유지)<br>- `/words?add=요청` 접속 시 등록 모달 자동 열림 확인<br>- **#7–#9** 통과 (빈 값 차단, XSS 텍스트 출력, 375px 표 가로 스크롤, `lint`/`tsc`/`build`)<br>- AGENTS.md 6장 형식으로 완료 보고 |
| **Agent B**<br>(용어 생성·검증 · S3) | `feature/b-terms` | `app/terms/*`<br>`components/terms/*`<br>**`lib/validator.ts`**<br>*(stub → 실제 구현 교체)* | - **`lib/validator.ts` (`analyzeTerm` 시그니처 불변):**<br>  ① 공백 우선 분할 → ② 사전 단어명+금칙어 대상 왼쪽부터 최장일치 분해 → ③ 미일치 글자는 다음 일치 지점까지 모아 `unknown` 토큰화 → ④ `_` 연결 약어 생성(금칙어는 대응 표준단어 약어, 미등록은 `?`) + 마지막 분류어 기본 타입 추론 → ⑤ 규칙 검사:<br>  - `V1`(미등록, error), `V2`(금칙어 + 표준단어 제안, error)<br>  - `V3`(마지막 단어가 분류어 아님, warning — 금칙어는 대응 표준단어로 판단, 마지막 토큰이 미등록이면 생략)<br>  - `V4`(영문 약어 30자 초과, warning)<br>  - `V5`(용어명/약어 중복, `level: 'error'`)<br>  - `passed = violations.length === 0`<br>- **S3 UI:** 한글 입력창, 분해 단어 칩(상태 색), 약어·타입 미리보기(JetBrains Mono), 위반 목록, [표준용어로 등록](`error` 0건일 때만 활성, 경고만 있으면 확인 대화상자 경유), 하단 표준용어 표 조회·수정·삭제 | - **README 5-3 #3, #4** 통과 (`고객전화번호` → `CUST_TEL_NO`/`VARCHAR(20)` 통과; `손님이름` → `CUST_NM`/V2 2건/등록 비활성; `배송요청내용` → `DLVR_?_CN`/V1)<br>- 부록 A-4 8줄에 대해 `'요청'` 등록 전·후 기대 결과 100% 일치 검증 표 보고<br>- **#7–#9** 통과 (`lint`/`tsc`/`build`, 375px 가로 스크롤, XSS/빈 값 차단)<br>- AGENTS.md 6장 형식으로 완료 보고 |
| **Agent C**<br>(대시보드 & 진단 · S1, S4, S4-M) | `feature/c-diagnosis` | `app/page.tsx`<br>`components/dashboard/*`<br>`app/diagnosis/*`<br>`components/diagnosis/*`<br>*(단, `lib/validator.ts`는 import만)* | - **S4/S4-M 일괄 진단:** 텍스트 영역(부록 A-4 8줄 예시 불러오기 지원, 줄별 `trim`, 빈 줄 무시, 중복 줄 각각 1건 계산) → `analyzeTerm` 호출 → 화면 판정(위반 0건 또는 모든 위반이 V5인 경우만 통과, 경고 포함 시 미통과) → 표준화율(`통과/전체×100`, 프로그레스 바·`tabular-nums`) → 결과 표(입력값, 생성 약어 모노스페이스, 상태 배지, 위반 사유, V1 행 `[사전에 추가]` → `/words?add=<토큰>`, V2 행 표준단어 제안) → `useLastDiagnosis().save()`로 저장. 모바일(`<768px`)은 표준화율 카드 → 입력 카드 → 가로 스크롤 표 순 스택<br>- **S1 홈 대시보드:** KPI 카드 3개(표준단어 수/분류어 수, 표준용어 수, 최근 진단 표준화율), 위반 유형 가로 막대(**V1–V4**, 한 행에 V2가 2건이면 2로 합산, 축 없는 `#2B59C3` Tailwind div), 최근 등록 용어 5행, `[진단하러 가기]` 버튼 | - stub 상태에서 S1·S4·S4-M 화면 흐름, 반응형 레이아웃(375px 포함), `stddict:lastDiagnosis` 저장·대시보드 연동 완성<br>- **#7–#9** 통과 (`lint`/`tsc`/`build`, 빈 값 차단, XSS 텍스트 출력)<br>- AGENTS.md 6장 형식으로 완료 보고<br>*(실제 수치 50%→62.5% 검증은 Phase 3 통합 후 최종 통과 확인)* |

---

### Phase 3 — 통합 · QA 검증 · PR 및 배포

| 항목 | 내용 |
| --- | --- |
| **담당 에이전트** | **QA Agent** (통합 검증 및 리포트 작성) · **Agent A/B/C** (결함 수정 시 소유 파일만 수정) · **사람** (PR 리뷰·Merge·Vercel Preview/Production 최종 승인) |
| **브랜치** | - 로컬 통합 QA 검증: `feature/qa` (또는 통합 브랜치 `feature/integration`)<br>- GitHub PR 및 `main` 머지 순서: **`feature/b-terms` → `feature/a-words` → `feature/c-diagnosis`** |
| **소유 파일** | - QA Agent: `docs/qa-report.md` 단일 파일만 수정 (앱 코드 수정 절대 금지)<br>- 결함 수정 시 Agent A/B/C는 Phase 2의 자기 소유 파일 범위만 수정 |
| **핵심 수행 절차** | 1. **로컬 통합 검증 (`feature/qa`):** `feature/a-words`, `feature/b-terms`, `feature/c-diagnosis`를 QA 브랜치에 로컬 merge해 통합본 구성.<br>2. **정적 검증 + 브라우저 전수 QA:** `npm run lint`, `npx tsc --noEmit`, `npm run build` 실행 후 `npm run dev`에서 README 5-3 **1–9번 전체** 및 375px 모바일 뷰포트 검증.<br>3. **결함 리포트 및 수정 루프:** 발견 이슈를 Critical / Major / Minor로 분류하고 담당 에이전트와 파일 경로를 `docs/qa-report.md`에 기록 → 담당 에이전트 수정 → **Critical 0건, Major 0건**이 될 때까지 재검증 반복.<br>4. **순차 PR·리뷰·Preview 확인:**<br>   - ① `feature/b-terms` PR → CI·Diff 리뷰·Vercel Preview 확인 → 사람 Merge<br>   - ② `feature/a-words` PR → CI·Diff 리뷰·Vercel Preview 확인 → 사람 Merge<br>   - ③ `feature/c-diagnosis`가 `main`을 pull/merge해 실제 `validator.ts` 반영 후 **50% → 62.5%** 재검증 → PR → CI·Diff 리뷰·Vercel Preview 확인 → 사람 Merge<br>5. **Production 최종 확인:** 운영 URL에서 Prototype Flow(`S1 → S4(50%) → S2(?add=요청) → S4(62.5%) → S3 → S1`) 최종 점검 후 승인. |
| **완료 조건** | - **README 5-3 #1–#9 전항목 통과:**<br>  - #5: 부록 A-4 8줄 진단 시 표준화율 **50%**(4/8), 대시보드 V1–V4 막대 **V1 1, V2 3, V3 1, V4 0**<br>  - #6: `'요청'`을 `[사전에 추가]` → 약어 `REQ` 등록 → 재진단 시 `배송요청내용`이 `DLVR_REQ_CN`으로 통과, 표준화율 **62.5%**(5/8)<br>  - #7–#9: XSS/빈 값 안전성, 375px 가로 스크롤, CI(`lint`·`tsc`·`build`) 전체 통과<br>- `docs/qa-report.md` 기준 **Critical 0건, Major 0건**, 최종 배포 가능 판정 및 사람 승인 완료 |

---

## 4. Agent C가 Agent B의 `validator`를 기다리지 않고 병렬로 일할 수 있는 이유

Agent C의 일괄 진단과 대시보드는 런타임에 `lib/validator.ts`의 `analyzeTerm`을 호출하지만, 다음 **4가지 설계 장치** 덕분에 Agent B의 구현을 기다리지 않고 Phase 2에서 동시에 개발할 수 있습니다.

1. **Phase 1에서의 인터페이스 계약(Contract) 동결**
   - Phase 1(`feature/a-foundation`)에서 `lib/types.ts`의 입출력 타입(`StdWord`, `StdTerm`, `AnalysisResult`, `Violation`, `RuleCode`, `DiagnosisRow`, `LastDiagnosis`)을 확정·동결하고, `lib/validator.ts`에 `analyzeTerm(input, words, terms): AnalysisResult`의 **시그니처만 맞춘 stub**을 먼저 `main`에 머지합니다.
   - 양쪽 에이전트 모두 이 고정된 계약을 기준으로 작업하므로, Agent B는 시그니처를 절대 변경하지 않고, Agent C는 계약된 반환 타입을 그대로 신뢰하고 코딩할 수 있습니다.

2. **Stub을 통한 컴파일·빌드·UI 흐름 독립 검증**
   - `lib/validator.ts` stub이 항상 유효한 `AnalysisResult`(`passed: true`, `violations: []`)를 반환하므로, Agent C는 `analyzeTerm`을 실제 경로에서 그대로 `import`하면서도 `npm run lint`, `npx tsc --noEmit`, `npm run build`를 오류 없이 통과시킬 수 있습니다.
   - 실제 검증 알고리즘이 아직 없어도 Agent C는 **입력 파싱(`trim`, 빈 줄 무시, 중복 줄 카운트), 결과 표 렌더링, 표준화율 계산 및 프로그레스 바, `useLastDiagnosis` 저장/복원, S1 대시보드 KPI·V1–V4 막대·최근 용어 5행, `/words?add=<토큰>` 이동 링크, 375px 반응형 레이아웃**까지 UI와 상태 흐름 전체를 미리 완성할 수 있습니다.

3. **검증 엔진과 화면 판정 로직의 책임 분리**
   - README 5-1 계약에 따라 `analyzeTerm`은 순수하게 토큰 분해·약어 생성·V1–V5 위반 목록만 반환하고, **"진단에서는 위반이 없거나 모든 위반이 V5인 경우만 통과, 경고가 있으면 미통과"** 및 **"대시보드 `counts`는 V1–V4만 집계(한 행에 동일 코드 2건이면 2로 합산)"** 같은 진단·대시보드 전용 판정/집계 로직은 Agent C의 코드 내부에 구현됩니다.
   - 즉, Agent C는 `AnalysisResult.violations` 배열을 해석하는 분기(통과/경고/오류 배지, V1 `[사전에 추가]` 버튼, V2 제안 문구, V1–V4 건수 합산)를 Agent B의 내부 구현과 무관하게 완성할 수 있습니다.

4. **파일 소유권 분리에 따른 무충돌 교체(Drop-in Replacement)**
   - `lib/validator.ts`의 수정 권한은 Phase 2에서 오직 Agent B에게만 있으며, Agent C는 해당 파일을 수정하지 않고 `import`만 수행합니다.
   - 따라서 Phase 3에서 Agent B의 `feature/b-terms`가 `main`에 먼저 머지된 뒤 Agent C가 `main`을 반영(또는 통합 브랜치에 병합)하면, **Git 충돌이나 Agent C 코드 수정 없이** stub이 실제 `analyzeTerm`으로 즉시 교체되어 부록 A-4의 기대 수치(50% → 62.5%, V1=1/V2=3/V3=1/V4=0)가 그대로 동작합니다.

---

## 5. 구현 전 확인 사항 (문서 간 미세 불일치 정리)

최상위 문서 우선순위(`README.md > DESIGN.md > AGENTS.md`)에 따라 아래 두 가지 세부 사항을 본 계획에서 통일했습니다.

1. **대시보드 위반 유형 막대 범위:** 초기 `agent_roles/c-diagnosis.md`에는 `V1–V5`로 기재되어 있었으나, `README.md`(2장 ③, 5-1 `LastDiagnosis.counts`, 5-3 #5) 및 `DESIGN.md`(S1, Do)는 모두 **`V1–V4`**(부록 A-4 기대값 `V1 1, V2 3, V3 1, V4 0`)로 명시하고 있으므로 **`V1–V4` 기준**으로 구현합니다(`agent_roles/c-diagnosis.md`에도 `V1–V4`로 반영 완료).
2. **`lib/store.ts` 공개 훅 목록:** `AGENTS.md` 2장 표에는 `useWords`, `useTerms`, `resetToSeed`만 언급되어 있으나, `README.md` 5-1과 `RUNBOOK.md` Step 4-1에 따라 진단 결과 영속화용 **`useLastDiagnosis`**를 Phase 1 `lib/store.ts`에 함께 포함합니다.
