// Mock data for budget planner
export const categories = {
  income: [
    { id: 'salary', name: 'Salary', color: '#FFD1C7' },
    { id: 'freelance', name: 'Freelance', color: '#E6E6FA' },
    { id: 'investment', name: 'Investment', color: '#E0FFFF' },
    { id: 'other-income', name: 'Other Income', color: '#FFB3BA' }
  ],
  expense: [
    { id: 'food', name: 'Food', color: '#FFE5D4' },
    { id: 'transport', name: 'Transport', color: '#D8BFD8' },
    { id: 'bills', name: 'Bills', color: '#F0FFF0' },
    { id: 'entertainment', name: 'Entertainment', color: '#FFD1C7' },
    { id: 'shopping', name: 'Shopping', color: '#E6E6FA' },
    { id: 'healthcare', name: 'Healthcare', color: '#E0FFFF' },
    { id: 'other-expense', name: 'Other Expense', color: '#FFB3BA' }
  ]
};

export const mockTransactions = [
  {
    id: '1',
    amount: 5000,
    category: 'salary',
    type: 'income',
    description: 'Monthly salary',
    date: '2024-12-01'
  },
  {
    id: '2',
    amount: 800,
    category: 'freelance',
    type: 'income',
    description: 'Website project',
    date: '2024-12-05'
  },
  {
    id: '3',
    amount: 150,
    category: 'food',
    type: 'expense',
    description: 'Groceries',
    date: '2024-12-03'
  },
  {
    id: '4',
    amount: 50,
    category: 'transport',
    type: 'expense',
    description: 'Gas',
    date: '2024-12-04'
  },
  {
    id: '5',
    amount: 200,
    category: 'bills',
    type: 'expense',
    description: 'Electricity bill',
    date: '2024-12-02'
  },
  {
    id: '6',
    amount: 80,
    category: 'entertainment',
    type: 'expense',
    description: 'Movie night',
    date: '2024-12-06'
  }
];

// Helper functions for local storage
export const getStorageKey = (key) => `budget_planner_${key}`;

export const saveToStorage = (key, data) => {
  localStorage.setItem(getStorageKey(key), JSON.stringify(data));
};

export const getFromStorage = (key, defaultValue = []) => {
  const stored = localStorage.getItem(getStorageKey(key));
  return stored ? JSON.parse(stored) : defaultValue;
};

export const initializeStorage = () => {
  const existingTransactions = getFromStorage('transactions');
  if (existingTransactions.length === 0) {
    saveToStorage('transactions', mockTransactions);
    return mockTransactions;
  }
  return existingTransactions;
};

export const getCategoryById = (categoryId, type) => {
  return categories[type]?.find(cat => cat.id === categoryId);
};