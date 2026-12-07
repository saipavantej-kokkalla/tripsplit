# TripSplit — Collaborative Group Trip Planner & Smart Expense Settlement

A real-time, multi-user web application built for the **GDG IIT Patna** hackathon that lets travel groups plan multi-stop routes with mixed transport modes, track shared expenses with late-joiner/early-leaver protection, and generate minimal end-of-trip settlements.

**Live Demo:** *(Will be updated with Vercel URL in Step 4)*

---

## Core Features
* **Multi-User Collaboration & Roles:** Create trips, share join codes, and collaborate with real-time Firebase Firestore sync. Supports **Trip Admin** and **Member** roles with mid-trip joining and early exit tracking.
* **Multi-Stop Route Planner:** Add, edit, reorder, and insert stops between existing legs with per-leg travel modes (`Car/Cab`, `Train`, `Bus`, `Flight`, `Bike`, `Walking`), arrival/departure timings, and notes.
* **Smart Expense Tracking:** Log categorized expenses (`Stay`, `Food`, `Transport`, `Activities`, `Shopping`, `Other`) and upfront fixed costs with **Equal** or **Exact** split modes.
* **Live Balances & Analytics:** Running net balance tracker plus end-of-trip analytics (total/per-person spend, category pie chart, day-wise spending trend, paid vs. consumed comparison, and minimized settlement plan).
* **Pre-Filled Demo Trip:** Includes the **Rajasthan Trip (`RAJ202`)** scenario with 5 stops, a Day 4 late joiner (Neha), and exact-rounding test cases for instant evaluation.

## Extra Features Implemented
* **Full Light / Dark Mode:** Persistent theme toggle across all views, modals, and Recharts visualizations.
* **Route-Based Hotel Suggestions:** Curated stop-by-stop hotel recommendations with dynamic per-person nightly pricing and one-click **"Add Stay Expense"** integration.
* **AI Travel & Stay Suggestions:** Optional Gemini API integration for custom stops (local tips & stay recommendations) with graceful fallback so core functionality never depends on an LLM.
* **Built-in Edge-Case Audit Modal:** Live verification panel demonstrating all required edge cases (late joiners, early leavers, self-paid splits, exact rounding, and circular debt cancellation).

---

## How the Financial Logic Works (100% Deterministic)
All money calculations run in deterministic code using integer minor units (paise/cents) — never an LLM:
1. **Late-Joiner & Early-Leaver Protection:** Every member stores a `joinedAt` timestamp and optional `leftAt` timestamp. When adding an expense dated `D`, only members active on `D` (`joinedAt <= D <= leftAt`) are auto-selected. Trip Admins can explicitly override this for upfront/earlier bookings.
2. **Exact Rounding Conservation:** Equal splits divide total minor units (`Math.floor(total / n)`) and distribute the exact remainder (`total % n`) by adding 1 minor unit to the first `r` participants so individual shares always sum to the exact expense total.
3. **Debt Simplification (Minimized Transactions):** Net balance (`paid - consumed`) is computed per person. A greedy matching algorithm pairs the largest debtor with the largest creditor iteratively, cancelling circular debts (`A -> B -> C -> A`) and minimizing total transfers.

---

## Tech Stack
* **Frontend:** React, Vite, Tailwind CSS, Lucide Icons, Recharts
* **Backend / Database:** Firebase Firestore (real-time sync) & Firebase Anonymous Authentication
* **Deployment:** Vercel

---

## Local Setup & Environment Variables
1. Clone the repository and install dependencies:
   ```bash
   git clone [https://github.com/YOUR_USERNAME/tripsplit.git](https://github.com/YOUR_USERNAME/tripsplit.git)
   cd tripsplit
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Firebase project credentials:
   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   VITE_GEMINI_API_KEY=
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## Screenshots

### Multi-Stop Route & Hotel Suggestions (Dark Mode)
![Route and Hotels in Dark Mode](./screenshots/route-dark.png)

### Expense Tracking & Live Balances
![Expenses and Balances](./screenshots/expenses.png)

### End-of-Trip Analytics & Minimized Settlement
![Settlement Plan and Charts](./screenshots/settlement.png)