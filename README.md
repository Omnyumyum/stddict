# StdDict — 미니 데이터 표준용어 사전 웹 앱 (Micro MVP) 요구사항 명세서

> 컬럼명 하나 지을 때마다 "고객명이야, 고객이름이야, CUST_NM이야, CLNT_NAME이야?"를 반복하지 않도록,
> **표준단어 사전 → 표준용어 자동 생성·검증 → 컬럼명 일괄 진단**을 한 흐름으로 제공하는 웹 앱입니다.

---

## 0. Project Brief

| 항목 | 내용 |
| ----- | ----- |
| **01 · 프로젝트** | StdDict (미니 데이터 표준용어 사전) |
| **02 · 대상** | 소규모 프로젝트에서 DB 테이블을 설계하는 개발자·데이터 담당자, 데이터 표준화를 처음 접하는 학생 |
| **03 · 문제** | 같은 개념이 사람마다 다른 컬럼명(고객이름 / 손님명 / CLIENT_NAME)으로 만들어져 데이터 통합·검색이 어렵다. 엑셀로 관리하는 단어사전은 용어를 만들 때 사전과 대조하는 작업을 사람이 일일이 해야 한다. |
| **04 · 목표** | 표준단어만 등록해 두면 한글 용어를 입력했을 때 **단어 분해 → 영문 약어 생성 → 표준 위반 검사**가 자동으로 되고, 기존 컬럼 목록의 **표준화율**을 바로 확인할 수 있다. |
| **05 · 필수 기능 5개** | ① 표준단어 사전 CRUD ② 한글 용어 → 영문 약어 자동 생성 ③ 표준 위반 검증(미등록·금칙어·분류어·길이·중복) ④ 컬럼명 일괄 진단과 표준화율 ⑤ 대시보드 |
| **06 · 성공 기준** | 컬럼명 10개를 붙여넣으면 **3초 안에** 항목별 위반 사유와 전체 표준화율(%)이 표시된다. 진단에서 찾은 미등록 단어를 **2클릭 안에** 사전에 등록하고 다시 진단할 수 있다. |
| **07 · 화면 흐름** | 홈(대시보드) → 진단 → (미등록 단어) 단어사전 등록 → 용어 만들기 → 홈 |

---

## 1. 사용자 역할 및 사용 환경

회원가입·로그인과 권한 분리는 생략합니다. **단일 웹 앱** 안에서 사전 관리자와 사용자 기능을 함께 제공합니다.

| 사용자 관점 | 주요 사용 환경 | 핵심 요구사항 |
| ----- | ----- | ----- |
| **표준 관리자** (사전 관리) | PC 웹 | 표준단어·분류어·금칙어 등록·수정·삭제, 표준용어 승인 등록 |
| **설계자** (사전 사용) | PC 웹 / 태블릿 | 한글 용어로 영문 컬럼명 생성, 기존 테이블 컬럼명 일괄 진단, 표준화율 확인 |

---

## 2. 핵심 기능 요구사항

Multi-Agent 병렬 개발 때 파일 충돌이 없도록 **3개의 독립 모듈**로 나눕니다.

### ① 표준단어 사전 (Word Dictionary)

* **단어 목록 조회:** 표준단어를 표로 보여줍니다(단어명, 영문약어, 영문명, 분류어 여부, 금칙어). 단어명·약어 **검색**과 **분류어만 보기** 필터를 지원합니다.
* **단어 추가/수정/삭제(CRUD):** 아래 항목으로 등록합니다.
  * 단어명(한글, 필수, 중복 불가), 영문약어(대문자·숫자, 필수, 중복 불가), 영문명, 정의
  * **분류어 여부**(번호·명·일자·코드·여부·금액처럼 용어 맨 끝에 오는 단어)와 기본 데이터 타입(예: `VARCHAR(20)`)
  * **금칙어 목록**(이 표준단어 대신 쓰면 안 되는 말. 예: 고객 ← 손님, 클라이언트)
* **삭제 보호 및 수정 안내:** 등록된 표준용어가 쓰고 있는 단어는 **삭제할 수 없으며**, 사용 중인 용어 목록을 보여주고 삭제를 막습니다. 단어의 약어나 이름을 수정해도 이미 등록된 `StdTerm.abbr`는 등록 당시 값을 유지하며, 수정 모달에 `"N개 용어는 기존 약어를 유지합니다"` 안내를 표시합니다.
* **외부 진입:** URL 쿼리 `?add=<단어명>`으로 들어오면 단어명이 미리 채워진 등록 모달을 엽니다. 진단 화면에서 넘어올 때 씁니다.

