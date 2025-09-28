import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PieChart, BarChart3 } from 'lucide-react';

const CategorySummary = ({ statistics }) => {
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

  if (!statistics || statistics.transaction_count === 0) {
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
          categories={statistics.income_categories}
          total={statistics.total_income}
          icon={BarChart3}
          type="income"
        />
        
        <CategoryChart
          title="Expense Categories"
          categories={statistics.expense_categories}
          total={statistics.total_expenses}
          icon={PieChart}
          type="expense"
        />
      </div>
      
      {/* Monthly trend placeholder */}
      {statistics.transaction_count > 0 && (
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
                  ${statistics.balance.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">Net Income</div>
              </div>
              
              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Transactions</div>
                <div className="text-lg font-bold text-purple-600">
                  {statistics.transaction_count}
                </div>
                <div className="text-xs text-gray-500">Total Count</div>
              </div>
              
              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Avg Transaction</div>
                <div className="text-lg font-bold text-pink-600">
                  ${((statistics.total_income + statistics.total_expenses) / statistics.transaction_count).toFixed(2)}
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