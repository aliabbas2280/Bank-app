
export const API_CONFIG = {
  BASE_URL: 'http://localhost:3001',
  ENDPOINTS: {
    USERS: '/users',
    ACCOUNTS: '/accounts',
    TRANSACTIONS: '/transactions'
  }
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  ACCOUNTS: '/accounts',
  TRANSACTIONS: '/transactions',
  PROFILE: '/profile',
  SETTINGS: '/settings'
};

export const STORAGE_KEYS = {
  CURRENT_USER: 'currentUser',
  USERS: 'users',
  ACCOUNTS: 'accounts',
  TRANSACTIONS: 'transactions'
};

export const ACCOUNT_TYPES = {
  SAVINGS: 'Savings',
  CURRENT: 'Current',
  BUSINESS: 'Business'
};

export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAW: 'withdraw',
  TRANSFER: 'transfer'
};


