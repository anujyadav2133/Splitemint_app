const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    payer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    groupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        required: true
    },
    participants: [{
        type: String,
        required: true
    }],
    splitMode: {
        type: String,
        enum: ['equal', 'custom'],
        default: 'equal'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Expense', ExpenseSchema);