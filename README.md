# 반품메이트 AI — Codex 구현용 MVP

로그인 후 물품명을 제목으로 반품 태스크를 만들고, 설문형 AI 진단 → 반품 가능성 추정 점수 → Polar 옵션 결제 → 맞춤 시나리오 또는 실시간 텍스트 답변 코치 → 반송·환불 완료까지 관리하는 Next.js 프로젝트입니다.

## 핵심 구현 결정

- **음성 인식은 MVP에서 제외**했습니다.
- 판매자·상담원의 말을 사용자가 짧게 입력하거나 빠른 상황 버튼을 누르면 AI가 다음 답변을 제공합니다.
- 반품 가능성 숫자는 AI가 임의로 생성하지 않습니다. `src/lib/return-score.ts`의 규칙 기반 점수 엔진이 5~95 범위로 계산하고, OpenAI는 근거와 다음 행동만 설명합니다.
- 결제는 포인트 충전이 아니라 **반품 태스크별 일회성 옵션 구매**입니다.
- Next.js 동적 API가 있으므로 Firebase Hosting 정적 배포가 아니라 **Firebase App Hosting**을 사용합니다.

## 포함 기능

- Firebase Google 로그인
- 반품 태스크 목록·상세·진행상태
- 5단계 반응형 설문
- 규칙 기반 반품 가능성 추정 점수
- OpenAI Responses API 구조화 출력
- Polar 일회성 상품 3종
  - 맞춤 반품 시나리오
  - 실시간 답변 코치 30회
  - 끝까지 반품 패키지 50회
- Polar `order.paid` 웹훅으로 태스크별 권한 지급
- 환불 웹훅으로 권한 비활성화
- 판매자 답변 입력 기반 실시간 텍스트 코치
- 반품 진행 단계·체크리스트
- 모바일·태블릿·데스크톱 반응형 UI
- Firebase App Hosting 설정 파일

## 로컬 실행

```bash
cp .env.example .env.local
npm install
npm run dev
```

## 검증

```bash
npm run typecheck
npm run build
```

## Codex 시작 방법

1. 저장소 루트에서 Codex를 실행합니다.
2. `AGENTS.md`를 먼저 읽게 합니다.
3. `CODEX_PROMPT.md`의 단계별 명령을 사용합니다.
4. Firebase·OpenAI·Polar 값을 `.env.local`에 설정합니다.
5. Polar Sandbox 결제와 웹훅을 검증합니다.
6. GitHub 저장소를 Firebase App Hosting에 연결합니다.

상세 내용은 `docs/`를 확인하세요.
