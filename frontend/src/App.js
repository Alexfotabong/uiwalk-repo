import React from "react";
import "./App.css";
import Dashboard from "./components/Dashboard";
import { Toaster } from "./components/ui/toaster";

function App() {
  return (
    <div className="App min-h-screen bg-gradient-to-br from-orange-50 via-purple-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Budget Planner
          </h1>
          <p className="text-gray-600 text-lg">
            Track your income and expenses with ease
          </p>
        </header>
        
        <Dashboard />
        
        <Toaster />
      </div>
    </div>
  );
}

export default App;