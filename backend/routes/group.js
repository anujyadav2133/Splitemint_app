const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const User = require('../models/User');

// Create a new group
router.post('/create', async (req, res) => {
    try {
        const { name, createdBy, participants } = req.body;

        // Validate createdBy exists
        const user = await User.findById(createdBy);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const newGroup = new Group({
            name,
            createdBy,
            participants
        });

        await newGroup.save();

        res.status(201).json({ message: 'Group created successfully', group: newGroup });
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
});

// Get all groups
router.get('/all', async (req, res) => {
    try {
        const groups = await Group.find().populate('createdBy', 'username email');
        res.json({ groups });
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
});

// Get group by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const group = await Group.findById(id).populate('createdBy', 'username email');

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        res.json({ group });
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
});

// Delete a group
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Check if group exists
        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Delete all expenses in this group
        const Expense = require('../models/Expense');
        await Expense.deleteMany({ groupId: id });

        // Delete the group
        await Group.findByIdAndDelete(id);

        res.json({ message: 'Group and associated expenses deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
});

module.exports = router;