# 테스트와 출시 기준

## 필수 테스트
- 로그인하지 않은 API 호출은 401
- 다른 사용자의 taskId 접근은 403
- 설문 입력 검증
- 점수 엔진 경계값
- AI JSON 출력 검증 실패 처리
- 결제 성공 전 권한 미부여
- 동일 Polar 주문 중복 웹훅 멱등성
- 환불 후 권한 비활성화
- 실시간 답변 횟수 정확한 차감
- 모바일 360px UI

## MCP 출시 기준
- `npm run typecheck` 통과
- `npm run build` 통과
- Polar Sandbox 3개 상품 결제 성공
- App Hosting staging 배포
- Firestore rules emulator 테스트
- 개인정보처리방침·이용약관 게시
- 최소 10개 실제 반품 시나리오 수동 품질검수
