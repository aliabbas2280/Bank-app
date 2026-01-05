import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccounts } from '../hooks/useAccounts';
import { useTransactions } from '../hooks/useTransactions';
import { ACCOUNT_TYPES, ROUTES } from '../constants';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';
import '../CSS/accounts.css';

const Accounts = () => {
  const navigate = useNavigate();
  const { accounts, loading, createAccount, deleteAccount } = useAccounts();
  const { transactions } = useTransactions();
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAccount, setNewAccount] = useState({
    accountType: ACCOUNT_TYPES.SAVINGS,
    initialBalance: ''
  });
  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);

  // Check authentication
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      navigate(ROUTES.LOGIN);
    }
  }, [navigate]);

  const handleViewDetails = (account) => {
    setSelectedAccount(account);
  };

  const getAccountTransactions = (accountNumber) => {
    return transactions.filter(t => 
      t.accountNumber === accountNumber || 
      t.fromAccount === accountNumber || 
      t.toAccount === accountNumber
    );
  };

  const generateAccountNumber = () => {
    const lastAccount = accounts.length > 0 
      ? accounts.reduce((prev, current) => {
          const prevNum = parseInt(prev.accountNumber.slice(2));
          const currentNum = parseInt(current.accountNumber.slice(2));
          return prevNum > currentNum ? prev : current;
        })
      : null;
    const lastNum = lastAccount ? parseInt(lastAccount.accountNumber.slice(2)) : 10000;
    return `PK${lastNum + 1}`;
  };

  const handleCreateAccount = async () => {
    const newErrors = {};
    if (!newAccount.initialBalance || newAccount.initialBalance < 1000) {
      newErrors.initialBalance = 'Minimum balance is Rs. 1,000';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setCreating(true);
    try {
      const userId = localStorage.getItem('userId');
      const accountData = {
        userId,
        accountNumber: generateAccountNumber(),
        accountType: newAccount.accountType,
        balance: parseInt(newAccount.initialBalance),
        status: 'Active',
        createdAt: new Date().toISOString().split('T')[0]
      };

      await createAccount(accountData);
      setShowCreateModal(false);
      setNewAccount({ accountType: ACCOUNT_TYPES.SAVINGS, initialBalance: '' });
      showToast('Account created successfully!', 'success');
    } catch (error) {
      showToast('Failed to create account', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteAccount = async (accountId) => {
    if (!confirm('Are you sure you want to delete this account?')) return;
    
    try {
      await deleteAccount(accountId);
      showToast('Account deleted successfully!', 'success');
    } catch (error) {
      showToast('Failed to delete account', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading accounts..." />;

  return (
    <div className="dashboard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Account Management</h1>
        <button 
          className="btn-primary" 
          onClick={() => setShowCreateModal(true)}
          style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
        >
          Create New Account
        </button>
      </div>
      
      <div className="accounts-table">
        <h2>Your Accounts</h2>
        {accounts.length === 0 ? (
          <p>No accounts found. Create your first account!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Account Number</th>
                <th>Type</th>
                <th>Balance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map(account => (
                <tr key={account.id}>
                  <td>{account.accountNumber}</td>
                  <td>{account.accountType}</td>
                  <td>Rs. {account.balance.toLocaleString()}</td>
                  <td>
                    <button onClick={() => handleViewDetails(account)} style={{marginRight: '10px'}}>
                      View Details
                    </button>
                    <button 
                      onClick={() => handleDeleteAccount(account.id)}
                      style={{backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer'}}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedAccount && (
        <div className="modal-overlay" onClick={() => setSelectedAccount(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Account Details</h3>
            
            <div className="account-detail">
              <p><strong>Account Number:</strong> {selectedAccount.accountNumber}</p>
              <p><strong>Account Type:</strong> {selectedAccount.accountType}</p>
              <p><strong>Current Balance:</strong> Rs. {selectedAccount.balance.toLocaleString()}</p>
              <p><strong>Status:</strong> {selectedAccount.status || 'Active'}</p>
              <p><strong>Created:</strong> {selectedAccount.createdAt}</p>
            </div>

            <hr />

            <h4>Transaction History</h4>
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {getAccountTransactions(selectedAccount.accountNumber).length > 0 ? (
                getAccountTransactions(selectedAccount.accountNumber).map(transaction => (
                  <div key={transaction.id} style={{ 
                    padding: '10px', 
                    border: '1px solid #eee', 
                    marginBottom: '5px',
                    borderRadius: '5px'
                  }}>
                    <p><strong>Type:</strong> {transaction.type}</p>
                    <p><strong>Amount:</strong> Rs. {transaction.amount.toLocaleString()}</p>
                    <p><strong>Date:</strong> {transaction.date}</p>
                    {transaction.fromAccount && (
                      <p><strong>From:</strong> {transaction.fromAccount}</p>
                    )}
                    {transaction.toAccount && (
                      <p><strong>To:</strong> {transaction.toAccount}</p>
                    )}
                  </div>
                ))
              ) : (
                <p>No transactions found</p>
              )}
            </div>

            <div className="modal-buttons">
              <button onClick={() => setSelectedAccount(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Create New Account</h3>
            
            <div className="settings-form">
              <div className="form-group">
                <label>Account Type:</label>
                <select 
                  value={newAccount.accountType} 
                  onChange={(e) => setNewAccount({...newAccount, accountType: e.target.value})}
                >
                  <option value={ACCOUNT_TYPES.SAVINGS}>{ACCOUNT_TYPES.SAVINGS}</option>
                  <option value={ACCOUNT_TYPES.CURRENT}>{ACCOUNT_TYPES.CURRENT}</option>
                </select>
              </div>

              <div className="form-group">
                <label>Initial Balance (Min Rs. 1,000):</label>
                <input
                  type="number"
                  value={newAccount.initialBalance}
                  onChange={(e) => {
                    setNewAccount({...newAccount, initialBalance: e.target.value});
                    if (errors.initialBalance) setErrors({...errors, initialBalance: ''});
                  }}
                  className={errors.initialBalance ? 'error' : ''}
                  placeholder="Enter amount"
                />
                {errors.initialBalance && <span className="error-text">{errors.initialBalance}</span>}
              </div>
            </div>

            <div className="modal-buttons">
              <button onClick={handleCreateAccount} disabled={creating}>
                {creating ? 'Creating...' : 'Create Account'}
              </button>
              <button onClick={() => setShowCreateModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;