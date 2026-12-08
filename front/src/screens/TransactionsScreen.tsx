import React, { useState } from "react";
import NavigationBar, { type AppPage } from "../components/NavigationBar";
import TransactionModal from "../components/TransactionModal";
import { CategoryBadge, CategoryIcon, formatCurrency } from "../components/DashboardElements";
import { Icon } from "../components/Icon";
import { formatTransactionDate, getTransactionCategory, type Transaction, type TransactionCategory } from "../data/transactions";
import { getRequestErrorMessage, type TransactionInput } from "../services/graphql";

interface TransactionsScreenProps {
  onLogout: () => void;
  onNavigate: (page: AppPage) => void;
  transactions: Transaction[];
  categories: TransactionCategory[];
  onSaveTransaction: (transaction: TransactionInput, id?: string) => Promise<void>;
  onDeleteTransaction: (transactionId: string) => Promise<void>;
  initiallyOpen: boolean;
  profileName: string;
}

const filterClass = "h-10 w-full rounded-md border border-[var(--gray-300)] bg-white px-3 text-sm text-[var(--gray-700)] outline-none focus:border-[var(--brand-base)]";
const iconButtonClass = "flex h-8 w-8 items-center justify-center rounded-md border border-[var(--gray-300)] hover:bg-[var(--gray-100)] focus-visible:outline-2 focus-visible:outline-[var(--brand-base)]";
const pageSize = 10;

function formatMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const label = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(new Date(year, monthNumber - 1, 1));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function TransactionsScreen({ onLogout, onNavigate, transactions, categories, onSaveTransaction, onDeleteTransaction, initiallyOpen, profileName }: TransactionsScreenProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(initiallyOpen);
  const [editingTransaction, setEditingTransaction] = useState<Transaction>();
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const availableMonths = [...new Set(transactions.map((transaction) => transaction.date.slice(0, 7)))].sort().reverse();
  const filteredTransactions = transactions
    .filter((transaction) => transaction.description.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR")))
    .filter((transaction) => typeFilter === "all" || (typeFilter === "income" ? transaction.amount > 0 : transaction.amount < 0))
    .filter((transaction) => categoryFilter === "all" || transaction.categoryId === categoryFilter)
    .filter((transaction) => monthFilter === "all" || transaction.date.startsWith(monthFilter))
    .sort((first, second) => second.date.localeCompare(first.date));
  const pageCount = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageTransactions = filteredTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function openNewTransaction() {
    setEditingTransaction(undefined);
    setIsModalOpen(true);
  }

  function openTransactionEditor(transaction: Transaction) {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  }

  async function saveTransaction(transaction: TransactionInput) {
    await onSaveTransaction(transaction, editingTransaction?.id);
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setMonthFilter(transaction.date.slice(0, 7));
    setPage(1);
    setIsModalOpen(false);
  }

  async function deleteTransaction(transaction: Transaction) {
    if (window.confirm(`Excluir a transação "${transaction.description}"?`)) {
      try {
        await onDeleteTransaction(transaction.id);
        setFeedbackMessage("");
      } catch (error) {
        setFeedbackMessage(getRequestErrorMessage(error));
      }
    }
  }

  return (
    <div className="min-h-screen bg-[var(--gray-100)] text-[var(--gray-800)]">
      <NavigationBar onLogout={onLogout} activePage="transactions" onNavigate={onNavigate} profileName={profileName} />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-xl font-bold">Transações</h1><p className="mt-1 text-sm text-[var(--gray-600)]">Gerencie todas as suas transações financeiras</p></div>
          <button type="button" onClick={openNewTransaction} className="flex h-10 items-center gap-2 rounded-md bg-[var(--brand-base)] px-4 text-sm font-medium text-white hover:bg-[var(--brand-dark)]"><Icon name="plus" /> Nova transação</button>
        </div>
        <section aria-label="Filtros de transações" className="grid gap-4 rounded-lg border border-[var(--gray-200)] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2"><label htmlFor="transaction-search" className="block text-xs font-medium text-[var(--gray-700)]">Buscar</label><div className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gray-400)]"><Icon name="search" /></span><input id="transaction-search" type="search" value={search} onChange={(event) => { setSearch(event.currentTarget.value); setPage(1); }} placeholder="Buscar por descrição" className={`${filterClass} pl-10`} /></div></div>
          <div className="space-y-2"><label htmlFor="transaction-type" className="block text-xs font-medium text-[var(--gray-700)]">Tipo</label><select id="transaction-type" value={typeFilter} onChange={(event) => { setTypeFilter(event.currentTarget.value); setPage(1); }} className={filterClass}><option value="all">Todos</option><option value="income">Entrada</option><option value="expense">Saída</option></select></div>
          <div className="space-y-2"><label htmlFor="category-filter" className="block text-xs font-medium text-[var(--gray-700)]">Categoria</label><select id="category-filter" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.currentTarget.value); setPage(1); }} className={filterClass}><option value="all">Todas</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
          <div className="space-y-2"><label htmlFor="period-filter" className="block text-xs font-medium text-[var(--gray-700)]">Período</label><select id="period-filter" value={monthFilter} onChange={(event) => { setMonthFilter(event.currentTarget.value); setPage(1); }} className={filterClass}><option value="all">Todos os períodos</option>{!availableMonths.includes(monthFilter) && monthFilter !== "all" && <option value={monthFilter}>{formatMonth(monthFilter)}</option>}{availableMonths.map((month) => <option key={month} value={month}>{formatMonth(month)}</option>)}</select></div>
        </section>
        {feedbackMessage && <p role="alert" className="mt-6 rounded-md bg-[var(--red-light)] px-4 py-3 text-sm text-[var(--red-dark)]">{feedbackMessage}</p>}
        <section aria-label="Lista de transações" className="mt-6 overflow-hidden rounded-lg border border-[var(--gray-200)] bg-white">
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[var(--gray-200)] text-xs font-medium uppercase text-[var(--gray-500)]"><tr><th className="px-5 py-4 font-medium">Descrição</th><th className="px-3 py-4 font-medium">Data</th><th className="px-3 py-4 font-medium">Categoria</th><th className="px-3 py-4 font-medium">Tipo</th><th className="px-3 py-4 text-right font-medium">Valor</th><th className="px-5 py-4 text-right font-medium">Ações</th></tr></thead>
            <tbody>{pageTransactions.map((transaction) => {
              const category = getTransactionCategory(transaction.categoryId, categories);
              return <tr key={transaction.id} className="border-b border-[var(--gray-200)] last:border-b-0">
                <td className="px-5 py-3"><div className="flex items-center gap-3"><CategoryIcon iconName={category.icon} color={category.color} /><span className="font-medium">{transaction.description}</span></div></td>
                <td className="whitespace-nowrap px-3 py-3 text-xs text-[var(--gray-500)]">{formatTransactionDate(transaction.date)}</td>
                <td className="px-3 py-3"><CategoryBadge name={transaction.category} color={category.color} /></td>
                <td className="px-3 py-3"><span className={`flex items-center gap-2 text-xs ${transaction.amount > 0 ? "text-[var(--green-dark)]" : "text-[var(--red-base)]"}`}><Icon name={transaction.amount > 0 ? "circle-arrow-up" : "circle-arrow-down"} />{transaction.amount > 0 ? "Entrada" : "Saída"}</span></td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-xs font-semibold">{transaction.amount > 0 ? "+" : "-"} {formatCurrency(Math.abs(transaction.amount))}</td>
                <td className="px-5 py-3"><div className="flex justify-end gap-2"><button type="button" onClick={() => deleteTransaction(transaction)} aria-label={`Excluir ${transaction.description}`} title="Excluir" className={`${iconButtonClass} text-[var(--red-base)]`}><Icon name="trash" /></button><button type="button" onClick={() => openTransactionEditor(transaction)} aria-label={`Editar ${transaction.description}`} title="Editar" className={`${iconButtonClass} text-[var(--gray-600)]`}><Icon name="square-pen" /></button></div></td>
              </tr>;
            })}</tbody>
          </table></div>
          {filteredTransactions.length === 0 && <p className="px-5 py-8 text-center text-sm text-[var(--gray-500)]">Nenhuma transação encontrada.</p>}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--gray-200)] px-5 py-4 text-xs text-[var(--gray-600)]">
            <span>{filteredTransactions.length === 0 ? "0" : (currentPage - 1) * pageSize + 1} a {Math.min(currentPage * pageSize, filteredTransactions.length)} | {filteredTransactions.length} {filteredTransactions.length === 1 ? "resultado" : "resultados"}</span>
            <nav aria-label="Paginação" className="flex items-center gap-2"><button type="button" aria-label="Página anterior" title="Página anterior" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className={`${iconButtonClass} disabled:opacity-40`}><Icon name="chevron-left" /></button>{Array.from({ length: pageCount }, (_, index) => <button key={index + 1} type="button" aria-label={`Página ${index + 1}`} aria-current={currentPage === index + 1 ? "page" : undefined} onClick={() => setPage(index + 1)} className={`${iconButtonClass} ${currentPage === index + 1 ? "border-[var(--brand-base)] bg-[var(--brand-base)] text-white" : ""}`}>{index + 1}</button>)}<button type="button" aria-label="Próxima página" title="Próxima página" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className={`${iconButtonClass} disabled:opacity-40`}><Icon name="chevron-right" /></button></nav>
          </div>
        </section>
      </main>
      {isModalOpen && <TransactionModal transaction={editingTransaction} categories={categories} onClose={() => setIsModalOpen(false)} onNavigateToCategories={() => onNavigate("categories")} onSave={saveTransaction} />}
    </div>
  );
}

export default TransactionsScreen;