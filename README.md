# Safe-gebeya

**Safe-gebeya** is a full-stack social-commerce **escrow & trust platform** designed for buying and selling safely across social channels (Telegram, Instagram, WhatsApp). Instead of sending cash upfront to an unverified seller, the buyer's funds are held in escrow until delivery is confirmed—or automatically released after a 24-hour inspection window, with two-person **Maker-Checker** dispute arbitration if anything goes wrong.

---

## Key Features

### Escrow Lifecycle
1. **Listing & Payment Link**: Sellers create a product or payment link and share its checkout URL (`/checkout/<id-or-item-code>`).
2. **Payment Lock (`PENDING` → `FUNDS_SECURED`)**: Buyers pay via StarPay (or local `MOCK_STARPAY=true` simulation). Funds are credited to the seller's **Pending Balance** (locked).
3. **Delivery & 24h Inspection (`DELIVERED`)**: Seller marks the order as delivered with optional proof, starting a **24-hour auto-release countdown**.
4. **Release or Freeze**:
   - **Confirm Receipt (`RELEASED`)**: Buyer confirms receipt (or the 24h background worker auto-releases), moving funds from `pending_balance` to `available_balance` and triggering bank remittance (requires verified seller KYC).
   - **Freeze / Dispute (`DISPUTED`)**: Buyer freezes the timer with a reason and optional defect photo, halting auto-release until arbitrated.

### Role-Based Access Control (RBAC) & Maker-Checker
- **`BUYER`**: Checkout, order history, protection guide, live 24h countdown tracking, receipt confirmation, and dispute filing.
- **`SELLER`**: Dashboard with available/pending balances, payment link creation, order fulfillment, KYC submission, and wallet withdrawals.
- **`CSO` (Customer Support Officer — Maker)**: Operational workspace to inspect pending seller KYC documents and submit KYC verification or dispute resolution proposals (`REFUND_TO_BUYER`, `SPLIT_RESOLUTION`, `RELEASE_TO_SUPPLIER`).
- **`SUPER_ADMIN` (Checker & Governance)**: Platform user metrics (Total Users, Buyers, Sellers, Active CSOs), CSO access management (create/grant/revoke CSOs), and the **Checker Approval Queue** (two-person sign-off—a Maker cannot self-approve).

---

## Tech Stack

- **Backend**: Go (`1.25`), Gin, GORM, PostgreSQL, JWT (`golang-jwt/jwt/v5`), `bcrypt`
- **Frontend**: Next.js `16.3` (App Router, Turbopack), React `19`, TypeScript, NextAuth v5 (`next-auth`), Tailwind CSS `v4`, Framer Motion, Axios, Lucide Icons

---

## Project Structure

```text
safe-gebeya/
├── backend/
│   ├── cmd/api/main.go               # Entrypoint, DB migration, admin seed, CORS, server
│   ├── internal/
│   │   ├── database/database.go      # PostgreSQL connection & GORM AutoMigrate
│   │   ├── handlers/                 # auth, profile, product, escrow, kyc, dispute, wallet, upload, webhook, admin_ops
│   │   ├── middleware/auth.go        # JWT AuthMiddleware & multi-role RoleMiddleware
│   │   ├── models/                   # User, Wallet, KYCProfile, Product, EscrowTransaction, DisputeLog, AuditLog, Withdrawal, ApprovalRequest
│   │   ├── routes/routes.go          # API route definitions
│   │   ├── services/                 # StarPay client & audit logger
│   │   └── workers/timer.go          # 1-minute background auto-release worker
│   ├── .env.example
│   ├── docker-compose.yml
│   └── go.mod
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── (auth)/               # /login, /register, /forgot-password
    │   │   ├── buyer/                # /buyer/dashboard, /orders, /protection, /profile, /tracking/[id]
    │   │   ├── seller/               # /seller/dashboard, /orders, /orders/[id], /create-link, /products/new, /wallet, /kyc
    │   │   ├── admin/                # /admin/dashboard (CSO & Super Admin views), /admin/disputes/[id]
    │   │   ├── checkout/[id]/        # Buyer checkout & mock StarPay confirmation
    │   │   ├── product/[id]/         # Public product page
    │   │   └── store/[sellerId]/     # Public seller storefront
    │   ├── components/               # BottomNav, InitialEntrance, TransactionCard, UI primitives
    │   ├── lib/api.ts                # Axios client with JWT & FormData support
    │   ├── auth.ts                   # NextAuth v5 Credentials provider
    │   └── middleware.ts             # Route protection & role redirects
    └── package.json
```