### ② 표준용어 생성·검증 (Term Builder)

* **용어 분해:** 한글 용어(예: `고객전화번호`)를 입력하면 사전의 단어명과 금칙어를 대상으로 왼쪽부터 **최장일치**로 분해합니다(→ 고객 + 전화 + 번호). 어떤 단어와도 맞지 않는 글자는 다음 일치 지점까지 모아 하나의 미등록 토큰으로 만듭니다(`배송요청내용` → 배송 + **요청**(미등록) + 내용). 입력에 공백이 있으면 공백을 기준으로 먼저 나눕니다.
* **영문 약어 자동 생성:** 분해된 단어의 약어를 `_`로 이어 붙입니다(→ `CUST_TEL_NO`). 금칙어는 대응하는 표준단어의 약어로, 미등록 토큰은 `?`로 조합해 미리보기에 표시합니다(예: `손님이름` → `CUST_NM`, `배송요청내용` → `DLVR_?_CN`). 데이터 타입은 마지막 분류어의 기본 타입을 따릅니다.
* **표준 위반 검증:** 아래 규칙으로 검사하고, 단어 칩마다 색으로 결과를 보여줍니다.

| 코드 | 규칙 | 등급 | 예시 |
| ----- | ----- | ----- | ----- |
| V1 | 사전에 없는 단어가 포함됨 | 오류 | `배송요청내용` → '요청' 미등록 |
| V2 | 금칙어를 사용함 → 표준단어 제안 | 오류 | `손님명` → '손님' 대신 '고객' |
| V3 | 마지막 단어가 분류어가 아님 (금칙어는 대응하는 표준단어로 판단, 마지막 토큰이 미등록이면 검사 생략) | 경고 | `고객전화` → 분류어로 끝나지 않음 |
| V4 | 영문 약어가 30자를 넘음 | 경고 | — |
| V5 | 같은 용어명이나 약어가 이미 등록됨 | 오류 (`level: 'error'`) | `고객번호` 재등록 |

> `analyzeTerm`은 V5도 `level: 'error'`로 반환하며 `passed = violations.length === 0`으로 계산합니다. 화면별 판정은 각 화면이 담당합니다. **용어 만들기**에서는 `level === 'error'`가 0건일 때만 등록할 수 있어 V5가 중복 등록을 막는 오류가 되고, **진단**에서는 위반이 없거나 모든 위반이 V5인 경우 "기존 표준용어를 재사용한 컬럼"으로 보아 통과로 표시합니다.

* **용어 등록:** `level === 'error'`인 위반이 0건일 때만 [표준용어로 등록] 버튼이 켜집니다. 경고가 있으면 확인 대화상자를 한 번 거칩니다(사람이 승인).
* **표준용어 목록:** 등록된 용어(용어명, 약어, 구성 단어, 데이터 타입, 정의)의 조회·수정·삭제

### ③ 대시보드 및 일괄 진단 (Dashboard & Diagnosis)

* **일괄 진단:** 텍스트 영역에 컬럼명(한글)을 한 줄에 하나씩 붙여넣고 [진단]을 누르면 ②의 검증 로직으로 각 항목을 검사합니다. 줄마다 앞뒤 공백을 제거(`trim`)하고 빈 줄은 무시하며, 중복된 줄은 각각 1건으로 셉니다. 결과는 표로 보여줍니다(입력값, 생성 약어, 결과, 위반 사유).
* **표준화율:** `통과 항목 수 / 전체 항목 수 × 100`을 프로그레스 바와 %로 표시합니다. 경고가 있는 항목은 통과로 세지 않고, 위반이 없거나 모든 위반이 V5인 항목(기존 표준용어와 일치)은 통과로 셉니다.
* **바로 고치기:** V1 행에는 [사전에 추가] 버튼이 있어 `단어사전?add=<단어>`로 이동합니다. V2 행에는 표준단어로 바꾼 제안을 보여줍니다.
* **대시보드(홈):** 핵심 지표 카드(표준단어 수와 그중 분류어 수, 표준용어 수, 최근 진단 표준화율), **위반 유형별 건수 막대(V1–V4)**, 최근 등록 용어 5개. 건수(`counts`)는 V1–V4만 집계하며(한 행에 V2가 2건이면 2로 셈), 대시보드 막대도 V1–V4만 표시합니다(부록 A-4 기준 기대값: V1 1, V2 3, V3 1, V4 0).

---

## 3. 비기능 요구사항 및 기술 제약

