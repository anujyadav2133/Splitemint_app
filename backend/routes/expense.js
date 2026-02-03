const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const User = require('../models/User');
const { calculateGroupBalances } = require('../utils/balanceCalculator');

// Add a new expense
router.post('/add', async (req, res) => {
    try {
        const { amount, description, date, payer, groupId, participants, splitMode } = req.body;

        // Validate required fields
        if (!amount || !description || !payer || !groupId || !participants || participants.length === 0) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Validate group exists
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Validate payer exists and is part of the group
        const payerUser = await User.findById(payer);
        if (!payerUser) {
            return res.status(404).json({ message: 'Payer not found' });
        }

        // Validate participants are part of the group
        const groupParticipantNames = group.participants.map(p => p.name);
        const invalidParticipants = participants.filter(p => !groupParticipantNames.includes(p));
        if (invalidParticipants.length > 0) {
            return res.status(400).json({ message: `Invalid participants: ${invalidParticipants.join(', ')}` });
        }

        const newExpense = new Expense({
            amount,
            description,
            date: date || new Date(),
            payer,
            groupId,
            participants,
            splitMode: splitMode || 'equal'
        });

        await newExpense.save();

        // Populate the expense with user details
        await newExpense.populate('payer', 'username email');
        await newExpense.populate('participants', 'username email');

        res.status(201).json({
            message: 'Expense added successfully',
            expense: newExpense
        });
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
});

// Get all expenses for a group
router.get('/:groupId', async (req, res) => {
    try {
        const { groupId } = req.params;

        // Validate group exists
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        const expenses = await Expense.find({ groupId })
            .populate('payer', 'username email')
            .sort({ date: -1 }); // Most recent first

        res.json({ expenses });
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
});

// Get balances for a group
router.get('/:groupId/balances', async (req, res) => {
    try {
        const { groupId } = req.params;

        const balanceData = await calculateGroupBalances(groupId);

        res.json({
            success: true,
            data: balanceData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to calculate balances',
            error: error.message
        });
    }
});

module.exports = router;