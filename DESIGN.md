# DESIGN.md — StdDict Design System

> Source: Stitch MCP `StdDict Design System` (`assets/4cb60fe9e73d4883991418e7e7041c8f`) + `README.md` / `AGENTS.md` 기준 정리

---

## 1. Overview

> **기준 문서 선언:** 이 문서가 디자인의 기준이다. Stitch 화면이나 Stitch 자동 생성 토큰(Material-3 YAML)과 값이 다르면 이 문서를 따른다.

**StdDict**는 DB 테이블을 설계하는 개발자와 데이터 담당자를 위한 **미니 데이터 표준용어 사전 웹 앱**입니다.
표준단어 등록, 한글 용어 → 영문 컬럼명 자동 생성 및 표준 위반 검사, 기존 컬럼명 일괄 진단을 하나의 흐름으로 제공합니다.

- **디자인 방향 (Corporate Minimalist Modernism):** 장식용 일러스트, 과한 그라데이션, 무거운 그림자를 배제하고 표(Table)·카드·모노스페이스 코드 칩 중심의 차분한 B2B 데이터 관리 SaaS UI를 지향합니다.
- **테마:** Light Mode 전용 (`#F6F8FB` 캔버스 + `#FFFFFF` 카드)
- **핵심 레이아웃:**
  - **Desktop (`>= 1280px`):** 좌측 고정 사이드바(`홈` / `단어사전` / `용어 만들기` / `진단`, 하단 `샘플 데이터로 초기화`) + 우측 본문 영역(최대 폭 `1600px`)
  - **Tablet (`768px ~ 1279px`):** 축소된 사이드바 또는 반응형 그리드, 표 가로 스크롤
  - **Mobile (`375px ~ 767px`, 기준 `390px`):** 사이드바 대신 **하단 고정 탭바 4개**, 카드는 세로 스택, 표는 **가로 스크롤(`overflow-x-auto`)** 유지

---

## 2. Color

`AGENTS.md` 및 `StdDict Design System` 가이드라인에 따라 아래 토큰만 사용합니다(임의의 hex 값 사용 금지).

### Core Palette

| 역할 | 토큰명 | Hex | 용도 |
| --- | --- | --- | --- |
| Primary | `primary` | `#2B59C3` | 주요 CTA 버튼, 활성 내비게이션, 포커스 링, 막대 차트 채우기 |
| Primary Hover | `primary-hover` | `#2248A3` | Primary 버튼 hover 상태 |
| Surface | `surface` | `#F6F8FB` | 앱 전체 배경 캔버스, 테이블 헤더, 모노스페이스 코드 칩 배경 |
| Card | `card` | `#FFFFFF` | 카드, 테이블 컨테이너, 입력창, 모달 표면 |
| Ink | `ink` | `#111827` | 본문 텍스트, 제목, 수치, 테이블 셀 텍스트 |
| Muted | `muted` | `#6B7280` | 보조 설명, 테이블 헤더, 플레이스홀더, 비활성 안내 |
| Border | `border` | `#E3E8EF` | 1px 카드·테이블·입력창 테두리, 구분선, 프로그레스 트랙 |

### Semantic Status Colors (칩·배지·위반 아이콘에만 사용)

| 상태 | 토큰명 | 텍스트/아이콘 Hex | 배경 (10% tint) | 테두리 (20% tint) | 용도 |
| --- | --- | --- | --- | --- | --- |
| 통과 (Pass) | `status-pass` | `#1F9D55` | `rgba(31, 157, 85, 0.1)` | `rgba(31, 157, 85, 0.2)` | 표준 준수, 통과 배지, 분류어/정상 칩 |
| 경고 (Warning) | `status-warning` | `#E08A00` | `rgba(224, 138, 0, 0.1)` | `rgba(224, 138, 0, 0.2)` | V3(분류어 미종결), V4(30자 초과) 경고 배지 |
| 오류 (Error) | `status-error` | `#D93A3A` | `rgba(217, 58, 58, 0.1)` | `rgba(217, 58, 58, 0.2)` | V1(미등록), V2(금칙어), V5(중복) 오류 배지·아이콘 |

---

## 3. Spacing

4px 기반 스케일(`4 · 8 · 12 · 16 · 24 · 32px`)만 사용합니다. 단, **칩 내부 세로 패딩 `2px`은 간격 스케일의 유일한 예외**입니다.

