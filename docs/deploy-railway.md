# Railway 배포 안내

문틈을 Manus 밖에서 운영하기 위한 배포 방법입니다. Railway 한 프로젝트 안에 **앱 서비스**와 **MySQL**을 함께 둡니다.

## 구성
- 앱: 이 폴더의 `Dockerfile`로 빌드합니다. 컨테이너가 시작될 때 `pnpm start:deploy`가 아래 순서로 실행됩니다.
  1. `pnpm db:migrate`: `drizzle/`의 마이그레이션을 적용합니다(이미 적용된 것은 건너뜀).
  2. `pnpm db:seed-themes`: `data/catalog.json` 테마를 넣습니다. `INSERT IGNORE`라 기존 행은 그대로 두고 새 테마만 추가됩니다.
  3. `pnpm start`: 서버를 시작합니다. 포트는 Railway가 주는 `PORT`를 씁니다.
- DB: Railway 공식 MySQL 템플릿을 씁니다.
- 필요한 환경변수는 `DATABASE_URL` 하나입니다. 값은 `${{MySQL.MYSQL_URL}}`(Railway 참조 변수)로 넣습니다. Manus 로그인·스토리지 변수는 필요 없습니다.

## 처음 한 번 (사용자가 할 일)
1. https://railway.com 가입. 처음에는 체험 크레딧이 있고, 계속 쓰려면 Hobby 플랜(월 $5, 사용량 $5 포함)이 필요합니다.
2. Railway CLI 설치 후 로그인합니다. 브라우저가 열리면 승인합니다.
   ```bash
   npm i -g @railway/cli
   railway login
   ```

## 처음 한 번 (Claude가 CLI로 진행)
```bash
cd project
railway init                     # 새 프로젝트 만들기
railway add --database mysql     # MySQL 추가
railway add --service web        # 앱 서비스 추가
railway variables --service web --set 'DATABASE_URL=${{MySQL.MYSQL_URL}}'
railway up --service web         # 이 폴더를 올려 Dockerfile로 빌드·배포
railway domain --service web     # xxx.up.railway.app 주소 발급
```
현재 주소: https://web-production-feb03.up.railway.app (`client/index.html`의 `og:image`, `twitter:image`도 이 주소를 씀. 주소를 바꾸면 함께 바꿀 것)

## 이후 수정 반영
```bash
pnpm check && pnpm test   # 검사
railway up --service web  # 배포
```
편집기(`/editor`)에서 저장한 `client/src/content/site.json`도 이 배포로 반영됩니다.

## 기존 Manus 사이트의 일기
- 일기는 브라우저마다 저장된 개인 열쇠로 구분됩니다. 열쇠는 사이트 주소별로 저장되므로, 새 주소에서는 새 열쇠가 만들어지고 예전 일기와 연결되지 않습니다.
- 예전 일기는 Manus 사이트의 "호텔 안내 → 나의 기록 내려받기"로 JSON을 받아 두세요. 지금 사이트에는 가져오기 기능이 없어서, 옮기려면 가져오기 기능을 추가해야 합니다.
