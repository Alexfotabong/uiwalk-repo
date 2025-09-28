import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PieChart, BarChart3 } from 'lucide-react';
import { getCategoryById, categories } from '../mock';

const CategorySummary = ({ transactions }) => {
  // Calculate category totals
  const calculateCategoryTotals = (type) => {
    const categoryTotals = {};
    
    transactions
      .filter(t => t.type === type)
      .forEach(transaction => {
        if (!categoryTotals[transaction.category]) {
          categoryTotals[transaction.category] = 0;
        }
        categoryTotals[transaction.category] += parseFloat(transaction.amount);
      });

    return Object.entries(categoryTotals)
      .map(([categoryId, total]) => {
        const category = getCategoryById(categoryId, type);
        return {
          id: categoryId,
          name: category?.name || categoryId,
          color: category?.color || '#E5E7EB',
          total,
          percentage: 0 // Will be calculated below
        };
      })
      .sort((a, b) => b.total - a.total);
  };

  const incomeCategories = calculateCategoryTotals('income');
  const expenseCategories = calculateCategoryTotals('expense');

  // Calculate percentages
  const totalIncome = incomeCategories.reduce((sum, cat) => sum + cat.total, 0);
  const totalExpenses = expenseCategories.reduce((sum, cat) => sum + cat.total, 0);

  incomeCategories.forEach(cat => {
    cat.percentage = totalIncome > 0 ? (cat.total / totalIncome) * 100 : 0;
  });

  expenseCategories.forEach(cat => {
    cat.percentage = totalExpenses > 0 ? (cat.total / totalExpenses) * 100 : 0;
  });

  const CategoryChart = ({ title, categories, total, icon: Icon, type }) => (
    <Card className="bg-white/90 backdrop-blur-sm shadow-lg border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-800 flex items-center">
          <Icon className={`mr-2 h-5 w-5 ${type === 'income' ? 'text-green-600' : 'text-red-600'}`} />
          {title}
        </CardTitle>
        <div className={`text-xl font-bold ${type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
          ${total.toFixed(2)}
        </div>
      </CardHeader>
      <CardContent>
        {categories.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            No {type} transactions yet
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-sm font-medium text-gray-700 truncate">
                    {category.name}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">
                    {category.percentage.toFixed(1)}%
                  </span>
                  <span className="text-sm font-semibold text-gray-800 w-16 text-right">
                    ${category.total.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
            
            {/* Visual bar representation */}
            <div className="mt-4 space-y-2">
              {categories.slice(0, 3).map((category) => (
                <div key={`bar-${category.id}`} className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 w-20 truncate">
                    {category.name}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: category.color,
                        width: `${Math.max(category.percentage, 5)}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (transactions.length === 0) {
    return (
      <Card className="bg-white/90 backdrop-blur-sm shadow-lg border-0">
        <CardContent className="text-center py-8">
          <PieChart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-2">No Data Yet</h3>
          <p className="text-gray-500">Add some transactions to see category breakdowns</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Category Summary</h2>
        <p className="text-gray-600">Breakdown of your income and expenses by category</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart
          title="Income Categories"
          categories={incomeCategories}
          total={totalIncome}
          icon={BarChart3}
          type="income"
        />
        
        <CategoryChart
          title="Expense Categories"
          categories={expenseCategories}
          total={totalExpenses}
          icon={PieChart}
          type="expense"
        />
      </div>
      
      {/* Monthly trend placeholder */}
      {transactions.length > 0 && (
        <Card className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-800 text-center">
              Monthly Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">This Month</div>
                <div className="text-lg font-bold text-blue-600">
                  ${(totalIncome - totalExpenses).toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">Net Income</div>
              </div>
              
              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Transactions</div>
                <div className="text-lg font-bold text-purple-600">
                  {transactions.length}
                </div>
                <div className="text-xs text-gray-500">Total Count</div>
              </div>
              
              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Avg Transaction</div>
                <div className="text-lg font-bold text-pink-600">
                  ${(transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0) / transactions.length).toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">Amount</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CategorySummary;