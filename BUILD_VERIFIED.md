# Build verification

검증일: 2026-07-01

실행 결과:

```bash
npm run typecheck
# 성공

npm run build
# 성공: Next.js production build 완료
```

참고:
- 최초 npm 설치는 로컬 Node/npm 조합에서 `Exit handler never called!` 오류로 실패했다.
- `pnpm install`로 `node_modules`를 복구한 뒤 요구된 npm 스크립트(`npm run typecheck`, `npm run build`)를 실행했다.
- `npm run build` 중 Next.js가 lockfile SWC 항목 자동 패치를 시도했으나, 샌드박스 네트워크 제한으로 `registry.npmjs.org` 조회 경고가 출력됐다. 빌드 종료 코드는 0이며 라우트 생성은 완료됐다.
- 상위 디렉터리 lockfile로 인한 Turbopack 루트 추론 경고는 `next.config.ts`의 `turbopack.root` 설정으로 해소했다.

생성 확인 경로:
- `/`
- `/dashboard`
- `/tasks/new`
- `/tasks/[taskId]`
- `/payment/success`
- `/api/tasks`
- `/api/tasks/[taskId]`
- `/api/tasks/[taskId]/diagnosis`
- `/api/tasks/[taskId]/scenario`
- `/api/tasks/[taskId]/chat`
- `/api/polar/checkout`
- `/api/polar/webhook`
- `/api/polar/portal`

실제 Firebase, OpenAI, Polar 호출은 비밀키와 Sandbox 프로젝트가 필요하므로 빌드 검증 범위에 포함하지 않았습니다.
