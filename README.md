# QuizArena

Live quiz platform. React (Vite) frontend + Express / Socket.IO / MongoDB backend.

```
QuizArena/
├── client/   → React + Vite  (deploy on Vercel)
└── server/   → Express + Socket.IO  (deploy on Render / Railway)
```

## Local run

```bash
# backend
cd server
cp .env.example .env      # fill in MONGO_URI and JWT secrets
npm install
npm run dev

# frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev
```

## Deploy

### 1. Backend (Render / Railway)
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:

| Key | Value |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` | long random string |
| `JWT_REFRESH_SECRET` | another long random string |
| `CLIENT_URL` | `https://your-app.vercel.app` (no trailing `/`) |

Check it works: open `https://your-backend-url/api/health`.
In MongoDB Atlas > Network Access, allow `0.0.0.0/0` so the host can connect.

### 2. Frontend (Vercel)
- Root directory: `client`
- Framework preset: Vite (build `npm run build`, output `dist`)
- Environment variables:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://your-backend-url/api`  ← must end with `/api` |
| `VITE_SOCKET_URL` | `https://your-backend-url`  ← no `/api` |

`client/vercel.json` already handles React Router refresh (no more 404 on `/login`).
After changing env variables on Vercel, always **Redeploy**.

### 3. Final step
Put the final Vercel URL into the backend's `CLIENT_URL` and redeploy the backend.
"# Quizearena-capstone-project" 
