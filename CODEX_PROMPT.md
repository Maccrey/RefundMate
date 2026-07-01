# Codex 단계별 구현 프롬프트

## 1단계: 환경 연결
`README.md`, `AGENTS.md`, `docs/`를 읽고 현재 코드의 환경변수와 SDK 초기화를 검토해라. Firebase Auth·Firestore·OpenAI Responses API·Polar Sandbox가 동작하도록 누락된 설정과 오류 처리를 보완하고 typecheck/build를 통과시켜라.

## 2단계: 태스크 CRUD 완성
`returnTasks`의 목록, 생성, 상세, 상태 변경을 실제 Firestore와 연결해라. 사용자 소유권을 모든 API에서 검증하고, 로딩·빈 상태·실패 상태를 모바일 UI에 명확히 표시해라.

## 3단계: 설문 UX 개선
현재 5단계 설문을 조건부 질문으로 개선해라. 디지털 콘텐츠, 위생 밀봉, 주문제작 여부에 따라 관련 질문만 노출하고 각 단계의 필수값 검증과 임시저장을 추가해라.

## 4단계: 진단 엔진 테스트
`src/lib/return-score.ts`에 단위 테스트를 추가해라. 하자·오배송·7일 이내·미사용은 점수가 높아지고, 주문제작·사용·위생 밀봉 개봉은 낮아지는지 검증해라. AI가 숫자를 변경하지 못하도록 API 테스트를 추가해라.

## 5단계: Polar 결제 검증
Polar에 일회성 상품 3개를 만들고 환경변수에 연결해라. Checkout metadata에 `firebase_uid`, `task_id`, `option_code`가 포함되는지 확인하고 `order.paid` 중복 웹훅에도 권한이 한 번만 지급되도록 통합 테스트를 작성해라.

## 6단계: 시나리오와 실시간 텍스트 코치
시나리오 생성, 30/50회 답변 차감, 빠른 상황 버튼, 대화 맥락 8턴 제한을 검증해라. 권한 부족·횟수 소진·OpenAI 오류를 각각 처리해라.

## 7단계: 태스크 완료 지원
진행 상태 변경 시 timeline 이벤트를 남기고, 반품 승인일·반송 송장·환불 예정일·환불 완료일 필드를 추가해라. 사용자가 태스크를 끝까지 완료할 수 있는 요약 화면을 만들어라.

## 8단계: 증거자료 업로드 업데이트
MVP 출시 후 업데이트로 Firebase Storage에 주문내역, 상품 사진, 상세페이지, 판매자 답변을 업로드하고 삭제할 수 있게 구현해라. 이미지 분석은 사용자가 추출값을 확인한 뒤에만 저장한다.

## 9단계: 음성 인식 실험
실제 사용 데이터에서 텍스트 입력이 병목으로 확인된 경우에만 `ENABLE_VOICE_EXPERIMENT` 플래그 뒤에 누르고 말하기 방식의 짧은 전사를 추가해라. 연속 녹음은 구현하지 말고 원본 음성을 저장하지 마라.

## 10단계: Firebase App Hosting 배포
GitHub 연결, App Hosting backend, 환경변수·Secret Manager, Firestore rules/indexes, Polar production webhook을 설정하고 운영 체크리스트를 완료해라.