| 토큰 | 값 | rem | 주요 사용처 |
| --- | --- | --- | --- |
| `space-xs` | `4px` | `0.25rem` | 인라인 아이콘·배지 내부 간격 |
| `space-sm` | `8px` | `0.5rem` | 칩 간격, 소형 버튼 패딩, 라벨-입력창 간격 |
| `space-md` | `12px` | `0.75rem` | 테이블 셀 거터, 카드 내부 요소 간격 |
| `space-lg` | `16px` | `1rem` | 카드 기본 패딩, 폼 필드 간격, 모바일 여백 |
| `space-xl` | `24px` | `1.5rem` | 섹션 간 간격, 데스크톱 카드 그리드 gap, 모달 패딩 |
| `space-2xl` | `32px` | `2rem` | 데스크톱 페이지 외곽 여백 |

### Border Radius

| 대상 | 값 | 비고 |
| --- | --- | --- |
| 카드·테이블 컨테이너·모달 | `12px` | `rounded-xl` (`0.75rem`) |
| 버튼·입력창·텍스트 영역 | `8px` | `rounded-lg` (`0.5rem`) |
| 모노스페이스 코드 태그 | `4px` | `rounded` (`0.25rem`, 테이블 내 약어/타입 태그) |
| 상태 칩·배지·금칙어 칩·프로그레스 바 | `999px` | `rounded-full` (완전한 pill) |

---

## 4. Typography

한글·일반 UI는 **Pretendard**(영문 폴백 `Inter, -apple-system, sans-serif`), 영문 약어(`CUST_NO`, `DLVR_?_CN` 등)와 데이터 타입(`VARCHAR(20)`)은 **JetBrains Mono**를 사용합니다.

| 역할 | 폰트 | 크기 | 굵기 | 줄높이 | 비고 |
| --- | --- | --- | --- | --- | --- |
| `headline-lg` | Pretendard, Inter | `32px` (모바일 `24px`) | `700` | `40px` (`32px`) | KPI 대형 수치 (`tabular-nums`) |
| `headline-md` | Pretendard, Inter | `20px` | `600` | `28px` | 페이지 제목 (`대시보드`, `단어사전`, `용어 만들기`, `진단`) |
| `headline-sm` | Pretendard, Inter | `16px` | `600` | `24px` | 카드 제목, 모달 제목 |
| `body-lg` | Pretendard, Inter | `16px` | `400` | `24px` | 큰 용어 입력창 텍스트 |
| `body-md` | Pretendard, Inter | `14px` | `400` | `20px` | 기본 본문, 테이블 셀, 입력 필드 |
| `body-sm` | Pretendard, Inter | `12px` | `400` | `16px` | 보조 설명, 테이블 헤더, 서브텍스트 |
| `label-ui` | Pretendard, Inter | `13px` | `500` | `16px` | 버튼 라벨, 탭/사이드바 메뉴 |
| `label-code-md` | JetBrains Mono | `13px` | `500` | `18px` | 결과 미리보기 약어, 테이블 영문약어 |
| `label-code-sm` | JetBrains Mono | `11px` | `500` | `14px` | 인라인 코드 배지, 데이터 타입 태그 |

- 수치 정렬을 위해 KPI 카드·건수·퍼센트에는 `font-variant-numeric: tabular-nums`를 적용합니다.

---

## 5. Components

- **Buttons (라벨 6자 이내 권장)**
  - Primary: 배경 `#2B59C3`, 글자 `#FFFFFF`, 높이 `36px`, radius `8px`, hover `#2248A3`
  - Secondary / Outline: 배경 `#FFFFFF`, 테두리 `1px solid #E3E8EF`, 글자 `#111827`, hover `#F6F8FB`
  - Ghost / Text: 배경 투명, 글자 `#6B7280` (예: `샘플 데이터로 초기화`)
  - Disabled: 비활성 배경/커서(`cursor-not-allowed`), 예: 오류 해결 전 `표준용어로 등록` 버튼
- **Inputs & Textarea**
  - 배경 `#FFFFFF`, 테두리 `1px solid #E3E8EF`, radius `8px`, 포커스 시 테두리 `#2B59C3` + `0 0 0 2px rgba(43, 89, 195, 0.15)`
- **Tables & Data Grids**
  - 헤더: 높이 `36px`, 배경 `#F6F8FB`, 글자 `#6B7280`, 하단 `1px solid #E3E8EF`
  - 행: 높이 `40px`, hover `#F6F8FB`, 하단 `1px solid #E3E8EF`, 긴 텍스트 말줄임(`truncate`)
  - 모바일(`375px` 이상): 카드 목록으로 변환하지 않고 `overflow-x-auto` 가로 스크롤 유지
