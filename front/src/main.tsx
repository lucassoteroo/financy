import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom/client";
import AuthenticationScreen from "./screens/AuthenticationScreen";
import DashboardScreen from "./screens/DashboardScreen";
import TransactionsScreen from "./screens/TransactionsScreen";
import CategoriesScreen from "./screens/CategoriesScreen";
import ProfileScreen from "./screens/ProfileScreen";
import type { AppPage } from "./components/NavigationBar";
import type { Transaction, TransactionCategory } from "./data/transactions";
import {
  getRequestErrorMessage, hasSession, isUnauthenticated, loadAccount, loginUser, registerUser,
  removeCategory, removeTransaction, saveCategory, saveTransaction, setSessionToken, updateProfile,
  type ApiCategory, type ApiTransaction, type ApiUser, type CategoryInput, type TransactionInput,
} from "./services/graphql";

function mapCategory(category: ApiCategory): TransactionCategory {
  return { ...category, description: category.description ?? "" };
}

function mapTransaction(transaction: ApiTransaction): Transaction {
  return { id: transaction.id, description: transaction.description, date: transaction.date, amount: transaction.amount, categoryId: transaction.category.id, category: transaction.category.name };
}

function Application() {
  const [status, setStatus] = useState<"anonymous" | "loading" | "ready" | "error">(() => hasSession() ? "loading" : "anonymous");
  const [activePage, setActivePage] = useState<AppPage>("dashboard");
  const [openNewTransaction, setOpenNewTransaction] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [profile, setProfile] = useState<ApiUser | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const sessionVersion = useRef(0);

  function logout() {
    sessionVersion.current += 1;
    setSessionToken(null);
    setProfile(null);
    setTransactions([]);
    setCategories([]);
    setErrorMessage("");
    setStatus("anonymous");
    setActivePage("dashboard");
    setOpenNewTransaction(false);
  }

  async function loadCurrentAccount(version: number) {
    try {
      const account = await loadAccount();
      if (version !== sessionVersion.current) return;
      setProfile(account.me);
      setCategories(account.categories.map(mapCategory));
      setTransactions(account.transactions.map(mapTransaction));
      setErrorMessage("");
      setStatus("ready");
    } catch (error) {
      if (version !== sessionVersion.current) return;
      if (isUnauthenticated(error)) {
        logout();
        setErrorMessage("Sua sessão expirou. Faça login novamente.");
      } else {
        setErrorMessage(getRequestErrorMessage(error));
        setStatus("error");
      }
    }
  }

  useEffect(() => {
    if (!hasSession()) return;
    const version = ++sessionVersion.current;
    void loadCurrentAccount(version);
    return () => { if (sessionVersion.current === version) sessionVersion.current += 1; };
  }, []);

  async function authenticate(email: string, password: string, name?: string) {
    const authentication = name !== undefined ? await registerUser(name, email, password) : await loginUser(email, password);
    setSessionToken(authentication.token);
    setStatus("loading");
    setErrorMessage("");
    await loadCurrentAccount(++sessionVersion.current);
  }

  function navigateToPage(page: AppPage) {
    setOpenNewTransaction(false);
    setActivePage(page);
  }

  function openTransactionCreation() {
    setOpenNewTransaction(true);
    setActivePage("transactions");
  }

  function rethrowOperationError(error: unknown, version: number): never {
    if (version === sessionVersion.current && isUnauthenticated(error)) {
      logout();
      setErrorMessage("Sua sessão expirou. Faça login novamente.");
    }
    throw error;
  }

  async function persistCategory(input: CategoryInput, id?: string) {
    const version = sessionVersion.current;
    try {
      const category = mapCategory(await saveCategory(input, id));
      if (version !== sessionVersion.current) return;
      setCategories((existingCategories) => id ? existingCategories.map((existing) => existing.id === id ? category : existing) : [...existingCategories, category]);
      if (id) setTransactions((existingTransactions) => existingTransactions.map((transaction) => transaction.categoryId === id ? { ...transaction, category: category.name } : transaction));
    } catch (error) {
      rethrowOperationError(error, version);
    }
  }

  async function deleteCategory(id: string) {
    const version = sessionVersion.current;
    try {
      await removeCategory(id);
      if (version === sessionVersion.current) setCategories((existingCategories) => existingCategories.filter((category) => category.id !== id));
    } catch (error) {
      rethrowOperationError(error, version);
    }
  }

  async function persistTransaction(input: TransactionInput, id?: string) {
    const version = sessionVersion.current;
    try {
      const transaction = mapTransaction(await saveTransaction(input, id));
      if (version !== sessionVersion.current) return;
      setTransactions((existingTransactions) => id ? existingTransactions.map((existing) => existing.id === id ? transaction : existing) : [...existingTransactions, transaction]);
    } catch (error) {
      rethrowOperationError(error, version);
    }
  }

  async function deleteTransaction(id: string) {
    const version = sessionVersion.current;
    try {
      await removeTransaction(id);
      if (version === sessionVersion.current) setTransactions((existingTransactions) => existingTransactions.filter((transaction) => transaction.id !== id));
    } catch (error) {
      rethrowOperationError(error, version);
    }
  }

  async function saveProfileName(name: string) {
    const version = sessionVersion.current;
    try {
      const updatedProfile = await updateProfile(name);
      if (version === sessionVersion.current) setProfile(updatedProfile);
    } catch (error) {
      rethrowOperationError(error, version);
    }
  }

  if (status === "anonymous") return <AuthenticationScreen onAuthenticate={authenticate} initialError={errorMessage} />;
  if (status === "loading") return <main className="flex min-h-screen items-center justify-center bg-[var(--gray-100)] text-sm text-[var(--gray-600)]" role="status">Carregando...</main>;
  if (status === "error" || !profile) return <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--gray-100)] px-4 text-center"><p role="alert" className="text-sm text-[var(--red-base)]">{errorMessage || "Não foi possível carregar sua conta."}</p><button type="button" className="rounded-md bg-[var(--brand-base)] px-4 py-2 text-sm text-white" onClick={() => { setStatus("loading"); void loadCurrentAccount(++sessionVersion.current); }}>Tentar novamente</button><button type="button" onClick={logout} className="text-sm text-[var(--gray-700)]">Sair</button></main>;

  if (activePage === "dashboard") return <DashboardScreen onLogout={logout} onNavigate={navigateToPage} onCreateTransaction={openTransactionCreation} transactions={transactions} categories={categories} profileName={profile.name} />;
  if (activePage === "transactions") return <TransactionsScreen onLogout={logout} onNavigate={navigateToPage} transactions={transactions} categories={categories} onSaveTransaction={persistTransaction} onDeleteTransaction={deleteTransaction} initiallyOpen={openNewTransaction} profileName={profile.name} />;
  if (activePage === "categories") return <CategoriesScreen onLogout={logout} onNavigate={navigateToPage} categories={categories} transactions={transactions} onSaveCategory={persistCategory} onDeleteCategory={deleteCategory} profileName={profile.name} />;
  return <ProfileScreen name={profile.name} email={profile.email} onSaveName={saveProfileName} onLogout={logout} onNavigate={navigateToPage} />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Application />
  </React.StrictMode>,
);