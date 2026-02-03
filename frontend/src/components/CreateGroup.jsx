import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const CreateGroup = () => {
  const [groupName, setGroupName] = useState('');
  const [participants, setParticipants] = useState([{ name: '', email: '' }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const addParticipant = () => {
    setParticipants([...participants, { name: '', email: '' }]);
  };

  const removeParticipant = (index) => {
    if (participants.length > 1) {
      setParticipants(participants.filter((_, i) => i !== index));
    }
  };

  const updateParticipant = (index, field, value) => {
    const updatedParticipants = participants.map((participant, i) =>
      i === index ? { ...participant, [field]: value } : participant
    );
    setParticipants(updatedParticipants);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!groupName.trim()) {
      setError('Group name is required');
      return;
    }

    if (participants.some(p => !p.name.trim() || !p.email.trim())) {
      setError('All participant names and emails are required');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (participants.some(p => !emailRegex.test(p.email.trim()))) {
      setError('Please enter valid email addresses for all participants');
      return;
    }

    // Check if user is logged in
    if (!user || !user.id) {
      setError('You must be logged in to create a group');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:5000/api/group/create', {
        name: groupName,
        createdBy: user.id,
        participants
      });

      console.log('Group created:', response.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-lg">
            <div className="card-header bg-success text-white">
              <h2 className="mb-0">
                <i className="bi bi-people-fill me-2"></i>Create New Group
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
                  <label htmlFor="groupName" className="form-label fw-semibold">
                    <i className="bi bi-tag me-2"></i>Group Name *
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="groupName"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Enter group name"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    <i className="bi bi-person-plus me-2"></i>Participants *
                  </label>
                  {participants.map((participant, index) => (
                    <div key={index} className="row mb-3">
                      <div className="col-md-6">
                        <input
                          type="text"
                          className="form-control form-control-lg"
                          placeholder="Participant name"
                          value={participant.name}
                          onChange={(e) => updateParticipant(index, 'name', e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-md-5">
                        <input
                          type="email"
                          className="form-control form-control-lg"
                          placeholder="Email address"
                          value={participant.email}
                          onChange={(e) => updateParticipant(index, 'email', e.target.value)}
                          required
                        />
                      </div>
                      {participants.length > 1 && (
                        <div className="col-md-1">
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-lg w-100"
                            onClick={() => removeParticipant(index)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm w-100 mt-2"
                    onClick={addParticipant}
                  >
                    <i className="bi bi-plus-circle me-2"></i>Add Participant
                  </button>
                </div>

                <div className="d-flex gap-3 mt-4">
                  <button
                    type="submit"
                    className="btn btn-success btn-lg flex-fill"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Creating Group...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>Create Group
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-lg"
                    onClick={() => navigate('/dashboard')}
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

export default CreateGroup;