* **No-Backend & LocalStorage:** 백엔드 서버, DB, 외부 API는 쓰지 않습니다. 모든 데이터는 LocalStorage에 자동 저장되어 새로고침 후에도 유지됩니다.
  * 키: `stddict:words`, `stddict:terms`, `stddict:lastDiagnosis`, `stddict:version`
* **초기 목업 데이터 내장:** 처음 실행했을 때 빈 화면이 보이지 않도록 샘플 데이터를 불러옵니다. **[샘플 데이터로 초기화]** 버튼도 둡니다.
  * 표준단어 61개(그중 분류어 16개), 금칙어 44개, 표준용어 25개, 진단 예시 컬럼 8줄. 데이터는 부록 A에 있습니다.
  * ※ 샘플 단어와 약어는 시연용으로 직접 만든 것이며, 실제 공공데이터 공통표준과 다를 수 있습니다.
* **PC 우선 반응형 UI:** 표 중심 업무 도구라서 PC(1280px 이상)에 맞추되, 태블릿·모바일(375px 이상)에서도 표가 가로 스크롤되고 화면이 깨지지 않아야 합니다.
* **기술 스택:** Next.js(App Router) + TypeScript + Tailwind CSS. CI(`ci.yml`)의 lint·tsc·build를 통과해야 합니다.
* **입력 안전성:** 빈 값은 제출할 수 없습니다. 입력값은 텍스트로만 렌더링합니다(`dangerouslySetInnerHTML` 금지, `<script>` 문자열은 글자 그대로 표시).
* **UI 일관성:** Stitch MCP로 만든 프로토타입과 DESIGN.md의 컬러 팔레트, 타이포그래피, 표·카드·칩 스타일, 여백 규칙을 모든 컴포넌트에 똑같이 적용합니다. 검증 결과 색은 통과(초록), 경고(주황), 오류(빨강)으로 고정합니다.
* **범위 외 (확장 아이디어):** 표준도메인 관리 화면, 용어 신청→승인 워크플로우, 엑셀/CSV 가져오기, 공공데이터 공통표준 실데이터 연동

---

## 4. 화면 구성 (Stitch 프로토타입 대상, 4개)

| # | 화면 | 주요 요소 |
| ----- | ----- | ----- |
| S1 | **홈 (대시보드)** | KPI 카드 3개, 위반 유형 막대, 최근 용어, [진단하러 가기] |
| S2 | **단어사전** | 검색창, 분류어 필터, 단어 표, 등록/수정 모달(금칙어 태그 입력) |
| S3 | **용어 만들기** | 한글 입력창, 분해된 단어 칩(색상 상태), 생성 약어·타입 미리보기, 위반 목록, 등록 버튼, 하단 용어 표 |
| S4 | **진단** | 컬럼명 텍스트 영역, 표준화율 바, 결과 표, 행별 [사전에 추가] |

**Prototype Flow:** S1 → S4 (진단, 50%) → S2 (`?add=요청`으로 등록 모달) → S4 (다시 진단, 62.5%로 상승) → S3 → S1

---

## 5. 멀티 에이전트 분배

| 담당 에이전트 | 담당 모듈 및 역할 | 소유 파일(이 범위 밖은 수정 금지) |
| ----- | ----- | ----- |
| **Agent A** | 공통 레이아웃 & 단어사전 | `app/layout.tsx`, `components/nav/*`, `app/words/*`, `components/words/*`, **`lib/types.ts`, `lib/store.ts`, `lib/seed.ts`** |
| **Agent B** | 용어 생성·검증 | `app/terms/*`, `components/terms/*`, **`lib/validator.ts`** |
| **Agent C** | 대시보드 & 일괄 진단 | `app/page.tsx`, `components/dashboard/*`, `app/diagnosis/*`, `components/diagnosis/*` |

### 5-1. 모듈 간 인터페이스 계약 (Phase 1에서 고정)

```ts
// lib/types.ts — Agent A 소유
export interface StdWord {
  id: string; name: string; abbr: string; engName: string; definition: string;
  isClassWord: boolean; defaultType?: string; forbidden: string[];
}
export interface StdTerm {
  id: string; name: string; wordIds: string[]; abbr: string;
  dataType?: string; definition: string; createdAt: string;
}
export type RuleCode = 'V1' | 'V2' | 'V3' | 'V4' | 'V5';
export interface Violation { code: RuleCode; level: 'error' | 'warning'; message: string; token?: string; suggestion?: string; }
export interface AnalysisResult {
  input: string; tokens: { text: string; wordId?: string; status: 'ok' | 'unknown' | 'forbidden' }[];
  abbr: string; dataType?: string; violations: Violation[]; passed: boolean;
}
export interface DiagnosisRow {
  input: string; abbr: string; status: 'pass' | 'warning' | 'error'; violations: Violation[];
}
export interface LastDiagnosis {
  runAt: string; rows: DiagnosisRow[]; total: number; passCount: number; rate: number;
  counts: Record<'V1' | 'V2' | 'V3' | 'V4', number>;
}

// lib/validator.ts — Agent B 소유, Agent C는 import만 함
// passed = violations.length === 0, V5의 level은 'error'.
// 화면별 판정(용어 만들기: error 0건 시 등록 가능 / 진단: 모든 위반이 V5면 통과)은 각 화면이 수행
export function analyzeTerm(input: string, words: StdWord[], terms: StdTerm[]): AnalysisResult;

// lib/store.ts — Agent A 소유
export function useWords(): { words: StdWord[]; add; update; remove; };
export function useTerms(): { terms: StdTerm[]; add; update; remove; };
export function useLastDiagnosis(): { last: LastDiagnosis | null; save: (d: LastDiagnosis) => void; };
export function resetToSeed(): void;
```

### 5-2. 의존성 순서

**A가 `types.ts`·`store.ts`·`seed.ts`·레이아웃을 먼저 merge한다 → B와 C가 병렬로 개발한다(C는 `analyzeTerm`의 stub으로 시작한다) → B의 validator가 merge되면 C가 실제 함수로 바꿔 통합한다.**

| Phase | 작업 | 브랜치 |
| ----- | ----- | ----- |
| 1 | Agent A: 타입·스토어·시드·레이아웃/내비게이션 | `feature/a-foundation` |
| 2 | A: 단어사전 UI / B: validator + 용어 UI / C: 대시보드·진단 UI | `feature/a-words`, `feature/b-terms`, `feature/c-diagnosis` |
| 3 | 통합 · QA Agent 검증 · PR · Vercel Preview | `feature/integration` |

### 5-3. 완료 조건 (QA 체크리스트)

1. 단어 추가·수정·삭제 후 새로고침해도 유지되고, 사용 중인 단어는 사용 중인 용어 목록이 표시되며 삭제가 차단된다.
2. 사용 중인 단어의 약어·이름을 수정할 때 수정 모달에 `"N개 용어는 기존 약어를 유지합니다"` 안내가 뜨고, 수정 후에도 기존 `StdTerm.abbr`는 등록 당시 값을 유지한다.
3. `고객전화번호` 입력 → `CUST_TEL_NO`, 데이터 타입 `VARCHAR(20)`, 통과
4. `손님이름` → 약어 미리보기 `CUST_NM`, V2가 2건(고객, 명 제안), 등록 버튼 비활성 / `배송요청내용` → 약어 미리보기 `DLVR_?_CN`, V1('요청' 미등록)
5. 부록 A의 진단 예시 8줄(빈 줄 무시, 중복 줄 각각 1건 계산) → 표준화율 **50%**, 대시보드 위반 유형 막대(V1~V4): **V1 1, V2 3, V3 1, V4 0**
6. 진단 화면에서 '요청' [사전에 추가] → 약어 `REQ`로 등록 → 다시 진단하면 `배송요청내용`이 `DLVR_REQ_CN`으로 통과하고 표준화율이 **62.5%**가 됨
7. 빈 값 제출 차단, `<script>alert(1)</script>` 입력이 글자 그대로 표시됨
8. 375px 화면에서 표가 가로 스크롤되고 레이아웃이 깨지지 않음
9. `npm run lint`, `npx tsc --noEmit`, `npm run build` 통과

---

## 부록 A. 초기 목업 데이터

### A-1. 표준단어 (일반 단어 45개)

앞의 15개는 초기 데이터이며, 5-3의 기대 수치가 이 단어들에 맞춰져 있으므로 이름과 약어를 바꾸지 않습니다.

