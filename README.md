<<<<<<< HEAD
# NicheLink (MERN)  Case Study App

NicheLink is a MERN platform for **persistent niche communities** (Tribes) with:

- JWT + BCrypt authentication
- **RBAC** roles: `Guest`, `FreeMember`, `ProMember`, `Admin`
- Community hubs + posts + nested comments
- **Real-time 1:1 DMs** using Socket.io (with DB persistence)
- Tiered access (Free read-only, Pro can post/comment/DM + access Pro tribes)
- Stripe (test mode) upgrade endpoint + dev-only upgrade shortcut

## Tech stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, BCrypt, Socket.io
- **Frontend**: React (Vite), React Router, Redux Toolkit, MUI, React Quill

## Repo structure

- `backend/`  Express + Mongoose API server
- `frontend/`  React app (Vite)

## Setup (local dev)

### Option A) One command (recommended)

```bash
copy backend\\.env.example backend\\.env
copy frontend\\.env.example frontend\\.env
npm install
npm run install:all
npm run dev
```

### 1) Backend

```bash
cd backend
copy .env.example .env
npm install
npm run seed:nichelink
npm run dev
```

Notes:
- Default API: `http://localhost:5100`
- If `MONGO_URI` is unreachable, the server **falls back to an in-memory MongoDB** (dev convenience).

### 2) Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Default UI: `http://localhost:5173`

## Roles + tiers (behavior)

- **Guest**: not logged in
- **FreeMember**: logged in, **read-only** access to public boards
- **ProMember** (tier `pro`): can create posts/comments, unlimited DMs, can join Pro-only tribes
- **Admin**: can create communities; treated as Pro everywhere

## API documentation (selected endpoints)

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Current user (requires JWT) |
| POST | `/api/auth/admin/set-role` | Set role (Admin only, dev utility) |

### Communities

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/communities` | List communities (Free: public only; Pro/Admin: all) |
| POST | `/api/communities` | Create community (Admin only) |
| GET | `/api/communities/:slug` | Get community (Pro-only gated) |
| POST | `/api/communities/:slug/join` | Join community (Pro-only gated) |
| POST | `/api/communities/:slug/leave` | Leave community |

### Posts + comments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/posts/community/:slug` | List posts in a community |
| POST | `/api/posts/community/:slug` | Create post (**Pro required**) |
| GET | `/api/posts/:postId` | Get post |
| PUT | `/api/posts/:postId` | Update post (author/Admin; Pro required unless Admin) |
| DELETE | `/api/posts/:postId` | Delete post (author/Admin) |
| GET | `/api/comments/post/:postId` | List comments |
| POST | `/api/comments/post/:postId` | Create comment (**Pro required**) |
| DELETE | `/api/comments/:commentId` | Delete comment (author/Admin) |

### Direct messaging (REST + Socket.io)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dm/conversations` | List my conversations (**Pro required**) |
| POST | `/api/dm/conversations` | Create/get conversation (**Pro required**) |
| GET | `/api/dm/conversations/:id/messages` | Fetch messages (**Pro required**) |

Socket events:
- Client emits: `dm:send` `{ conversationId, body }`
- Server broadcasts: `dm:message` `{ conversationId, message }`

### Project Match (Pro)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/project-matches` | List open matches (**Pro required**) |
| POST | `/api/project-matches` | Create a match (**Pro required**) |
| PATCH | `/api/project-matches/:id/close` | Close your match (**Pro required**) |

### Billing

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/billing/create-checkout-session` | Stripe Checkout session (test mode) |
| POST | `/api/billing/webhook` | Stripe webhook handler |
| POST | `/api/billing/dev/upgrade` | Dev-only tier upgrade (no Stripe) |

## ER diagram (Mermaid)

```mermaid
erDiagram
  USER ||--o{ COMMUNITY : joins
  USER ||--o{ POST : writes
  USER ||--o{ COMMENT : writes
  COMMUNITY ||--o{ POST : has
  POST ||--o{ COMMENT : has
  COMMENT ||--o{ COMMENT : replies_to
  USER ||--o{ CONVERSATION : member_of
  CONVERSATION ||--o{ MESSAGE : contains
  USER ||--o{ MESSAGE : sends
  USER ||--o{ PROJECT_MATCH : creates
  COMMUNITY ||--o{ PROJECT_MATCH : hosts
```

## Deployment notes (quick)

- Frontend: Vercel / Netlify (set `VITE_API_BASE_URL` to your backend URL)
- Backend: Render / Railway / Heroku (set env vars from `backend/.env.example`)

=======
# NicheLink
**NicheLink** is a MERN-based platform that builds niche professional communities for remote workers. It features JWT authentication, RBAC, real-time messaging with Socket.io, post CRUD, and a Stripe-powered subscription model with Free and Pro tiers. Designed for secure, scalable networking and collaboration.
>>>>>>> 2bfee869fdfa355e855086b6301f9f36f405858e
