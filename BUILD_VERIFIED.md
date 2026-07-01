# Build verification

검증일: 2026-07-01

실행 결과:

```bash
npm run typecheck
# 성공

npm run build
# 성공
```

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
