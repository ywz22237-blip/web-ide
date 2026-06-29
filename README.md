# Web IDE (브라우저 기반 코드 에디터)

Monaco Editor 기반의 웹 IDE. 회원가입·로그인, 파일 트리 기반 코드 편집기, 실시간 채팅을 갖춘 풀스택 애플리케이션이다.

## 구현 기능

**필수**
- Web IDE 기본 틀 및 UI (헤더 · 파일 탐색기 · 에디터 · 채팅 3분할 레이아웃)
- 반응형 디자인 (데스크톱 3분할 → 좁은 화면에서 사이드바·채팅 오버레이 토글)

**선택 (전부 구현 → 추가 점수)**
- 회원가입 · 로그인 · 비밀번호 재설정 (bcrypt 해싱 + JWT 인증)
- 코드 편집기 : 파일·폴더 생성/삭제, 코드 편집·저장(Ctrl+S), 다중 탭, 문법 하이라이트
- 채팅 : 다중 사용자 실시간 채팅(Socket.io) + 메시지 검색

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프론트엔드 | React 18 · Vite · React Router · Monaco Editor · Socket.io-client · Axios |
| 백엔드 | Node.js · Express · Socket.io · Mongoose · JWT · bcryptjs |
| 데이터베이스 | MongoDB Atlas |

## 폴더 구조

```
web-ide-app/
├── backend/
│   ├── models/        User.js · File.js · Message.js
│   ├── routes/        auth.js · files.js · messages.js
│   ├── middleware/    auth.js (JWT 검증)
│   ├── socket/        chat.js (실시간 채팅)
│   └── server.js      Express + Socket.io 진입점
└── frontend/
    └── src/
        ├── api/           client.js(JWT 자동첨부) · authApi · fileApi
        ├── context/       AuthContext.jsx (로그인 상태 전역관리)
        ├── components/     FileTree · CodeEditor(Monaco) · ChatPanel · ProtectedRoute
        └── pages/          Login · Register · ResetPassword · IDE(메인)
```

---

## 사전 준비

1. **Node.js** 설치 (https://nodejs.org)
2. **MongoDB Atlas** 연결 문자열 (To-Do 프로젝트에서 만든 것 재사용 가능 — DB 이름만 `webide`로)

---

## 실행 방법

### ① 백엔드 (터미널 1)
```bash
cd backend
npm install
cp .env.example .env        # Windows는 copy
```
`.env` 파일을 열어 채운다:
```
MONGODB_URI=mongodb+srv://아이디:비번@클러스터.mongodb.net/webide?retryWrites=true&w=majority
JWT_SECRET=아무_긴_랜덤_문자열
CLIENT_URL=http://localhost:5173
PORT=4000
```
```bash
npm run dev
```
`✅ MongoDB 연결 성공` + `🚀 서버 실행 중` 이 뜨면 정상.

> ⚠️ To-Do 때처럼 `querySrv ECONNREFUSED` 가 나면, mongodb+srv 대신 샤드 직접 연결(mongodb://) 문자열로 바꾸면 된다.

### ② 프론트엔드 (터미널 2)
```bash
cd frontend
npm install
cp .env.example .env        # Windows는 copy
npm run dev
```
브라우저에서 http://localhost:5173 접속.

> 백엔드·프론트엔드를 **각각 다른 터미널에서 동시에** 실행해야 한다.

---

## 사용 흐름

1. 회원가입 → 자동 로그인 → IDE 화면 진입
2. 왼쪽 탐색기에서 `＋파일` / `＋폴더`로 프로젝트 구성
3. 파일 클릭 → 탭으로 열림 → 코드 편집 → `Ctrl+S` 또는 `저장` 버튼
4. 오른쪽 채팅 패널에서 다른 접속자와 실시간 대화 · 상단 검색창으로 메시지 검색

## API 요약

| 분류 | 메서드 · 경로 | 설명 |
|------|--------------|------|
| 인증 | POST /api/auth/register | 회원가입 |
| | POST /api/auth/login | 로그인 (JWT 발급) |
| | POST /api/auth/reset-password | 비밀번호 재설정 |
| 파일 | GET/POST /api/files | 트리 조회 / 생성 |
| | PUT/DELETE /api/files/:id | 내용 저장 / 삭제 |
| 채팅 | GET /api/messages | 최근 메시지 |
| | GET /api/messages/search?q= | 메시지 검색 |
| | (Socket.io) message | 실시간 송수신 |

---

## 참고 / 한계

- **Monaco Editor**는 기본적으로 CDN에서 로드되므로 첫 실행 시 인터넷 연결이 필요하다.
- **비밀번호 재설정**은 과제 수준으로 간소화(사용자명+이메일 확인 후 변경)했다. 실제 서비스는 이메일 인증 토큰 방식을 써야 한다.

## 다음 단계 (과제 Step 4~6)

- **Step 4** : 기능 단위로 작게 Git commit / push
- **Step 5** : AWS 배포 (백엔드 EC2 또는 Render, 프론트 S3+CloudFront 또는 Vercel, DB는 Atlas 그대로)
- **Step 6** : 배포 링크 + 시연 영상 준비 후 압축 제출
