# agent_role.md — Agent A (단어사전)

브랜치: `feature/a-words` · 폴더: `../stddict-a`

## 내가 소유한 파일
- `app/words/*`, `components/words/*`

## 건드리지 말 것
- `lib/*`, `app/layout.tsx`, `components/nav/*`는 Phase 1에서 완성된 공유 자원이다. 읽기만 한다.
- `app/terms/*`, `app/diagnosis/*`, `app/page.tsx` 등 다른 에이전트의 폴더

## 할 일 (README 2장 ①)
- 단어 표, 검색(단어명·약어), "분류어만 보기" 필터
- 등록·수정 모달: 단어명·약어 중복 검사, 약어는 대문자·숫자만, 금칙어 태그 입력(엔터로 추가), 분류어면 기본 타입 입력
- 삭제 시 이 단어를 쓰는 표준용어가 있으면 "N개 용어에서 사용 중" 경고
- URL `?add=<단어명>`으로 들어오면 단어명이 채워진 등록 모달 자동 열기

## 완료의 정의
- README 5-3의 1·2번 항목 통과, `/words?add=요청` 접속 시 모달이 열림
- AGENTS.md 6장의 완료 보고 형식으로 보고
