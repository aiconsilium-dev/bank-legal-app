# ⚖️ 뱅크법률집사 (Bank Legal Assistant)

AI 기반 은행 법률 서류 자동화 솔루션. 행원이 상황을 채팅으로 상담하면 AI가 필요한 법률 케이스와 서류를 안내하고 초안을 자동 생성합니다.

## 🚀 빠른 시작

### 1. 사전 요구사항

- Node.js 18+
- npm 9+
- OpenAI API 키 (선택 — 없으면 목 응답으로 동작)

### 2. 클론 및 설치

```bash
git clone <repo-url>
cd bank-legal-app

# 서버 의존성 설치
cd server && npm install

# 클라이언트 의존성 설치
cd ../client && npm install
```

### 3. 환경 변수 설정

```bash
# 서버 환경 변수
cd server
cp .env.example .env
# .env 파일을 편집하여 OpenAI API 키 입력
```

`.env` 파일 내용:
```env
PORT=3001
OPENAI_API_KEY=sk-your-openai-api-key-here   # 실제 키로 교체
JWT_SECRET=your-jwt-secret-here-change-in-production
NODE_ENV=development
DB_PATH=./data/bank-legal.db
```

> **참고:** OpenAI API 키가 없어도 데모 모드로 실행됩니다. 데모 모드에서는 미리 정의된 응답을 반환합니다.

### 4. 실행

**터미널 1 — 백엔드 서버:**
```bash
cd server
npm run dev
# → http://localhost:3001
```

**터미널 2 — 프론트엔드:**
```bash
cd client
npm run dev
# → http://localhost:5173
```

### 5. 접속

브라우저에서 `http://localhost:5173` 접속

**데모 계정:**
- 기관명: `우리은행`
- 직원 이름: `demo`  
- 비밀번호: `demo1234`

또는 새로운 기관명/이름/비밀번호를 입력하면 자동으로 계정이 생성됩니다.

---

## 📁 프로젝트 구조

```
bank-legal-app/
├── client/                    # React 18 + TypeScript + Vite 프론트엔드
│   ├── src/
│   │   ├── api/               # API 호출 모듈
│   │   │   ├── auth.ts        # 인증 API
│   │   │   ├── client.ts      # axios 클라이언트 설정
│   │   │   ├── consult.ts     # 상담 API
│   │   │   └── dashboard.ts   # 대시보드 API
│   │   ├── components/        # 공통 컴포넌트
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── StepBar.tsx
│   │   │   └── Tooltip.tsx
│   │   ├── hooks/
│   │   │   └── useAuth.ts     # 인증 훅
│   │   ├── pages/             # 8개 페이지
│   │   │   ├── LoginPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── ConsultChatPage.tsx
│   │   │   ├── DocumentsPage.tsx
│   │   │   ├── FormPage.tsx
│   │   │   ├── GeneratingPage.tsx
│   │   │   ├── PreviewPage.tsx
│   │   │   └── CompletePage.tsx
│   │   ├── utils/
│   │   │   └── format.ts      # 숫자·날짜 포맷 유틸
│   │   └── App.tsx            # 라우팅
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── server/                    # Node.js + Express 백엔드
│   ├── src/
│   │   ├── data/
│   │   │   └── cases.ts       # 10개 케이스 정의 (서류, 폼 필드)
│   │   ├── middleware/
│   │   │   └── auth.ts        # JWT 인증 미들웨어
│   │   ├── routes/
│   │   │   ├── auth.ts        # /api/auth/*
│   │   │   ├── consult.ts     # /api/consult/*
│   │   │   └── dashboard.ts   # /api/dashboard, /api/references
│   │   ├── services/
│   │   │   ├── aiService.ts   # OpenAI GPT-4 연동 + 목 응답
│   │   │   ├── database.ts    # SQLite 연결 및 스키마
│   │   │   └── debtCalculator.ts  # 채권 계산 로직
│   │   └── index.ts
│   ├── .env.example
│   └── package.json
│
└── docker-compose.yml
```

---

## 🛠️ 기술 스택

| 분야 | 기술 |
|------|------|
| 프론트엔드 | React 18, TypeScript, Tailwind CSS, Vite |
| 백엔드 | Node.js, Express, TypeScript |
| AI | OpenAI GPT-4 (API 키 선택) |
| 데이터베이스 | SQLite (better-sqlite3) |
| 인증 | JWT (jsonwebtoken) |
| HTTP 클라이언트 | axios |

---

## 💡 지원 케이스 (7개)

| 케이스 | 설명 |
|--------|------|
| 임의경매 신청 | 담보 있음 + 3개월 이상 연체 |
| 내용증명 발송 | 담보 있음 + 3개월 미만 연체, 시효만료 걱정 |
| 지급명령 신청 | 담보 없음 + 집행권원 없음 |
| 채권압류 및 전부명령 | 담보 없음 + 집행권원 있음 |
| 금감원 답변서 (금리인하) | 금리인하 민원 |
| 금감원 답변서 (불완전판매) | 불완전판매 민원 |
| 상속 채권 처리 | 채무자 사망 |

---

## 📊 채권 계산 공식

```
이자 = 원금 × 이자율 × 경과일수 / 365
지연손해금 = 원금 × 지연손해금율 × 연체일수 / 365
청구금액 = 원금 + 이자 + 지연손해금
인지대 = 청구금액 기준 인지액 산정표
송달료 = 당사자 수 × 5회분 × 4,500원
```

---

## 🔧 빌드 및 배포

```bash
# 프론트엔드 빌드
cd client && npm run build
# → client/dist/ 에 정적 파일 생성

# 서버 빌드
cd server && npm run build
# → server/dist/ 에 JS 파일 생성

# 프로덕션 서버 실행
cd server && npm start
```

---

## 🐳 Docker 실행

```bash
docker-compose up -d
# → http://localhost:5173
```

---

## ⚠️ 주의사항

- **AI 생성 서류는 초안입니다.** 실제 법원 제출 전 반드시 법률 전문가의 검토를 받으세요.
- OpenAI API 키는 절대 코드에 하드코딩하지 마세요. `.env` 파일만 사용하세요.
- `.env` 파일은 `.gitignore`에 포함되어 있어 저장소에 업로드되지 않습니다.
