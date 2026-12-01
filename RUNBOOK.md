# RUNBOOK — Antigravity에게 무엇을, 어떤 순서로 말할까

**원칙:** 한 번에 "다 만들어"라고 하지 않는다. 단계마다 프롬프트 하나 → 결과 확인 → **내가 승인**하고 다음으로 넘어간다.
평가는 결과물보다 이 과정 기록(승인 지점, 역할 분리, Branch·Commit·PR)에 점수를 준다. ✋ 표시가 사람이 승인하는 지점이다. 발표 때 그대로 보여주면 된다.

진행 상황 체크: `[ ]`를 `[x]`로 바꿔 가며 쓰세요.

---

## Step 0. 준비 (사람이 직접, 15분)

- [ ] **폴더 구성** — 이 키트를 `~/agy2-projects/stddict/`에 그대로 푼다.
  ```
  stddict/
  ├─ README.md            요구사항 (Project Brief)
  ├─ AGENTS.md            에이전트 규칙
  ├─ RUNBOOK.md           이 파일
  ├─ docs/stitch_prompts.md
  ├─ agent_roles/         역할 파일 4개 (Step 4-2에서 각 워크트리로 복사)
  └─ .github/workflows/ci.yml
  ```
- [ ] **GitHub** — 빈 저장소 `stddict`를 만든다(README 체크 해제).
- [ ] **첫 커밋** — 터미널에서:
  ```bash
  cd ~/agy2-projects/stddict
  git init -b main
  printf "node_modules/\n.next/\n.env*\n.vercel\n" > .gitignore
  git add README.md AGENTS.md RUNBOOK.md docs agent_roles .gitignore
  git commit -m "docs: add project brief, agent rules, runbook"
  git remote add origin https://github.com/<본인계정>/stddict.git
  git push -u origin main
  ```
  > `ci.yml`은 아직 커밋하지 않는다. package.json이 없어서 CI가 무조건 실패하기 때문이다. Step 4-1의 첫 PR에 함께 넣는다.
- [ ] **Antigravity** — 프로젝트 `stddict` 생성(폴더 연결). Settings에서 **Permission Preset = Default**, **Plan Review = Always Ask**로 둔다.
- [ ] **Stitch MCP 연결** — 부록 docx의 참고 1 절차대로 한다. 채팅에 "내 Stitch 프로젝트 목록을 보여줘"를 입력해 동작을 확인한다.

---

## Step 1. 요구사항 분석 (Stage 01) — 코드 금지

```
@README.md @AGENTS.md 를 읽어 줘. 아직 코드는 작성하지 마.
1) 이 앱의 핵심 모듈 3개와 각 모듈의 화면을 요약하고,
2) README 5-1의 데이터 타입과 V1~V5 검증 규칙을 네 말로 다시 설명하고,
3) 부록 A-4의 진단 예시 8줄이 각각 왜 그 결과가 나오는지 한 줄씩 적어 줘.
4) 요구사항에서 모호하거나 서로 충돌하는 부분이 있으면 질문으로 정리해 줘.
```
- [ ] ✋ 3번 설명이 README와 맞는지 확인한다(이해했는지 보는 시험). 4번 질문에 답해 주고, 바뀐 내용이 있으면 README를 고친다.

## Step 2. UI 프로토타입 (Stage 02)

```
@docs/stitch_prompts.md 의 "방법 A" 지시를 그대로 수행해 줘.
[스타일 고정 블록]은 같은 파일의 "스타일 고정 블록" 섹션 내용을 사용해.
```
- [ ] ✋ 화면마다 확인하고 승인한다(파일에 그렇게 지시되어 있다).
- [ ] Stitch에서 Prototype을 연결하고 Play로 확인한 뒤 캡처해 둔다(제출물 02).
- [ ] Stitch에서 **DESIGN.md를 내보내서** 루트에 둔다. 그다음 `git add DESIGN.md && git commit -m "docs: add DESIGN.md from Stitch" && git push`

## Step 3. 작업 계획 (Stage 03) — 승인 지점 ①

```
/plan @README.md @DESIGN.md @AGENTS.md 기준으로 구현 계획을 세워 줘. 아직 코드는 쓰지 마.
README 5-2의 Phase 1~3 순서를 따르고, Phase마다 담당 에이전트·소유 파일·브랜치·완료 조건을 표로 정리해.
특히 Agent C가 Agent B의 validator를 기다리지 않고 병렬로 일할 수 있는 이유를 설명해 줘.
```
- [ ] ✋ 계획을 읽고 승인한다. 이 계획을 `docs/agent-plan.md`로 저장하라고 시킨 뒤 커밋한다(제출물 04 Agent_Plan).

## Step 4-1. Foundation (Phase 1, Agent A) — 첫 PR

```
docs/agent-plan.md 의 Phase 1을 수행해 줘. 브랜치는 feature/a-foundation.
- Next.js(App Router)+TypeScript+Tailwind 프로젝트를 만든다. AGENTS.md 1장의 create-next-app 주의사항을 지켜.
- lib/types.ts: README 5-1과 똑같이
- lib/store.ts: useWords, useTerms, resetToSeed, 그리고 진단 결과 저장/조회용 useLastDiagnosis
- lib/seed.ts: README 부록 A와 정확히 일치
- lib/validator.ts: analyzeTerm 시그니처만 맞춘 stub (항상 passed: true)
- app/layout.tsx + components/nav: DESIGN.md 기준 사이드바(데스크톱) / 하단 탭바(모바일), 빈 페이지 4개 라우팅
- .github/workflows/ci.yml 도 이 브랜치에 커밋
AGENTS.md 6장 완료 기준을 확인하고 보고해. push까지만 하고 PR은 내가 만든다.
```
- [ ] GitHub에서 PR 생성 → CI(Actions) 초록불 확인 → ✋ **Diff를 직접 읽고** Merge한다(제출물 06 PR_URL 확보).