---

## Prerequisites

- **Go** `1.22+` (module targets `1.25`)
- **Node.js** `20+` and **npm**
- **PostgreSQL** `14+` (running locally or via Docker)

---

## Local Setup & Running the Project

### 1. Start PostgreSQL
Ensure PostgreSQL is running and create a database named `safe_gebeya` (or use `backend/docker-compose.yml`).

### 2. Configure & Run the Backend (`backend/`)
Copy `.env.example` to `.env` and fill in your values:

```powershell
cd backend
copy .env.example .env
```

Example `backend/.env`:
```env
PORT=8080
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=safe_gebeya
DB_PORT=5432
DB_SSLMODE=disable
JWT_SECRET=super-secret-key-change-in-production
STARPAY_API_KEY=your-starpay-api-key
STARPAY_WEBHOOK_SECRET=your-starpay-webhook-secret
MOCK_STARPAY=true
ADMIN_PHONE=+251900000000
ADMIN_PASSWORD=admin123
FRONTEND_URL=http://localhost:3000
```

Run the Go API server:
```powershell
go run ./cmd/api
```
The server starts on `http://localhost:8080`, runs GORM auto-migrations, seeds the `SUPER_ADMIN` account (`ADMIN_PHONE` / `ADMIN_PASSWORD`), and starts the auto-release background worker.

### 3. Configure & Run the Frontend (`frontend/`)
In a new terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
AUTH_SECRET=replace-with-a-random-secret
```

Start the Next.js dev server:
```powershell
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Testing Roles Side-by-Side Locally

Because NextAuth stores the session cookie per browser profile:
- **Seller**: Normal Chrome window → register/login as `SELLER` (`/seller/dashboard`).
- **Buyer**: Incognito window (`Ctrl+Shift+N`) → register/login as `BUYER` (`/buyer/dashboard`).
- **Super Admin / CSO**: A second browser (e.g., Edge) or Guest Chrome profile → login with `ADMIN_PHONE` / `ADMIN_PASSWORD` (`/admin/dashboard`) to view platform stats, create `CSO` accounts, and approve/reject Maker-Checker requests.

---

## API Endpoints Overview

- **Public**: `POST /api/register`, `POST /api/login`, `POST /api/forgot-password/request`, `POST /api/forgot-password/reset`, `POST /api/webhooks/starpay`, `GET /api/products/:id`, `GET /api/seller/store/:sellerId`
- **Authenticated**: `GET /api/profile`, `POST /api/upload`, `GET /api/escrow/:id`
- **Seller**: `POST/GET /api/seller/kyc`, `POST /api/products`, `PUT /api/products/:id/status`, `GET /api/seller/products`, `GET /api/seller/transactions`, `GET /api/seller/wallet`, `POST /api/seller/wallet/withdraw`, `POST /api/escrow/:id/fulfill`
- **Buyer**: `POST /api/escrow/checkout`, `POST /api/escrow/:id/confirm`, `POST /api/escrow/:id/dispute`, `GET /api/buyer/transactions`
- **CSO & Super Admin**: `GET /api/admin/stats`, `GET /api/admin/kyc`, `POST /api/admin/kyc/:id/verify`, `GET /api/admin/disputes`, `GET /api/admin/disputes/:id`, `POST /api/admin/disputes/:id/resolve`, `GET /api/admin/approvals`
- **Super Admin Only**: `POST /api/super-admin/approvals/:id/review`, `GET /api/super-admin/users`, `POST /api/super-admin/csos`, `DELETE /api/super-admin/csos/:id`

---

## Development Notes

- **Mock Payments (`MOCK_STARPAY=true`)**: Checkout returns a mock payment state so you can simulate payment confirmation directly on the checkout screen without live StarPay credentials.
- **Dev OTP**: Registration and password reset use a local dev OTP (`1234`) until an SMS provider is integrated.
- **Local Uploads**: Uploaded images and KYC documents are stored in `backend/uploads/` and served at `/uploads/...`.
