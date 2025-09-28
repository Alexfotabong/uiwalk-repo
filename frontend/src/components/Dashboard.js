import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { PlusCircle, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import AddTransaction from './AddTransaction';
import TransactionList from './TransactionList';
import CategorySummary from './CategorySummary';
import { api } from '../services/api';
import { useToast } from '../hooks/use-toast';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState({ income: [], expense: [] });
  const [statistics, setStatistics] = useState({
    total_income: 0,
    total_expenses: 0,
    balance: 0,
    income_categories: [],
    expense_categories: [],
    transaction_count: 0
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [transactionsData, categoriesData, statisticsData] = await Promise.all([
        api.getTransactions(),
        api.getCategories(),
        api.getStatistics()
      ]);
      
      setTransactions(transactionsData);
      setCategories(categoriesData);
      setStatistics(statisticsData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (newTransaction) => {
    try {
      const createdTransaction = await api.createTransaction(newTransaction);
      setTransactions(prev => [...prev, createdTransaction]);
      
      // Refresh statistics
      const updatedStats = await api.getStatistics();
      setStatistics(updatedStats);
      
      toast({
        title: "Success",
        description: "Transaction added successfully!",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add transaction. Please try again.",
        variant: "destructive"
      });
    }
  };

  const deleteTransaction = async (transactionId) => {
    try {
      await api.deleteTransaction(transactionId);
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
      
      // Refresh statistics
      const updatedStats = await api.getStatistics();
      setStatistics(updatedStats);
      
      toast({
        title: "Success",
        description: "Transaction deleted successfully!",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete transaction. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-lg text-gray-600">Loading budget data...</div>
      </div>
    );
  }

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
              ${statistics.total_income.toFixed(2)}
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
              ${statistics.total_expenses.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-r ${statistics.balance >= 0 ? 'from-blue-100 to-blue-200 border-blue-200' : 'from-orange-100 to-orange-200 border-orange-200'} shadow-lg hover:shadow-xl transition-all duration-300`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium ${statistics.balance >= 0 ? 'text-blue-800' : 'text-orange-800'}`}>
              Balance
            </CardTitle>
            <Wallet className={`h-4 w-4 ${statistics.balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${statistics.balance >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
              ${statistics.balance.toFixed(2)}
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
          <AddTransaction onAddTransaction={addTransaction} categories={categories} />
        </div>
      )}

      {/* Category Summary */}
      <CategorySummary statistics={statistics} />

      {/* Transaction List */}
      <TransactionList 
        transactions={transactions} 
        onDeleteTransaction={deleteTransaction}
        categories={categories}
      />
    </div>
  );
};

export default Dashboard;