import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccounts } from '../hooks/useAccounts';
import { useTransactions } from '../hooks/useTransactions';
import { ROUTES } from '../constants';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';
import ApiService from '../services/api';
import '../CSS/Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { accounts, loading: accountsLoading, refetch: refetchAccounts } = useAccounts();
  const { transactions, createTransaction } = useTransactions();
  const [selectedAccount, setSelectedAccount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [modal, setModal] = useState('');
  const [processing, setProcessing] = useState(false);

 
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      navigate(ROUTES.LOGIN);
    }
  }, [navigate]);


  useEffect(() => {
    if (!modal) {
      setAmount('');
      setSelectedAccount('');
      setRecipient('');
    }
  }, [modal]);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const userTransactions = transactions.filter(t =>
    accounts.some(acc =>
      acc.accountNumber === t.accountNumber ||
      acc.accountNumber === t.fromAccount ||
      acc.accountNumber === t.toAccount
    )
  );
  const lastTransaction = userTransactions[userTransactions.length - 1];

  const validateAmount = (amount) => {
    const num = Number(amount);
    if (!num || num <= 0) return { valid: false, message: "Enter valid amount" };
    if (num < 100) return { valid: false, message: "Minimum amount is Rs. 100" };
    if (num > 100000) return { valid: false, message: "Maximum amount is Rs. 100,000" };
    return { valid: true };
  };

  const deposit = useCallback(async () => {
    const validation = validateAmount(amount);
    if (!validation.valid) return showToast(validation.message, "error");
    if (!selectedAccount) return showToast("Select account", "error");

    setProcessing(true);
    try {
      const account = accounts.find(acc => acc.accountNumber === selectedAccount);
      if (!account) {
        showToast("Account not found", "error");
        return;
      }

     
      const updatedAccount = {
        ...account,
        balance: account.balance + Number(amount)
      };

      console.log('Updating account:', account.id, updatedAccount);
      const updatedAccountResponse = await ApiService.updateAccount(account.id, updatedAccount);
      console.log('Account updated:', updatedAccountResponse);

      const transactionData = {
        accountNumber: selectedAccount,
        type: 'deposit',
        amount: Number(amount),
        date: new Date().toISOString().split('T')[0]
      };

      console.log('Creating transaction:', transactionData);
      const transactionResponse = await createTransaction(transactionData);
      console.log('Transaction created:', transactionResponse);


      await refetchAccounts();
      setModal('');
      showToast(`Deposited Rs. ${Number(amount).toLocaleString()} successfully!`, "success");
    } catch (error) {
      console.error('Deposit error:', error);
      showToast(`Deposit failed: ${error.message || 'Unknown error'}`, "error");
    } finally {
      setProcessing(false);
    }
  }, [selectedAccount, amount, accounts, createTransaction, refetchAccounts]);

  const withdraw = useCallback(async () => {
    const validation = validateAmount(amount);
    if (!validation.valid) return showToast(validation.message, "error");

    const account = accounts.find(acc => acc.accountNumber === selectedAccount);
    if (!account) return showToast("Select account", "error");
    if (account.balance < amount) return showToast("Insufficient balance", "error");

    setProcessing(true);
    try {
      const updatedAccount = {
        ...account,
        balance: account.balance - Number(amount)
      };

      await ApiService.updateAccount(account.id, updatedAccount);
      await createTransaction({
        id: Date.now().toString(),
        accountNumber: selectedAccount,
        type: 'withdraw',
        amount: Number(amount),
        date: new Date().toISOString().split('T')[0]
      });

      await refetchAccounts();
      setModal('');
      showToast(`Withdrew Rs. ${Number(amount).toLocaleString()} successfully!`, "success");
    } catch (error) {
      showToast("Withdrawal failed", "error");
    } finally {
      setProcessing(false);
    }
  }, [accounts, selectedAccount, amount, createTransaction, refetchAccounts]);

  const transfer = useCallback(async () => {
    const validation = validateAmount(amount);
    if (!validation.valid) return showToast(validation.message, "error");
    if (!selectedAccount || !recipient) return showToast("Select both accounts", "error");

    const fromAccount = accounts.find(acc => acc.accountNumber === selectedAccount);
    const toAccount = accounts.find(acc => acc.accountNumber === recipient);
    if (!fromAccount || !toAccount) return showToast("Invalid accounts", "error");
    if (fromAccount.balance < amount) return showToast("Insufficient balance", "error");

    setProcessing(true);
    try {
      const updatedFromAccount = {
        ...fromAccount,
        balance: fromAccount.balance - Number(amount)
      };
      const updatedToAccount = {
        ...toAccount,
        balance: toAccount.balance + Number(amount)
      };

      await ApiService.updateAccount(fromAccount.id, updatedFromAccount);
      await ApiService.updateAccount(toAccount.id, updatedToAccount);
      await createTransaction({
        id: Date.now().toString(),
        fromAccount: selectedAccount,
        toAccount: recipient,
        type: 'transfer',
        amount: Number(amount),
        date: new Date().toISOString().split('T')[0]
      });

      await refetchAccounts();
      setModal('');
      showToast(`Transferred Rs. ${Number(amount).toLocaleString()} successfully!`, "success");
    } catch (error) {
      showToast("Transfer failed", "error");
    } finally {
      setProcessing(false);
    }
  }, [accounts, selectedAccount, recipient, amount, createTransaction, refetchAccounts]);

  const closeModal = useCallback(() => setModal(''), []);

  const Modal = useCallback(({ children }) => (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal" onClick={e => e.stopPropagation()}>{children}</div>
    </div>
  ), [closeModal]);

  if (accountsLoading) return <LoadingSpinner message="Loading dashboard..." />;

  return (
    <div className="dashboard">
      <h1>Banking Dashboard</h1>

      <div className="dashboard-cards">
        <div className="card" onClick={() => setModal('deposit')}>
          <h3>Total Balance</h3>
          <p>Rs. {totalBalance.toLocaleString()}</p>
          <span>Deposit / Withdraw</span>
        </div>
        <div className="card" onClick={() => setModal('accounts')}>
          <h3>Total Accounts</h3>
          <p>{accounts.length}</p>
          <span>View Accounts</span>
        </div>
        <div className="card" onClick={() => setModal('transfer')}>
          <h3>Last Transaction</h3>
          <p>Rs. {lastTransaction?.amount?.toLocaleString() || 0}</p>
          <span>Transfer Money</span>
        </div>
      </div>

      <div className="accounts-table">
        <h2>My Accounts</h2>
        {accounts.length === 0 ? (
          <p>No accounts found. <button onClick={() => navigate(ROUTES.ACCOUNTS)}>Create Account</button></p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Account</th>
                <th>Type</th>
                <th>Balance</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map(acc => (
                <tr key={acc.id}>
                  <td>{acc.accountNumber}</td>
                  <td>{acc.accountType}</td>
                  <td>Rs. {acc.balance.toLocaleString()}</td>
                  <td>
                    <button onClick={() => { setSelectedAccount(acc.accountNumber); setModal('deposit'); }}>
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal === 'deposit' && (
        <Modal>
          <h3>Deposit / Withdraw</h3>
          <p>Min: Rs. 100, Max: Rs. 100,000 per transaction</p>
          <select value={selectedAccount} onChange={e => setSelectedAccount(e.target.value)}>
            <option value="">Select Account</option>
            {accounts.map(acc => <option key={acc.id} value={acc.accountNumber}>{acc.accountNumber} - Rs. {acc.balance.toLocaleString()}</option>)}
          </select>
          <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} />
          <div className="modal-buttons">
            <button onClick={deposit} disabled={processing}>Deposit</button>
            <button onClick={withdraw} disabled={processing}>Withdraw</button>
            <button onClick={closeModal}>Cancel</button>
          </div>
        </Modal>
      )}

      {modal === 'transfer' && (
        <Modal>
          <h3>Transfer Money</h3>
          <p>Min: Rs. 100, Max: Rs. 100,000 per transaction</p>
          <select value={selectedAccount} onChange={e => setSelectedAccount(e.target.value)}>
            <option value="">From Account</option>
            {accounts.map(acc => <option key={acc.id} value={acc.accountNumber}>{acc.accountNumber} - Rs. {acc.balance.toLocaleString()}</option>)}
          </select>
          <select value={recipient} onChange={e => setRecipient(e.target.value)}>
            <option value="">To Account</option>
            {accounts.filter(acc => acc.accountNumber !== selectedAccount).map(acc => <option key={acc.id} value={acc.accountNumber}>{acc.accountNumber}</option>)}
          </select>
          <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} />
          <div className="modal-buttons">
            <button onClick={transfer} disabled={processing}>Transfer</button>
            <button onClick={closeModal}>Cancel</button>
          </div>
        </Modal>
      )}

      {modal === 'accounts' && (
        <Modal>
          <h3>Account Details</h3>
          {accounts.map(acc => (
            <div key={acc.id} className="account-detail">
              <p><strong>Account:</strong> {acc.accountNumber}</p>
              <p><strong>Type:</strong> {acc.accountType}</p>
              <p><strong>Balance:</strong> Rs. {acc.balance.toLocaleString()}</p>
              <p><strong>Status:</strong> {acc.status}</p>
              <hr />
            </div>
          ))}
          <button onClick={closeModal}>Close</button>
        </Modal>
      )}
    </div>
  );
};

export default Dashboard;