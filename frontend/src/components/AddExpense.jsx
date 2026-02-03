import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const AddExpense = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [expenseData, setExpenseData] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
    payer: '',
    participants: [],
    splitMode: 'equal'
  });

  useEffect(() => {
    const fetchGroupDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/group/${groupId}`);
        setGroup(response.data.group);

        // Set default payer as the first participant (creator)
        if (response.data.group.participants.length > 0) {
          setExpenseData(prev => ({
            ...prev,
            payer: response.data.group.participants[0].name, // Using name since participants are stored as objects with name/email
            participants: response.data.group.participants.map(p => p.name)
          }));
        }
      } catch (error) {
        setError('Failed to load group details');
        console.error('Error loading group:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGroupDetails();
  }, [groupId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setExpenseData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleParticipantToggle = (participantName) => {
    setExpenseData(prev => ({
      ...prev,
      participants: prev.participants.includes(participantName)
        ? prev.participants.filter(p => p !== participantName)
        : [...prev.participants, participantName]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!expenseData.amount || !expenseData.description || !expenseData.payer || expenseData.participants.length === 0) {
      setError('Please fill all required fields and select at least one participant');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Check if user is logged in
      if (!user || !user.id) {
        setError('You must be logged in to add an expense');
        return;
      }

      const payload = {
        amount: parseFloat(expenseData.amount),
        description: expenseData.description,
        date: new Date(expenseData.date),
        payer: user.id, // Use actual logged-in user ID
        groupId,
        participants: expenseData.participants, // Send participant names directly
        splitMode: expenseData.splitMode
      };

      await axios.post('http://localhost:5000/api/expense/add', payload);
      navigate(`/group/${groupId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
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

  if (error && !group) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-lg">
            <div className="card-header bg-primary text-white">
              <h2 className="mb-0">
                <i className="bi bi-plus-circle me-2"></i>Add Expense to {group?.name}
              </h2>
            </div>
            <div className="card-body p-4">
              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="description" className="form-label fw-semibold">
                    <i className="bi bi-pencil me-2"></i>Description *
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="description"
                    name="description"
                    value={expenseData.description}
                    onChange={handleInputChange}
                    placeholder="What was this expense for?"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="amount" className="form-label fw-semibold">
                    <i className="bi bi-cash me-2"></i>Amount *
                  </label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text">$</span>
                    <input
                      type="number"
                      className="form-control"
                      id="amount"
                      name="amount"
                      value={expenseData.amount}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="date" className="form-label fw-semibold">
                    <i className="bi bi-calendar me-2"></i>Date
                  </label>
                  <input
                    type="date"
                    className="form-control form-control-lg"
                    id="date"
                    name="date"
                    value={expenseData.date}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    <i className="bi bi-person me-2"></i>Paid by *
                  </label>
                  <select
                    className="form-select form-select-lg"
                    name="payer"
                    value={expenseData.payer}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select who paid</option>
                    {group?.participants.map((participant, index) => (
                      <option key={index} value={participant.name}>
                        {participant.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    <i className="bi bi-people me-2"></i>Split between *
                  </label>
                  <div className="border rounded p-3 bg-light">
                    {group?.participants.map((participant, index) => (
                      <div key={index} className="form-check mb-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`participant-${index}`}
                          checked={expenseData.participants.includes(participant.name)}
                          onChange={() => handleParticipantToggle(participant.name)}
                        />
                        <label
                          className="form-check-label fw-medium"
                          htmlFor={`participant-${index}`}
                        >
                          <span
                            className="badge me-2"
                            style={{ backgroundColor: 'var(--primary-color)' }}
                          >
                            ●
                          </span>
                          {participant.name}
                        </label>
                      </div>
                    ))}
                  </div>
                  <small className="text-muted mt-2 d-block">
                    <i className="bi bi-info-circle me-1"></i>
                    Selected: {expenseData.participants.length} participant(s)
                  </small>
                </div>

                <div className="mb-4">
                  <label htmlFor="splitMode" className="form-label fw-semibold">
                    <i className="bi bi-gear me-2"></i>Split Mode
                  </label>
                  <select
                    className="form-select form-select-lg"
                    id="splitMode"
                    name="splitMode"
                    value={expenseData.splitMode}
                    onChange={handleInputChange}
                  >
                    <option value="equal">Split equally</option>
                    <option value="custom">Custom split (coming soon)</option>
                  </select>
                </div>

                <div className="d-flex gap-3 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg flex-fill"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Adding Expense...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>Add Expense
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-lg"
                    onClick={() => navigate(`/group/${groupId}`)}
                  >
                    <i className="bi bi-x-circle me-2"></i>Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddExpense;