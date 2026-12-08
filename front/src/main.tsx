import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import AuthenticationScreen from "./screens/AuthenticationScreen";
import DashboardScreen from "./screens/DashboardScreen";
import TransactionsScreen from "./screens/TransactionsScreen";
import { initialTransactions, type Transaction } from "./data/transactions";

function Application() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activePage, setActivePage] = useState<"dashboard" | "transactions">("dashboard");
  const [openNewTransaction, setOpenNewTransaction] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  function navigateToPage(page: "dashboard" | "transactions") {
    setOpenNewTransaction(false);
    setActivePage(page);
  }

  function openTransactionCreation() {
    setOpenNewTransaction(true);
    setActivePage("transactions");
  }

  function logout() {
    setIsAuthenticated(false);
    setActivePage("dashboard");
    setOpenNewTransaction(false);
  }

  if (!isAuthenticated) return <AuthenticationScreen onLogin={() => setIsAuthenticated(true)} />;

  return activePage === "dashboard"
    ? <DashboardScreen onLogout={logout} onNavigate={navigateToPage} onCreateTransaction={openTransactionCreation} transactions={transactions} />
    : <TransactionsScreen onLogout={logout} onNavigate={navigateToPage} transactions={transactions} onTransactionsChange={setTransactions} initiallyOpen={openNewTransaction} />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Application />
  </React.StrictMode>,
);