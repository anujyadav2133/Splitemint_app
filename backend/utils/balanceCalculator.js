const Expense = require('../models/Expense');
const Group = require('../models/Group');

/**
 * Calculate balances for a group based on all expenses
 * @param {string} groupId - The group ID to calculate balances for
 * @returns {Object} - Balance calculations and simplified debts
 */
const calculateGroupBalances = async (groupId) => {
  try {
    // Get the group to know all participants
    const group = await Group.findById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }

    // Get all expenses for the group
    const expenses = await Expense.find({ groupId })
      .populate('payer', 'username email');

    // Initialize balances for all participants
    const balances = {};
    group.participants.forEach(participant => {
      balances[participant.name] = 0;
    });

    // Calculate balances from each expense
    expenses.forEach(expense => {
      const share = expense.amount / expense.participants.length;

      // Payer gets credit for the full amount minus their share
      if (balances[expense.payer.username] !== undefined) {
        balances[expense.payer.username] += expense.amount - share;
      }

      // Each participant owes their share
      expense.participants.forEach(participantName => {
        if (balances[participantName] !== undefined) {
          balances[participantName] -= share;
        }
      });
    });

    // Generate simplified debt relationships
    const debts = simplifyDebts(balances);

    return {
      balances,
      debts,
      totalExpenses: expenses.reduce((sum, expense) => sum + expense.amount, 0),
      expenseCount: expenses.length
    };

  } catch (error) {
    throw new Error(`Failed to calculate balances: ${error.message}`);
  }
};

/**
 * Simplify debts to show direct relationships (who owes whom)
 * @param {Object} balances - Balance map for all participants
 * @returns {Array} - Array of debt relationships
 */
const simplifyDebts = (balances) => {
  const debts = [];
  const participants = Object.keys(balances);

  // Create arrays for creditors (positive balance) and debtors (negative balance)
  const creditors = participants.filter(p => balances[p] > 0.01).sort((a, b) => balances[b] - balances[a]);
  const debtors = participants.filter(p => balances[p] < -0.01).sort((a, b) => balances[a] - balances[b]);

  let i = 0, j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    const amount = Math.min(Math.abs(balances[creditor]), Math.abs(balances[debtor]));

    if (amount > 0.01) {
      debts.push({
        from: debtor,
        to: creditor,
        amount: Math.round(amount * 100) / 100 // Round to 2 decimal places
      });
    }

    // Update balances
    balances[creditor] -= amount;
    balances[debtor] += amount;

    // Move to next creditor/debtor if their balance is settled
    if (Math.abs(balances[creditor]) < 0.01) i++;
    if (Math.abs(balances[debtor]) < 0.01) j++;
  }

  return debts;
};

module.exports = {
  calculateGroupBalances,
  simplifyDebts
};