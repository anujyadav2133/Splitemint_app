const fs = require('fs');
const path = require('path');

class LocalStorage {
  constructor(dataFile = 'data.json') {
    this.dataFile = path.join(__dirname, dataFile);
    this.data = {
      users: [],
      groups: [],
      expenses: []
    };
    this.loadData();
  }

  loadData() {
    try {
      if (fs.existsSync(this.dataFile)) {
        const fileContent = fs.readFileSync(this.dataFile, 'utf8');
        this.data = JSON.parse(fileContent);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  saveData() {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  // User operations
  createUser(userData) {
    const user = {
      _id: this.generateId(),
      ...userData,
      createdAt: new Date()
    };
    this.data.users.push(user);
    this.saveData();
    return user;
  }

  findUser(query) {
    return this.data.users.find(user => {
      return Object.keys(query).every(key => user[key] === query[key]);
    });
  }

  // Group operations
  createGroup(groupData) {
    const group = {
      _id: this.generateId(),
      ...groupData,
      createdAt: new Date()
    };
    this.data.groups.push(group);
    this.saveData();
    return group;
  }

  findGroups(query = {}) {
    return this.data.groups.filter(group => {
      return Object.keys(query).every(key => group[key] === query[key]);
    });
  }

  findGroupById(id) {
    return this.data.groups.find(group => group._id === id);
  }

  // Expense operations
  createExpense(expenseData) {
    const expense = {
      _id: this.generateId(),
      ...expenseData,
      createdAt: new Date()
    };
    this.data.expenses.push(expense);
    this.saveData();
    return expense;
  }

  findExpenses(query = {}) {
    return this.data.expenses.filter(expense => {
      return Object.keys(query).every(key => expense[key] === query[key]);
    });
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

module.exports = LocalStorage;