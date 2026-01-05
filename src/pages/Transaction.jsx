import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../hooks/useAccounts';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants';
import '../CSS/transaction.css';
import { useState, useEffect } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Transactions() {
  const navigate = useNavigate();
  const { transactions, loading: transactionsLoading } = useTransactions();
  const { accounts, loading: accountsLoading } = useAccounts();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      navigate(ROUTES.LOGIN);
    }
  }, [navigate]);

  useEffect(() => {
    setCurrentPage(1)
  }, [search, filterType])

  const loading = transactionsLoading || accountsLoading;

  if (loading) {
    return <LoadingSpinner message="Loading transactions..." />;
  }

  
  const userAccountNumbers = accounts.map(acc => acc.accountNumber);
  const userTransactions = transactions.filter(t => 
    userAccountNumbers.includes(t.accountNumber) || 
    userAccountNumbers.includes(t.fromAccount) || 
    userAccountNumbers.includes(t.toAccount)
  );

  if (userTransactions.length === 0) {
    return (
      <div className="transactions-container">
        <h1 className="transactions-title">Transactions</h1>
        <p className="center-text">No transactions found. Start by making a deposit or transfer!</p>
      </div>
    );
  }

  const filteredTransactions = userTransactions.filter((t) => {
    const matchesSearch =
      search === "" ||
      (t.accountNumber && t.accountNumber.includes(search)) ||
      (t.fromAccount && t.fromAccount.includes(search)) ||
      (t.toAccount && t.toAccount.includes(search));

    const matchesType = filterType === "" || t.type === filterType;

    return matchesSearch && matchesType;
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentTransactions = filteredTransactions.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div className="transactions-container">
      <h1 className="transactions-title">My Transactions</h1>

      <div className="search-filter">
        <input
          type="text"
          placeholder="Search by Account Number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="deposit">Deposit</option>
          <option value="withdraw">Withdraw</option>
          <option value="transfer">Transfer</option>
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Account Detail</th>
              <th>Type</th>
              <th>Date</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {currentTransactions.length > 0 ? (
              currentTransactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className={transaction.type === "transfer" ? "transfer-row" : ""}
                >
                  <td>{transaction.id}</td>
                  <td>
                    {transaction.type === "transfer"
                      ? `${transaction.fromAccount} → ${transaction.toAccount}`
                      : transaction.accountNumber}
                  </td>
                  <td>{transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</td>
                  <td>{transaction.date}</td>
                  <td>Rs. {transaction.amount.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="center-text">
                  No transactions found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={goToPrevPage} disabled={currentPage === 1}>Prev</button>
          <span>Page {currentPage} of {totalPages}</span>
          <button onClick={goToNextPage} disabled={currentPage === totalPages}>Next</button>
        </div>
      )}
    </div>
  );
}
