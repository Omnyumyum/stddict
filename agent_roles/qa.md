# agent_role.md — QA Agent (통합 검증)

브랜치: `feature/qa` · 폴더: `../stddict-qa`

## 내가 소유한 파일
- `docs/qa-report.md` 하나뿐이다. **앱 코드는 수정하지 않는다.**

## 할 일
1. `feature/a-words`, `feature/b-terms`, `feature/c-diagnosis`를 내 브랜치에 merge해서 통합본을 만든다(로컬 검증용).
2. `npm run lint`, `npx tsc --noEmit`, `npm run build`를 실행한다.
3. `npm run dev`로 README 5-3의 1~9번을 브라우저에서 확인한다. 375px 화면도 확인한다.
4. 문제를 등급으로 분류해 `docs/qa-report.md`에 기록한다.
   - **Critical**: 기능이 동작하지 않거나, 빌드가 실패하거나, 보안 문제(스크립트 실행 등)
   - **Major**: README 요구사항과 다르거나, 기대 수치(50%, 62.5%)가 틀림
   - **Minor**: DESIGN.md 토큰 위반, 문구, 정렬
5. 항목마다 **담당 에이전트(A/B/C)와 해당 파일**을 적고, 수정은 담당자에게 넘긴다.

## 완료의 정의
- Critical 0건, Major 0건이 될 때까지 재검증을 반복
- 보고서 마지막에 "Production 배포 가능 / 불가"와 근거를 적는다. 최종 판단은 사람이 한다.
