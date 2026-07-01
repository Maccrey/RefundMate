# 프로젝트 구성

## 실행 코드
- Next.js App Router 페이지와 Route Handler
- Firebase Google 로그인
- Firestore 반품 태스크 저장
- 규칙 기반 반품 가능성 추정 점수
- OpenAI 구조화 진단·시나리오·텍스트 코치
- Polar 태스크별 일회성 옵션 결제
- 반응형 모바일 UI

## 핵심 파일
- `src/lib/return-score.ts`: 점수 계산
- `src/lib/task-schema.ts`: Zod 및 JSON Schema
- `src/lib/task-store.ts`: 태스크 소유권·권한·답변 횟수
- `src/components/QuestionnaireForm.tsx`: 5단계 설문
- `src/components/TaskDetailClient.tsx`: 진단·옵션·진행 관리
- `src/components/LiveCoachChat.tsx`: 실시간 텍스트 답변
- `src/app/api/polar/webhook/route.ts`: 결제 권한 지급·환불 회수
- `apphosting.yaml`: Firebase App Hosting 런타임

## 문서
- MVP 제품 정의
- 음성 인식 제외 검토
- 점수 모델
- 아키텍처
- Polar 설정
- Firebase App Hosting 배포
- OpenAI 연동
- 테스트·출시 기준
- 개인정보·법률 검토
