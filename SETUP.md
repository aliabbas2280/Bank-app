# Bank App Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- npm or yarn

## Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start JSON Server (Database)**
   ```bash
   npm run server
   ```
   This will start the JSON server on http://localhost:3001

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   This will start the React app on http://localhost:5173

## Features

### ✅ Working Features:
- **User Authentication**: Login/Signup with JSON server
- **Account Management**: Create, view, delete accounts
- **Transactions**: Deposit, withdraw, transfer money
- **Transaction History**: View all transactions with filtering
- **Profile Management**: Update user profile information
- **Settings**: Change password, enable 2FA
- **Responsive Design**: Works on mobile and desktop

### 🔧 Technical Features:
- **JSON Server Integration**: All data stored in db.json
- **Real-time Updates**: Data syncs with server
- **Form Validation**: Client-side validation for all forms
- **Error Handling**: Proper error messages and loading states
- **Authentication Guards**: Protected routes
- **Toast Notifications**: User feedback for actions

## Default Login Credentials
- Email: `ali@bank.com`
- Password: `123456`

Or create a new account using the signup form.

## API Endpoints
- Users: http://localhost:3001/users
- Accounts: http://localhost:3001/accounts  
- Transactions: http://localhost:3001/transactions

## Project Structure
```
src/
├── components/     # Reusable components
├── pages/         # Page components
├── hooks/         # Custom React hooks
├── services/      # API service functions
├── utils/         # Utility functions
├── constants/     # App constants
└── CSS/          # Stylesheets
```

## Currency
All amounts are displayed in Pakistani Rupees (Rs.)

## Build for Production
```bash
npm run build
```