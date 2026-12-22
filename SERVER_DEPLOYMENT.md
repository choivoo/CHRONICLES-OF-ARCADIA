# 서버 배포

게임은 WebSocket을 계속 유지하는 Node 서버와 PostgreSQL이 필요합니다. GitHub Pages나 Netlify 같은 정적 호스팅만으로는 돌아가지 않습니다. 서버가 화면 파일도 함께 내보내므로 한 곳에만 올리면 됩니다.

## 방법 1: 서버 한 대에 Docker

```bash
git clone <저장소 주소> && cd chronicles-of-arcadia
echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)" > .env
docker compose up -d --build
curl http://localhost:8787/health
```

## 방법 2: 휴대전화로 관리하는 호스팅

Dockerfile을 지원하고 프로세스가 계속 켜져 있는 호스팅이면 됩니다.

1. 호스팅에서 PostgreSQL을 만들고 접속 주소를 복사합니다.
2. 이 저장소를 연결하고 Dockerfile 배포를 고릅니다.
3. 아래 환경 변수를 넣습니다.
4. 상태 확인 경로를 `/health`로 정하고, 인스턴스 수는 **1**로 둡니다.

| 변수 | 값 |
|---|---|
| `DATABASE_URL` | PostgreSQL 접속 주소 (필수) |
| `NODE_ENV` | `production` (Docker 이미지에는 이미 들어 있음) |
| `PORT` | 호스팅이 정해 주면 그대로 |
| `TRUST_PROXY` | 앞에 프록시가 있으면 `1`. 없으면 넣지 마세요. 접속 주소를 속일 수 있게 됩니다 |

표는 처음 켤 때 스스로 만들어집니다. 비밀번호가 오가므로 반드시 HTTPS 주소로 공개하세요. `ARCADIA_DEV`는 시험용 명령을 여는 설정이라 운영에서 쓰면 안 되며, `NODE_ENV=production`이면 무시됩니다.

## 화면만 따로 올리기

`VITE_SERVER_URL=wss://게임서버주소/ws npm run build` 뒤 `dist/client`를 정적 호스팅에 올립니다.

## 운영

- 저장: 10초마다, 그리고 종료 신호(SIGTERM)를 받을 때. 강제로 끄면 최대 10초를 잃을 수 있습니다.
- 백업: `pg_dump "$DATABASE_URL" > backup.sql`을 매일 실행하세요.
- 갱신: 새 판을 올리면 접속이 잠시 끊겼다가 클라이언트가 스스로 다시 붙습니다. 옛 서버를 **먼저 끈 뒤** 새 서버를 켜는 방식(recreate)으로 설정하세요. 두 서버가 함께 돌면 진행 상황이 서로 덮어써질 수 있습니다.

방법 1의 Docker 구성은 GitHub Actions가 매번 실제로 빌드하고 띄워 `/health`, 첫 화면, 그림 파일을 확인합니다. 실제 호스팅 업체에 올려 본 적은 아직 없습니다.
