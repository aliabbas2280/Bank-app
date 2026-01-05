

const API_BASE = 'http://localhost:3001';


export const getAccounts = async () => {
  const response = await fetch(`${API_BASE}/accounts`);
  return response.json();
};


export const getTransactions = async () => {
  const response = await fetch(`${API_BASE}/transactions`);
  return response.json();
};


export const updateAccount = async (id, accountData) => {
  try {
    const response = await fetch(`${API_BASE}/accounts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(accountData)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('Update account error:', error);
    throw error;
  }
};


export const addTransaction = async (transaction) => {
  try {
    const response = await fetch(`${API_BASE}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transaction)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('Add transaction error:', error);
    throw error;
  }
};



const getUserByEmail = async (email) => {
  const response = await fetch(`${API_BASE}/users?email=${email}`);
  return response.json();
};

const createUser = async (userData) => {
  const response = await fetch(`${API_BASE}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  return response.json();
};


export const createAccount = async (accountData) => {
  const response = await fetch(`${API_BASE}/accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(accountData)
  });
  return response.json();
};


export const deleteAccount = async (id) => {
  const response = await fetch(`${API_BASE}/accounts/${id}`, {
    method: 'DELETE'
  });
  return response.json();
};


export const getUser = async (id) => {
  const response = await fetch(`${API_BASE}/users/${id}`);
  return response.json();
};


export const updateUser = async (id, userData) => {
  const response = await fetch(`${API_BASE}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  return response.json();
};


const ApiService = {
  getUserByEmail,
  createUser,
  getUser,
  updateUser,
  getAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
  getTransactions,
  createTransaction: addTransaction
};

export default ApiService;