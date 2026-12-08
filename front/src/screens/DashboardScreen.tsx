import React from "react";
import { Icon } from "../components/Icon";
import { CategoryBadge, CategoryIcon, formatCurrency, SummaryCard } from "../components/DashboardElements";
import NavigationBar, { type AppPage } from "../components/NavigationBar";
import { formatTransactionDate, getTransactionCategory, type Transaction, type TransactionCategory } from "../data/transactions";

const unavailableActionClass = "flex items-center gap-1 text-sm font-medium text-[var(--brand-base)] disabled:cursor-not-allowed";

interface DashboardScreenProps {
  onLogout: () => void;
  onNavigate: (page: AppPage) => void;
  onCreateTransaction: () => void;
  transactions: Transaction[];
  categories: TransactionCategory[];
  profileName: string;
}

function DashboardScreen({ onLogout, onNavigate, onCreateTransaction, transactions, categories, profileName }: DashboardScreenProps) {
  const recentTransactions = [...transactions].sort((first, second) => second.date.localeCompare(first.date)).slice(0, 5);
  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const monthlyTransactions = transactions.filter((transaction) => transaction.date.startsWith(currentMonth));
  const sumCents = (entries: Transaction[]) => entries.reduce((sum, transaction) => sum + Math.round(transaction.amount * 100), 0) / 100;
  const dashboardTotals = [
    { label: "Saldo total", amount: sumCents(transactions), icon: "wallet", iconColor: "text-[var(--purple-base)]" },
    { label: "Receitas do mês", amount: sumCents(monthlyTransactions.filter((transaction) => transaction.amount > 0)), icon: "circle-arrow-up", iconColor: "text-[var(--brand-base)]" },
    { label: "Despesas do mês", amount: Math.abs(sumCents(monthlyTransactions.filter((transaction) => transaction.amount < 0))), icon: "circle-arrow-down", iconColor: "text-[var(--red-base)]" },
  ];
  const categorySummaries = categories.map((category) => {
    const categoryTransactions = transactions.filter((transaction) => transaction.categoryId === category.id);
    return { ...category, count: categoryTransactions.length, amount: categoryTransactions.reduce((sum, transaction) => sum + Math.round(Math.abs(transaction.amount) * 100), 0) / 100 };
  }).filter((category) => category.count > 0).slice(0, 5);

  return (
    <div className="min-h-screen bg-[var(--gray-100)] text-[var(--gray-800)]">
      <NavigationBar onLogout={onLogout} activePage="dashboard" onNavigate={onNavigate} profileName={profileName} />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
        <h1 className="sr-only">Dashboard</h1>
        <section aria-label="Resumo financeiro" className="grid gap-4 md:grid-cols-3 md:gap-6">
          {dashboardTotals.map((total) => (
            <SummaryCard key={total.label} label={total.label} amount={total.amount} iconName={total.icon} iconColor={total.iconColor} />
          ))}
        </section>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
          <section className="overflow-hidden rounded-lg border border-[var(--gray-200)] bg-white" aria-labelledby="recent-transactions-title">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--gray-200)] px-6 py-5">
              <h2 id="recent-transactions-title" className="text-xs font-medium uppercase text-[var(--gray-500)]">Transações recentes</h2>
              <button type="button" onClick={() => onNavigate("transactions")} className={unavailableActionClass}>Ver todas <Icon name="chevron-right" /></button>
            </div>
            <ul>
              {recentTransactions.map((transaction) => (
                <li key={transaction.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--gray-200)] px-6 py-4 sm:flex-nowrap">
                  <CategoryIcon iconName={getTransactionCategory(transaction.categoryId, categories).icon} color={getTransactionCategory(transaction.categoryId, categories).color} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{transaction.description}</p>
                    <p className="mt-1 text-xs text-[var(--gray-500)]">{formatTransactionDate(transaction.date)}</p>
                  </div>
                  <div className="order-3 ml-14 sm:order-none sm:ml-0"><CategoryBadge name={transaction.category} color={getTransactionCategory(transaction.categoryId, categories).color} /></div>
                  <div className="ml-auto flex shrink-0 items-center gap-2 text-sm font-semibold">
                    {transaction.amount > 0 ? "+" : "-"} {formatCurrency(Math.abs(transaction.amount))}
                    <span className={transaction.amount > 0 ? "text-[var(--brand-base)]" : "text-[var(--red-base)]"}><Icon name={transaction.amount > 0 ? "circle-arrow-up" : "circle-arrow-down"} /></span>
                  </div>
                </li>
              ))}
            </ul>
            {recentTransactions.length === 0 && <p className="px-6 py-6 text-sm text-[var(--gray-500)]">Nenhuma transação cadastrada.</p>}
            <button type="button" onClick={onCreateTransaction} className={`${unavailableActionClass} h-14 w-full justify-center`}><Icon name="plus" /> Nova transação</button>
          </section>
          <section className="overflow-hidden rounded-lg border border-[var(--gray-200)] bg-white" aria-labelledby="categories-title">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--gray-200)] px-6 py-5">
              <h2 id="categories-title" className="text-xs font-medium uppercase text-[var(--gray-500)]">Categorias</h2>
              <button type="button" onClick={() => onNavigate("categories")} className={unavailableActionClass}>Gerenciar <Icon name="chevron-right" /></button>
            </div>
            <ul className="space-y-4 p-6">
              {categorySummaries.map((category) => (
                <li key={category.name} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs">
                  <CategoryBadge name={category.name} color={category.color} />
                  <div className="ml-auto flex items-center gap-4">
                    <span className="text-[var(--gray-500)]">{category.count} {category.count === 1 ? "item" : "itens"}</span>
                    <span className="font-semibold text-[var(--gray-800)]">{formatCurrency(category.amount)}</span>
                  </div>
                </li>
              ))}
            </ul>
            {categorySummaries.length === 0 && <p className="px-6 pb-6 text-sm text-[var(--gray-500)]">Nenhuma categoria com transações.</p>}
          </section>
        </div>
      </main>
    </div>
  );
}

export default DashboardScreen;