- **Chips & Badges**
  - radius `999px`, 패딩 `2px 8px`
  - 상태 배지(`통과`/`경고`/`오류`), 금칙어 회색 칩(`#F6F8FB` 또는 `#F3F4F6`), 단어 분해 칩
- **KPI Cards & Progress / Bar Charts**
  - 카드: `#FFFFFF`, `1px solid #E3E8EF`, radius `12px`, 패딩 `16px~24px`
  - 프로그레스 바 / 위반 유형 가로 막대: 높이 `6px~12px`, 트랙 `#E3E8EF`, 채우기 `#2B59C3` (축 없이 값 라벨만 표시)
- **Modals**
  - 배경 스크림 `rgba(17, 24, 39, 0.4)` + `backdrop-filter: blur(2px)`, 본체 `#FFFFFF`, radius `12px`

---

## 6. Screens

Stitch 프로젝트: `StdDict` (`projects/11148813055172124863`)

| # | 화면 이름 | Stitch 화면 ID | 디바이스 | 핵심 구성 |
| --- | --- | --- | --- | --- |
| **S1** | 홈 대시보드 | `cd112b64f1bd412ab1c6efacd20bffb2` | DESKTOP | KPI 카드 3개(61개(분류어 16개)/25개/50%, 8개 중 4개 통과), V1~V4 가로 막대(1/3/1/0), 최근 등록 용어 5행, `진단하러 가기` |
| **S2** | 단어사전 | `6e1a8232c27048db9a52bd41ce2e82ae` | DESKTOP | 검색창, `분류어만 보기` 토글, 단어 표, `?add=요청` 신규 등록 모달 열린 상태 |
| **S3** | 용어 만들기 | `ab638a25b1a14459a17b3ba8c0d5be62` | DESKTOP | `손님이름` 입력·분해 칩·`CUST_NM`/`VARCHAR(100)` 미리보기·V2 오류 2건·비활성 등록 버튼, 하단 부록 A-3 표준용어 8행 |
| **S4** | 진단 (데스크톱) | `a84e8532c8a749eb97340427145f8e2f` | DESKTOP | 좌측 40% 8줄 입력창 + 우측 60% 표준화율(50%, 8개 중 4개 통과) + 하단 부록 A-4 결과 표 8행(`사전에 추가` 포함) |
| **S4-M** | S4. 진단 (모바일) | `1940529c18a0424989afb0d2455a1cc2` | MOBILE (390px) | 상단 바, 세로 스택(표준화율 카드 위 → 입력 카드 → 가로 스크롤 8행 결과 표), 하단 고정 탭바 4개 |

**Prototype Flow:** `S1` → `S4` (50%) → `S2` (`?add=요청` 등록 모달) → `S4` (재진단 62.5%) → `S3` → `S1`

**반응형 규칙:** `768px` 미만에서는 사이드바 대신 하단 탭바 4개(`홈` / `단어사전` / `용어 만들기` / `진단`), 카드는 세로로 쌓고 표는 가로 스크롤(`overflow-x-auto`)을 유지합니다(`S4-M` 화면 `1940529c18a0424989afb0d2455a1cc2` 기준). 또한 `768px` 미만에서는 버튼·탭바 항목·표의 행 액션 버튼의 터치 영역을 최소 `44px`로 합니다.

---

## 7. Do & Don't

### Do
- 영문 약어(`CUST_NO`, `DLVR_?_CN`)와 데이터 타입(`VARCHAR(20)`)은 반드시 **JetBrains Mono**로 렌더링한다.
- 상태 컬러(`#1F9D55`, `#E08A00`, `#D93A3A`)는 **칩·배지·위반 아이콘**에만 사용한다.
- 대시보드 위반 유형 막대는 축 없이 **단색 Primary(`#2B59C3`) 가로 막대 + 값 라벨(V1~V4)**만 표시한다.
- 모바일(`375px` 이상)에서도 표는 카드 목록으로 변환하지 않고 **가로 스크롤(`overflow-x-auto`)**을 유지한다.
- 한글 버튼 라벨은 짧게(6자 이내) 유지하고 긴 텍스트는 말줄임(`truncate`) 처리한다.

### Don't
- 장식용 일러스트, 그라데이션 배경, 과한 드롭 섀도우를 넣지 않는다.
- 상태 컬러(초록/주황/빨강)를 일반 카드 테두리나 장식 요소에 쓰지 않는다.
- `DESIGN.md`에 없는 임의의 hex 색상, 차트 라이브러리, 외부 UI 컴포넌트 라이브러리를 추가하지 않는다.
- 입력값이나 오류 메시지를 `dangerouslySetInnerHTML`로 렌더링하지 않는다(항상 일반 텍스트로 출력).
