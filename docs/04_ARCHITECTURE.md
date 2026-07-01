# 시스템 구조

```text
Next.js 16 App Router / Firebase App Hosting
  ├─ Firebase Authentication: Google 로그인
  ├─ Firestore: 태스크, 진단, 권한, 대화, 결제 캐시
  ├─ Firebase Storage: 향후 증거 이미지
  ├─ OpenAI Responses API: 설명·시나리오·실시간 텍스트 답변
  └─ Polar: Checkout, 영수증, 환불, order.paid webhook
```

## 서버 API
- `GET/POST /api/tasks`
- `GET/PATCH /api/tasks/[taskId]`
- `POST /api/tasks/[taskId]/diagnosis`
- `POST /api/tasks/[taskId]/scenario`
- `POST /api/tasks/[taskId]/chat`
- `POST /api/polar/checkout`
- `POST /api/polar/webhook`
- `POST /api/polar/portal`

## 핵심 컬렉션
- `returnTasks/{taskId}`
- `returnTasks/{taskId}/entitlements/{optionCode}`
- `returnTasks/{taskId}/chatTurns/{turnId}`
- `returnTasks/{taskId}/timeline/{eventId}`
- `polarOrders/{orderId}`
