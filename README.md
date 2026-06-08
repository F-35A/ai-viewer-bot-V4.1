# AI 시청자봇 v4 — Vercel 배포 가이드

## 배포 방법 (5분)

### 1. GitHub에 올리기
1. https://github.com → New repository → `ai-viewer-bot` (Private)
2. 이 폴더 안 파일들 전부 업로드 (또는 git push)

### 2. Vercel 연결
1. https://vercel.com → Sign up (GitHub으로)
2. **Add New Project** → GitHub repo 선택
3. **Deploy** 클릭 → 끝

배포 완료되면 `https://ai-viewer-bot-xxx.vercel.app` URL 생성됨.

### 3. Google Cloud Console 설정
1. https://console.cloud.google.com → 새 프로젝트
2. **YouTube Data API v3** 활성화
3. **사용자 인증정보** → OAuth 2.0 클라이언트 ID → **웹 애플리케이션** 선택
4. 승인된 리디렉션 URI에 추가:
   `https://ai-viewer-bot-xxx.vercel.app/api/oauth-callback`
5. 클라이언트 ID, 시크릿 복사

### 4. 앱 사용
1. Vercel URL 접속
2. 설정 탭 → 클라이언트 ID/시크릿 입력 → Google 로그인
3. Groq API Key 입력 (https://console.groq.com 무료)
4. 저장 → 봇 실행 탭 → 화면 선택 → 시작

---
설정값은 브라우저 localStorage에 저장됩니다.
