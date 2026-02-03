import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Dashboard = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState({
    totalSpent: 0,
    youOwe: 0,
    youAreOwed: 0
  });

  const { user } = useAuth();

  const handleDeleteGroup = async (groupId, groupName) => {
    if (!window.confirm(`Are you sure you want to delete the group "${groupName}"? This will also delete all expenses in this group.`)) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/group/${groupId}`);
      
      // Refresh the dashboard data
      const groupsResponse = await axios.get('http://localhost:5000/api/group/all');
      const groupsData = groupsResponse.data.groups;
      setGroups(groupsData);

      // Recalculate summary
      let totalSpent = 0;
      let youOwe = 0;
      let youAreOwed = 0;

      for (const group of groupsData) {
        try {
          const balancesResponse = await axios.get(`http://localhost:5000/api/expense/${group._id}/balances`);
          const balanceData = balancesResponse.data.data;

          totalSpent += balanceData.totalExpenses;

          const currentUserParticipant = group.participants.find(p => p.email === user?.email);
          if (currentUserParticipant) {
            const userBalance = balanceData.balances[currentUserParticipant.name] || 0;
            if (userBalance < 0) {
              youOwe += Math.abs(userBalance);
            } else if (userBalance > 0) {
              youAreOwed += userBalance;
            }
          }
        } catch {
          // Skip if no expenses
        }
      }

      setSummary({
        totalSpent: Math.round(totalSpent * 100) / 100,
        youOwe: Math.round(youOwe * 100) / 100,
        youAreOwed: Math.round(youAreOwed * 100) / 100
      });

    } catch (err) {
      setError('Failed to delete group');
      console.error('Error deleting group:', err);
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all groups
        const groupsResponse = await axios.get('http://localhost:5000/api/group/all');
        const groupsData = groupsResponse.data.groups;
        setGroups(groupsData);

        // Calculate summary across all groups
        let totalSpent = 0;
        let youOwe = 0;
        let youAreOwed = 0;

        // For each group, get balances and calculate user's position
        for (const group of groupsData) {
          try {
            const balancesResponse = await axios.get(`http://localhost:5000/api/expense/${group._id}/balances`);
            const balanceData = balancesResponse.data.data;

            // Add to total spent
            totalSpent += balanceData.totalExpenses;

            // Check user's balance in this group
            // Find the current user in the group participants
            const currentUserParticipant = group.participants.find(p => p.email === user?.email);
            if (currentUserParticipant) {
              const userBalance = balanceData.balances[currentUserParticipant.name] || 0;
              if (userBalance < 0) {
                youOwe += Math.abs(userBalance);
              } else if (userBalance > 0) {
                youAreOwed += userBalance;
              }
            }
          } catch {
            // If no expenses in group, skip balance calculation
            console.log(`No expenses in group ${group._id}`);
          }
        }

        setSummary({
          totalSpent: Math.round(totalSpent * 100) / 100,
          youOwe: Math.round(youOwe * 100) / 100,
          youAreOwed: Math.round(youAreOwed * 100) / 100
        });

      } catch (err) {
        setError('Failed to fetch dashboard data');
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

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

  return (
    <div className="container mt-4">
      {/* Summary Cards */}
      <div className="row mb-5">
        <div className="col-md-4 mb-4">
          <div className="dashboard-card fade-in">
            <h5>Total Spent</h5>
            <h2>${summary.totalSpent}</h2>
            <p>Across all groups</p>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="dashboard-card danger fade-in">
            <h5>You Owe</h5>
            <h2>${summary.youOwe}</h2>
            <p>Money to pay back</p>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="dashboard-card success fade-in">
            <h5>You Are Owed</h5>
            <h2>${summary.youAreOwed}</h2>
            <p>Money others owe you</p>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-2">My Groups</h1>
          <p className="text-muted mb-0">Manage your expense groups and track shared costs</p>
        </div>
        <Link to="/create-group" className="btn btn-primary btn-lg">
          <i className="bi bi-plus-circle me-2"></i>
          Create New Group
        </Link>
      </div>

      {groups.length === 0 ? (
        <div className="text-center mt-5">
          <h3>No groups yet</h3>
          <p>Start by creating your first group!</p>
          <Link to="/create-group" className="btn btn-primary">
            Create Group
          </Link>
        </div>
      ) : (
        <div className="row">
          {groups.map((group, index) => (
            <div key={group._id} className="col-md-6 col-lg-4 mb-4">
              <div className="group-card fade-in" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <h5 className="mb-0">{group.name}</h5>
                  <i className="bi bi-people-fill text-primary"></i>
                </div>
                <p className="text-muted small mb-3">
                  Created by {group.createdBy?.username || 'Unknown'}
                </p>
                <div className="mb-4">
                  <div className="d-flex flex-wrap gap-1">
                    {group.participants.slice(0, 4).map((participant, idx) => (
                      <span
                        key={idx}
                        className="participant-badge"
                        style={{
                          background: 'linear-gradient(135deg, var(--primary-color), var(--primary-color-dark))'
                        }}
                      >
                        {participant.name}
                      </span>
                    ))}
                    {group.participants.length > 4 && (
                      <span className="participant-badge" style={{background: 'var(--gray-400)'}}>
                        +{group.participants.length - 4}
                      </span>
                    )}
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <Link to={`/group/${group._id}`} className="btn btn-primary flex-fill">
                    <i className="bi bi-eye me-2"></i>
                    View Group
                  </Link>
                  <button
                    className="btn btn-danger d-flex align-items-center justify-content-center"
                    onClick={() => handleDeleteGroup(group._id, group.name)}
                    title="Delete Group"
                    aria-label={`Delete ${group.name}`}
                    style={{ minWidth: '50px', minHeight: '38px' }}
                  >
                    <i className="bi bi-trash-fill fs-5 text-white"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;