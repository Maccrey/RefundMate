# Polar 설정

## 상품 생성
Polar Sandbox에서 일회성 상품 3개를 생성합니다.
1. 맞춤 반품 시나리오
2. 실시간 답변 코치
3. 끝까지 반품 패키지

상품 ID를 다음 환경변수에 넣습니다.
- `POLAR_PRODUCT_SCENARIO_ID`
- `POLAR_PRODUCT_LIVE_CHAT_ID`
- `POLAR_PRODUCT_COMPLETE_ID`

## 웹훅
Endpoint: `/api/polar/webhook`
필수 이벤트:
- `order.paid`
- `order.refunded`

`order.paid`만 권한 지급의 원천으로 사용합니다. 성공 페이지 이동만으로 권한을 부여하지 않습니다.

## Metadata
Checkout에 다음 값을 전달합니다.
- `firebase_uid`
- `task_id`
- `option_code`

## 환불
`order.refunded`가 도착하면 해당 태스크의 entitlement를 `active: false`로 변경합니다. 일부 사용 후 환불 정책은 출시 전 별도 약관으로 확정해야 합니다.
