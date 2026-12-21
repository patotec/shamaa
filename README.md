# Shamaa Lottery

**Shamaa Lottery** is a full-stack online lottery, instant-win gaming, and offline-to-online **Local Vendor Shop POS** platform. It combines a provably fair **6/49 lottery draw engine**, server-authoritative instant casino games, self-custody **USDT (TRC-20)** crypto deposits, and a **Nigerian Naira (₦ / NGN) walk-in vendor distribution network** where players without smartphones or internet can play with cash and receive verifiable printed QR tickets.

---

## Key Features

### 1. Provably Fair 6/49 Lottery
- Pick **6 unique numbers (1–49)** manually or with **Quick Pick**.
- **Cryptographic Fairness**: Every draw commits a SHA-256 `hashed_server_seed` before tickets close and reveals the `server_seed` only after resolution so anyone can verify outcomes.
- Live draw results, winning history, and personal ticket tracking (`/play`, `/my-tickets`, `/results`).

### 2. Local Vendor / Shop POS Network (Walk-In Cash Play — NGN)
Built for physical shop agents so walk-in customers without phones or internet can play with cash:
- **Vendor POS Terminal (`/vendor` & Mobile App)**: Pre-funded NGN float wallet (`float_balance_ngn`) debited atomically on each ticket sale.
- **6/49 Walk-In Stakes**: Minimum stake **₦500** (`NGN`) with scalable prize tiers (`3 hits = 2x`, `4 hits = 10x`, `5 hits = 100x`, `6 hits = 1000x`).
- **Automatic Flat Commission**: Vendors earn a flat **₦50** commission per ticket sold into a separate commission balance.
- **Proof-of-Play Thermal/PDF Ticket Receipt**: Immediately generates a printable **58mm thermal receipt / PDF** (plus WhatsApp share) containing:
  - Unique unforgeable Ticket Code (`SHM-XXXX-XXX`) + scannable **QR Code**
  - Locked Customer Name & optional Phone
  - Draw Title, 6/49 Picked Numbers, Stake Paid, Potential Top Win & **Expected Draw / Win Time**
  - Authorized Vendor Shop Name & Vendor Code (`VND-XXXX`)
- **Public Ticket Verification (`/verify` & `/verify/[code]`)**: Customers can scan the receipt QR code or enter their ticket code on any device to verify authenticity on Shamaa's server, see expected draw time, and check win/payout status.
- **Dual-Tier Winner Payout Workflow**:
  - **Under ₦50,000**: Eligible for Cash Paid via Vendor Shop (with optional admin float reimbursement) or Direct Bank Transfer.
  - **₦50,000 and above**: Strictly routed through **Admin Approval** for **Direct Bank Transfer to the Customer**, capturing both the **Customer's details** and a locked snapshot of the **Selling Vendor**.

### 3. Instant Win & Mini Games
Server-authoritative games with atomic wallet settlement and provably fair seeds:
- **Aviator / Crash** (`/games/aviator`)
- **Mines** (`/games/mines`)
- **Fortune Wheel** (`/games/wheel`)
- **Lucky Dice** (`/games/dice`)
- **Arcade Games**: Tetris (`/games/tetris`) & Driving (`/games/driving`) with leaderboards.

### 4. Global Wallet & Payments
- **Self-Custody USDT (TRC-20)**: Watch-only BIP44 derived TRON addresses with automated Celery on-chain deposit scanning.
- **Multi-Currency Vendor Bank Deposits & Withdrawals**: Supports global currencies (USD, EUR, GBP, NGN, CAD, AUD, KES, GHS, ZAR, INR, AED, and more).
- **Transaction Ledger**: Full immutable audit trail for player USD wallets and vendor NGN float/commission accounts.

### 5. Admin Control Center (`/admin`)
- **Dashboard (`/admin`)**: Real-time platform metrics (users, active vendors, pending payouts, tickets, draws).
- **Draw Management (`/admin/draw`)**: Open new 6/49 draws with custom title & scheduled expected win time, and resolve auto (provably fair) or manual draws.
- **Vendor Management (`/admin/vendors`)**: Activate vendor shops, fund vendor NGN float wallets, set flat commissions, and suspend/reactivate accounts.
- **Payout Approval Queue (`/admin/payouts`)**: Audit customer + vendor + ticket proof, approve, mark paid (with payment reference & optional float reimbursement), or reject claims.
- **Users & Tickets (`/admin/users`, `/admin/tickets`)**: Role management and full ticket inspection.

### 6. Compliance & Trust
- Dedicated **Privacy Policy & Data Deletion** page (`/privacy`) compliant with Google Play Data Safety requirements.
- JWT authentication with automatic single-flight token refresh and strict role-based access control (`user`, `vendor`, `admin`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Web Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Radix UI, Framer Motion, Lucide Icons, Sonner, Axios |
| **Mobile App** | React Native (Expo SDK 51, Expo Router), TypeScript, `i18next` (12 global languages), SecureStore |
| **Backend API** | Django, Django REST Framework, SimpleJWT, PostgreSQL, Celery + Redis (hosted on Fly.io) |

---

## Project Structure

```text
lottery-main/
├── app/                         # Next.js App Router pages
│   ├── page.tsx                 # Public landing page
│   ├── login/ & register/       # Authentication pages
│   ├── privacy/                 # Privacy Policy & data deletion guide
│   ├── verify/                  # Public QR / Ticket Code verification portal
│   ├── vendor/                  # Local Vendor Shop POS dashboard (NGN, 6/49)
│   ├── (dashboard)/             # Authenticated player portal (play, my-tickets, results, games, profile)
│   └── admin/                   # Admin control panel (draw, vendors, payouts, users, tickets)
├── components/                  # Reusable UI, auth, layout, games, wallet & vendor receipt components
├── lib/                         # Axios API client (with JWT auto-refresh) & domain API modules
├── hooks/                       # React hooks (useAuth)
├── types/                       # Shared TypeScript interfaces
├── mobile/                      # Companion Expo React Native mobile app (iOS / Android)
└── backend/                     # Django REST API, Celery workers & PostgreSQL migrations
```

---

## Getting Started (Frontend)

### 1. Prerequisites
- **Node.js** 18+ (20+ recommended)
- **npm**
- Running Shamaa Django backend (local or hosted on Fly.io)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root:

```env
# Required in production; defaults to http://127.0.0.1:8000/api/ in development
NEXT_PUBLIC_API_URL=https://lottery-back.fly.dev/api/
```

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production web bundle |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run TypeScript static type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the web codebase |

---

## Companion Apps in This Repository

- **Mobile App (`/mobile`)**: Run `cd mobile && npm install && npx expo start`. Supports 12 languages, USDT/Multi-currency deposits, lottery & casino games, and the mobile **Vendor Shop POS Terminal**.
- **Backend API (`/backend`)**: Django + DRF + Celery + Redis. Run `cd backend && python manage.py migrate && python manage.py runserver`.

---

## License & Responsible Gaming

Shamaa Lottery is strictly restricted to individuals aged **18 and older** (or the legal age in their jurisdiction). Please play responsibly.
