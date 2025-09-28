import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { PlusCircle, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import AddTransaction from './AddTransaction';
import TransactionList from './TransactionList';
import CategorySummary from './CategorySummary';
import { initializeStorage, getFromStorage, getCategoryById } from '../mock';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    const initialTransactions = initializeStorage();
    setTransactions(initialTransactions);
  }, []);

  const addTransaction = (newTransaction) => {
    const transactionWithId = {
      ...newTransaction,
      id: Date.now().toString()
    };
    const updatedTransactions = [...transactions, transactionWithId];
    setTransactions(updatedTransactions);
    // Save to localStorage
    localStorage.setItem('budget_planner_transactions', JSON.stringify(updatedTransactions));
  };

  const deleteTransaction = (transactionId) => {
    const updatedTransactions = transactions.filter(t => t.id !== transactionId);
    setTransactions(updatedTransactions);
    localStorage.setItem('budget_planner_transactions', JSON.stringify(updatedTransactions));
  };

  // Calculate totals
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const balance = totalIncome - totalExpenses;

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-r from-green-100 to-green-200 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Total Income
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              ${totalIncome.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-100 to-red-200 border-red-200 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800">
              Total Expenses
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">
              ${totalExpenses.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-r ${balance >= 0 ? 'from-blue-100 to-blue-200 border-blue-200' : 'from-orange-100 to-orange-200 border-orange-200'} shadow-lg hover:shadow-xl transition-all duration-300`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium ${balance >= 0 ? 'text-blue-800' : 'text-orange-800'}`}>
              Balance
            </CardTitle>
            <Wallet className={`h-4 w-4 ${balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
              ${balance.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Transaction Button */}
      <div className="flex justify-center">
        <Button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-3 text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
        >
          <PlusCircle className="mr-2 h-5 w-5" />
          {showAddForm ? 'Hide Form' : 'Add Transaction'}
        </Button>
      </div>

      {/* Add Transaction Form */}
      {showAddForm && (
        <div className="max-w-md mx-auto">
          <AddTransaction onAddTransaction={addTransaction} />
        </div>
      )}

      {/* Category Summary */}
      <CategorySummary transactions={transactions} />

      {/* Transaction List */}
      <TransactionList 
        transactions={transactions} 
        onDeleteTransaction={deleteTransaction}
      />
    </div>
  );
};

export default Dashboard;