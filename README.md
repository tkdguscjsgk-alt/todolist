# Shared Todo App

로그인 없이 공유 링크로 같이 쓰는 투두리스트 웹앱입니다.

## 기능

- 새 공유 리스트 생성
- 공유 링크 복사
- 할 일 추가, 완료 체크, 삭제
- 같은 링크를 보는 사람들과 자동 동기화: 1.5초마다 새로고침
- 로그인 없음

## 기술 스택

- Next.js App Router
- Supabase Postgres
- Vercel 배포

## 1. Supabase 설정

1. Supabase에서 새 프로젝트를 만듭니다.
2. 왼쪽 메뉴에서 SQL Editor를 엽니다.
3. `supabase/schema.sql` 파일 내용을 복사해서 실행합니다.
4. Project Settings → API에서 아래 값을 확인합니다.
   - Project URL
   - service_role key

주의: `service_role key`는 절대 브라우저 코드에 넣지 마세요. 이 프로젝트는 서버 API에서만 사용합니다.

## 2. 로컬 실행

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`에 Supabase 값을 넣습니다.

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

## 3. Vercel 배포

1. 이 폴더를 GitHub 저장소로 올립니다.
2. Vercel에서 New Project → GitHub 저장소 선택 → Deploy를 누릅니다.
3. Vercel Project Settings → Environment Variables에 아래 2개를 추가합니다.
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. 환경변수 저장 후 Redeploy 합니다.
5. 배포된 `https://프로젝트명.vercel.app` 주소로 접속해 공유 리스트를 만들면 됩니다.

## 보안 메모

로그인 없는 공유 링크 방식이라 링크를 아는 사람은 누구나 편집할 수 있습니다. 중요한 개인정보나 민감한 내용은 넣지 않는 용도로 쓰세요.