## Step 4-2. 병렬 개발 (Phase 2, A·B·C)

**(1) 워크트리 만들기** — 터미널에서:
```bash
cd ~/agy2-projects/stddict && git pull
git worktree add -b feature/a-words     ../stddict-a
git worktree add -b feature/b-terms     ../stddict-b
git worktree add -b feature/c-diagnosis ../stddict-c
git worktree add -b feature/qa          ../stddict-qa
cp agent_roles/a-words.md     ../stddict-a/agent_role.md
cp agent_roles/b-terms.md     ../stddict-b/agent_role.md
cp agent_roles/c-diagnosis.md ../stddict-c/agent_role.md
cp agent_roles/qa.md          ../stddict-qa/agent_role.md
git worktree list   # 5개가 보이면 성공
```
Antigravity Workspace에 폴더 4개를 추가한다(대화창은 1개만 유지).

**(2-A) /swarm이 되는 경우 (Google AI Pro·Ultra)**
```
/swarm StdDict 프로젝트의 Phase 2 멀티 에이전트 작업을 시작해.
각 폴더의 agent_role.md와 루트의 AGENTS.md를 참조해서 백그라운드 에이전트를 자동 통제해 줘.
1. ../stddict-a(Agent A), ../stddict-b(Agent B), ../stddict-c(Agent C)를 동시에 병렬로 실행해.
   세 에이전트는 자기 폴더의 소유 파일만 수정하고, 각자 브랜치에 커밋·push까지만 해.
2. 세 에이전트의 완료 보고가 모두 오면 ../stddict-qa의 QA Agent를 호출해서 통합 검증 리포트를 만들어.
3. Merge는 하지 말고, 전체 결과를 나에게 보고해.
```

**(2-B) /swarm이 안 되는 경우 (수동)** — 같은 대화창에서 한 줄씩 보낸다.
```
../stddict-a 폴더의 agent_role.md를 읽고 그 역할대로 작업해 줘. 그 폴더 밖은 수정하지 마.
```
→ b, c도 같은 방식으로 보낸다(완료 보고를 받은 뒤 다음으로).

- [ ] 각 에이전트의 완료 보고를 확인한다. 소유 파일 밖을 건드렸다면 되돌리라고 지시한다(**발표 소재: "Agent가 잘못한 작업"**).

## Step 5. QA & 수정 루프 (Stage 05)

- [ ] QA 리포트(`docs/qa-report.md`)를 읽는다. Critical·Major는 담당 폴더의 에이전트에게 넘긴다:
  ```
  ../stddict-b 의 Agent B에게: docs/qa-report.md의 Major #2를 수정하고 다시 보고해.
  ```
- [ ] QA가 Critical 0, Major 0을 보고할 때까지 반복한다.

## Step 6. PR · 리뷰 · 배포 (13주차 Step 06~12) — 승인 지점 ②③

- [ ] PR 순서: **b-terms → a-words → c-diagnosis** (C는 B의 실제 validator가 merge된 뒤 `git merge main`으로 받아와 5·6번을 다시 확인).
- [ ] GitHub MCP 연결(Read → Review 권한만). 그다음:
  ```
  GitHub MCP로 stddict 저장소의 열린 PR과 Actions 상태를 조회하고,
  PR #N의 Diff를 AGENTS.md 규칙(소유권·금지사항·디자인 토큰) 기준으로 리뷰 의견만 달아 줘. Merge는 하지 마.
  ```
- [ ] Vercel에 저장소를 연결한다 → PR마다 Preview URL이 생기고, 거기서 README 5-3을 직접 확인한다 → ✋ Merge한다.
- [ ] main이 Production에 배포되면 운영 URL에서 데모 흐름(50% → 62.5%)을 한 번 더 확인한다. ✋ 최종 승인.

---

## 제출물 8종 체크

| # | 제출물 | 어디서 나오나 |
| ----- | ----- | ----- |
| 01 | Project_Brief (README.md) | 이미 있음 |
| 02 | Stitch 스크린샷/링크 | Step 2 |
| 03 | DESIGN.md | Step 2 |
| 04 | Agent_Plan | Step 3 → `docs/agent-plan.md` |
| 05 | GitHub_URL | Step 0 |
| 06 | PR_URL | Step 4-1, Step 6 |
| 07 | Vercel_URL | Step 6 |
| 08 | Architecture_Diagram | 마지막에 따로 작성 (Agent · MCP · 배포 흐름) |

## 발표용 기록 습관

막힌 순간, Agent가 잘못한 것, 내가 거절하거나 수정한 것을 `docs/devlog.md`에 한 줄씩 적어 둔다. 교수자 질문 6개 중 4개("Agent가 잘못한 작업은?", "사람이 승인한 시점은?", "어떤 기록으로 증명하나?", "Preview에서 무엇을 고쳤나?")가 여기서 답이 나온다.
