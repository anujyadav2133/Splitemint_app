import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';

const GroupDetails = () => {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [balanceData, setBalanceData] = useState(null);

  useEffect(() => {
    const fetchGroupData = async () => {
      try {
        setLoading(true);
        const [groupResponse, expensesResponse, balancesResponse] = await Promise.all([
          axios.get(`http://localhost:5000/api/group/${groupId}`),
          axios.get(`http://localhost:5000/api/expense/${groupId}`),
          axios.get(`http://localhost:5000/api/expense/${groupId}/balances`)
        ]);

        setGroup(groupResponse.data.group);
        setExpenses(expensesResponse.data.expenses);
        setBalanceData(balancesResponse.data.data);
      } catch (error) {
        setError('Failed to load group data');
        console.error('Error loading group data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGroupData();
  }, [groupId]);

  const calculateTotalExpenses = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  const totalExpenses = calculateTotalExpenses();
  const groupBalances = balanceData?.balances || {};
  const groupDebts = balanceData?.debts || [];

  return (
    <div className="container mt-4">
      {/* Group Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="fw-bold text-primary mb-1">{group?.name}</h1>
              <p className="text-muted mb-0">
                <i className="bi bi-person-circle me-2"></i>
                Created by {group?.createdBy?.username}
              </p>
            </div>
            <div className="d-flex gap-2">
              <Link to={`/group/${groupId}/add-expense`} className="btn btn-primary btn-lg">
                <i className="bi bi-plus-circle me-2"></i>Add Expense
              </Link>
              <Link to="/dashboard" className="btn btn-outline-secondary btn-lg">
                <i className="bi bi-arrow-left me-2"></i>Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Participants */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-light">
          <h5 className="mb-0">
            <i className="bi bi-people me-2"></i>Participants
          </h5>
        </div>
        <div className="card-body">
          <div className="d-flex flex-wrap gap-2">
            {group?.participants.map((participant, index) => (
              <span
                key={index}
                className="badge bg-primary fs-6 px-3 py-2"
              >
                <i className="bi bi-person-circle me-1"></i>
                {participant.name}
                <small className="ms-2 text-light opacity-75">
                  {participant.email}
                </small>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="row">
        {/* Expenses List */}
        <div className="col-md-8">
          <div className="card shadow-sm">
            <div className="card-header bg-light d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-receipt me-2"></i>Expenses
              </h5>
              <span className="badge bg-primary fs-6 px-3 py-2">
                <i className="bi bi-cash me-1"></i>Total: ${totalExpenses.toFixed(2)}
              </span>
            </div>
            <div className="card-body">
              {expenses.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-receipt-x display-1 text-muted mb-3"></i>
                  <h5 className="text-muted mb-3">No expenses yet</h5>
                  <p className="text-muted mb-4">Start by adding your first expense to this group</p>
                  <Link to={`/group/${groupId}/add-expense`} className="btn btn-primary btn-lg">
                    <i className="bi bi-plus-circle me-2"></i>Add First Expense
                  </Link>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {expenses.map((expense) => (
                    <div key={expense._id} className="list-group-item px-0 py-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-2 fw-semibold">{expense.description}</h6>
                          <p className="mb-2 text-muted small">
                            <i className="bi bi-person me-1"></i>
                            Paid by {expense.payer.username} on {new Date(expense.date).toLocaleDateString()}
                          </p>
                          <small className="text-muted">
                            <i className="bi bi-people me-1"></i>
                            Split between: {expense.participants.join(', ')}
                          </small>
                        </div>
                        <div className="text-end ms-3">
                          <div className="fw-bold fs-5 text-primary">${expense.amount.toFixed(2)}</div>
                          <small className="text-muted">
                            ${expense.splitMode === 'equal'
                              ? (expense.amount / expense.participants.length).toFixed(2)
                              : 'Custom'} each
                          </small>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Balances Summary */}
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-header bg-light">
              <h5 className="mb-0">
                <i className="bi bi-scale me-2"></i>Balances
              </h5>
            </div>
            <div className="card-body">
              {groupDebts.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-check-circle-fill text-success display-4 mb-3"></i>
                  <h6 className="text-success fw-bold mb-0">All settled up! 🎉</h6>
                </div>
              ) : (
                <div>
                  <h6 className="mb-3">
                    <i className="bi bi-arrow-left-right me-2"></i>Who owes whom:
                  </h6>
                  {groupDebts.map((debt, index) => (
                    <div key={index} className="alert alert-info py-3 mb-3 border-0">
                      <div className="d-flex align-items-center">
                        <i className="bi bi-arrow-right text-primary me-2"></i>
                        <div>
                          <strong>{debt.from}</strong> owes <strong>{debt.to}</strong>
                          <div className="fw-bold text-primary fs-5">${debt.amount}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <hr className="my-4" />
              <h6 className="mb-3">
                <i className="bi bi-graph-up me-2"></i>Individual Balances:
              </h6>
              {Object.entries(groupBalances).map(([participant, balance]) => (
                <div key={participant} className="d-flex justify-content-between align-items-center mb-2 p-2 rounded" style={{backgroundColor: balance >= 0 ? '#f8fff8' : '#fff8f8'}}>
                  <span className="fw-medium">{participant}</span>
                  <span className={`fw-bold fs-6 ${balance >= 0 ? 'text-success' : 'text-danger'}`}>
                    {balance >= 0 ? '+' : ''}${balance.toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="mt-3 p-3 bg-light rounded small">
                <div className="text-muted">
                  <i className="bi bi-info-circle me-1"></i>
                  <strong>Positive:</strong> owed money<br />
                  <strong>Negative:</strong> owes money
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDetails;