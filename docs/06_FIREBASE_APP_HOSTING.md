# Firebase App Hosting 배포

## 선택 이유
이 프로젝트는 Next.js Route Handler, Firebase Admin, OpenAI, Polar webhook을 사용하므로 정적 Firebase Hosting만으로 배포하지 않습니다. Next.js를 기본 지원하는 Firebase App Hosting을 사용합니다.

## 준비
1. Firebase 프로젝트 생성 및 Blaze 요금제
2. Authentication > Google 공급자 활성화
3. Firestore와 Storage 생성
4. GitHub 저장소에 프로젝트 업로드
5. Firebase Console > App Hosting > Create backend
6. 저장소와 `main` 브랜치 연결
7. 한국 사용자와 가까운 리전 선택

## 환경변수
App Hosting Backend > Settings > Environment에 `.env.example`의 값을 등록합니다.

비밀값:
- `OPENAI_API_KEY`
- `POLAR_ACCESS_TOKEN`
- `POLAR_WEBHOOK_SECRET`

비밀값은 Firebase App Hosting secret 또는 Google Cloud Secret Manager를 사용합니다.

## Rules와 Index 배포
```bash
npm install -g firebase-tools
firebase login
firebase use YOUR_PROJECT_ID
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## Admin SDK
App Hosting에서는 Application Default Credentials를 사용하도록 코드가 구성되어 있습니다. 로컬 개발에서는 서비스 계정 환경변수를 사용할 수 있습니다.
