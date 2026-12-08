import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import AuthenticationScreen from "./screens/AuthenticationScreen";
import DashboardScreen from "./screens/DashboardScreen";
import TransactionsScreen from "./screens/TransactionsScreen";
import CategoriesScreen from "./screens/CategoriesScreen";
import ProfileScreen from "./screens/ProfileScreen";
import type { AppPage } from "./components/NavigationBar";
import { initialTransactions, transactionCategories, type Transaction, type TransactionCategory } from "./data/transactions";

function Application() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activePage, setActivePage] = useState<AppPage>("dashboard");
  const [openNewTransaction, setOpenNewTransaction] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [categories, setCategories] = useState<TransactionCategory[]>(transactionCategories);
  const [profile, setProfile] = useState({ name: "Conta teste", email: "" });

  function login(email: string) {
    setProfile((currentProfile) => ({ name: currentProfile.email === email ? currentProfile.name : "Conta teste", email }));
    setIsAuthenticated(true);
  }

  function navigateToPage(page: AppPage) {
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

  function saveCategory(category: TransactionCategory, previousName?: string) {
    setCategories((existingCategories) => previousName
      ? existingCategories.map((existingCategory) => existingCategory.name === previousName ? category : existingCategory)
      : [...existingCategories, category]);
    if (previousName && previousName !== category.name) {
      setTransactions((existingTransactions) => existingTransactions.map((transaction) => transaction.category === previousName ? { ...transaction, category: category.name } : transaction));
    }
  }

  function deleteCategory(categoryName: string) {
    setCategories((existingCategories) => existingCategories.filter((category) => category.name !== categoryName));
  }

  if (!isAuthenticated) return <AuthenticationScreen onLogin={login} />;

  if (activePage === "dashboard") return <DashboardScreen onLogout={logout} onNavigate={navigateToPage} onCreateTransaction={openTransactionCreation} transactions={transactions} categories={categories} profileName={profile.name} />;
  if (activePage === "transactions") return <TransactionsScreen onLogout={logout} onNavigate={navigateToPage} transactions={transactions} categories={categories} onTransactionsChange={setTransactions} initiallyOpen={openNewTransaction} profileName={profile.name} />;
  if (activePage === "categories") return <CategoriesScreen onLogout={logout} onNavigate={navigateToPage} categories={categories} transactions={transactions} onSaveCategory={saveCategory} onDeleteCategory={deleteCategory} profileName={profile.name} />;
  return <ProfileScreen name={profile.name} email={profile.email} onSaveName={(name) => setProfile((currentProfile) => ({ ...currentProfile, name }))} onLogout={logout} onNavigate={navigateToPage} />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Application />
  </React.StrictMode>,
);