| 단어명 | 약어 | 영문명 | 금칙어 |
| ----- | ----- | ----- | ----- |
| 고객 | CUST | Customer | 손님, 클라이언트 |
| 회원 | MBR | Member | 멤버 |
| 주문 | ORD | Order | 오더 |
| 상품 | GDS | Goods | 제품 |
| 결제 | STLM | Settlement | 페이 |
| 배송 | DLVR | Delivery | 택배 |
| 전화 | TEL | Telephone | 폰 |
| 이메일 | EML | Email | 메일 |
| 가입 | JOIN | Join | |
| 탈퇴 | WHDWL | Withdrawal | |
| 등록 | REG | Registration | |
| 변경 | CHG | Change | 수정 |
| 시작 | BGNG | Beginning | |
| 종료 | END | End | |
| 사업자 | BZMN | Business Man | |
| 부서 | DEPT | Department | |
| 사원 | EMP | Employee | 직원 |
| 계약 | CTRT | Contract | 약정 |
| 청구 | DMND | Demand | |
| 납부 | PAY | Payment | 납입 |
| 신청 | APLY | Application | |
| 승인 | APRV | Approval | 컨펌 |
| 처리 | PRCS | Process | |
| 담당 | TKCG | Taking Charge | |
| 기관 | INST | Institution | |
| 지역 | RGN | Region | |
| 시설 | FCLT | Facility | |
| 품목 | ITEM | Item | 아이템 |
| 재고 | INVNT | Inventory | |
| 거래 | DLNG | Dealing | 트랜잭션 |
| 계좌 | ACNT | Account | 통장 |
| 은행 | BANK | Bank | 뱅크 |
| 사용자 | USER | User | 유저 |
| 관리자 | MNGR | Manager | 어드민, 운영자 |
| 업체 | BZENTY | Business Entity | 벤더 |
| 접수 | RCPT | Receipt | |
| 취소 | CNCL | Cancel | 캔슬 |
| 환불 | RFND | Refund | 리펀드 |
| 할인 | DSCNT | Discount | 세일 |
| 발급 | ISSU | Issue | |
| 만료 | EXPR | Expiry | |
| 최종 | LAST | Last | 마지막 |
| 휴대 | MBL | Mobile | 핸드폰, 모바일 |
| 상태 | STTS | Status | 스테이터스 |
| 유형 | TYPE | Type | 타입, 종류 |

### A-2. 분류어 (16개, `isClassWord: true`)

| 단어명 | 약어 | 기본 타입 | 금칙어 |
| ----- | ----- | ----- | ----- |
| 번호 | NO | VARCHAR(20) | 넘버 |
| 명 | NM | VARCHAR(100) | 이름, 네임 |
| 일자 | YMD | CHAR(8) | 날짜 |
| 일시 | DT | TIMESTAMP | |
| 코드 | CD | VARCHAR(10) | |
| 여부 | YN | CHAR(1) | 유무 |
| 금액 | AMT | NUMBER(15) | |
| 주소 | ADDR | VARCHAR(200) | 어드레스 |
| 내용 | CN | VARCHAR(4000) | |
| 수량 | QTY | NUMBER(10) | 개수 |
| 건수 | CNT | NUMBER(10) | 카운트 |
| 비율 | RT | NUMBER(5,2) | 퍼센트 |
| 시각 | TM | CHAR(6) | 타임 |
| 순번 | SN | NUMBER(10) | 시퀀스, 순서 |
| 구분 | SE | VARCHAR(10) | 분류 |
| 비고 | RMRK | VARCHAR(1000) | |

### A-3. 표준용어 (25개)

초기 8개: 고객번호 `CUST_NO` · 고객명 `CUST_NM` · 주문일자 `ORD_YMD` · 결제금액 `STLM_AMT` · 배송주소 `DLVR_ADDR` · 회원가입일자 `MBR_JOIN_YMD` · 상품코드 `GDS_CD` · 회원탈퇴여부 `MBR_WHDWL_YN`

추가 17개: 부서코드 `DEPT_CD` · 부서명 `DEPT_NM` · 사원번호 `EMP_NO` · 계약일자 `CTRT_YMD` · 계약유형코드 `CTRT_TYPE_CD` · 청구금액 `DMND_AMT` · 납부일자 `PAY_YMD` · 신청일시 `APLY_DT` · 승인여부 `APRV_YN` · 처리상태코드 `PRCS_STTS_CD` · 담당사원번호 `TKCG_EMP_NO` · 계좌번호 `ACNT_NO` · 휴대전화번호 `MBL_TEL_NO` · 재고수량 `INVNT_QTY` · 거래건수 `DLNG_CNT` · 할인비율 `DSCNT_RT` · 최종변경일시 `LAST_CHG_DT`

### A-4. 진단 예시 컬럼 (8줄 → 기대 표준화율 4/8 = 50%)

| 입력 | 기대 결과 |
| ----- | ----- |
| 고객전화번호 | 통과 `CUST_TEL_NO` |
| 손님이름 | V2 ×2 (고객, 명) |
| 주문날짜 | V2 (일자) |
| 고객전화 | V3 (분류어 아님) |
| 배송요청내용 | V1 ('요청' 미등록) |
| 결제금액 | 통과 (기존 표준용어 `STLM_AMT` 재사용) |
| 이메일주소 | 통과 `EML_ADDR` |
| 상품변경일시 | 통과 `GDS_CHG_DT` |

