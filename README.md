# Cricket Betting App (CRICWIN)

A modern full-stack web application for live cricket matches dashboard and betting system.

## Features
- **Live Dashboard**: Syncs matches from Cricket API.
- **User Wallet**: Deposit, Withdraw, and Transaction history.
- **Betting System**: Place bets on winners or Special 4-Over events.
- **Admin Panel**: Manage matches, odds, and approve withdrawals.
- **Premium UI**: Responsive, Dream11-inspired design.

## Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, MongoDB, JWT.
- **Database**: MongoDB.

## Installation Steps

### 1. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` folder:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cricket_betting
JWT_SECRET=your_jwt_secret
CRIC_API_KEY=your_cric_api_key
```
Start the backend:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```
Start the frontend:
```bash
npm run dev
```

### 3. Admin User Setup
To create an admin, manually update a user in MongoDB:
```javascript
db.users.updateOne({ email: "admin@example.com" }, { $set: { isAdmin: true } })
```

## API Integration
The app uses a mock data sync by default in `matchController.js`. To use real data, integrate with a provider like [CricAPI](https://www.cricapi.com/) in the `syncMatches` function.

## Security
- JWT for all protected routes.
- Wallet balance validation before betting.
- Admin-only access to sensitive controls.
