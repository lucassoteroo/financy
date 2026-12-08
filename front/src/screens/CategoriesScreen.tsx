import React, { useState } from "react";
import NavigationBar, { type AppPage } from "../components/NavigationBar";
import CategoryModal from "../components/CategoryModal";
import { CategoryBadge, CategoryIcon } from "../components/DashboardElements";
import { Icon } from "../components/Icon";
import type { Transaction, TransactionCategory } from "../data/transactions";
import { getRequestErrorMessage, type CategoryInput } from "../services/graphql";

interface CategoriesScreenProps {
  onLogout: () => void;
  onNavigate: (page: AppPage) => void;
  categories: TransactionCategory[];
  transactions: Transaction[];
  onSaveCategory: (category: CategoryInput, id?: string) => Promise<void>;
  onDeleteCategory: (categoryId: string) => Promise<void>;
  profileName: string;
}

const iconButtonClass = "flex h-8 w-8 items-center justify-center rounded-md border border-[var(--gray-300)] hover:bg-[var(--gray-100)] focus-visible:outline-2 focus-visible:outline-[var(--brand-base)]";

function CategoriesScreen({ onLogout, onNavigate, categories, transactions, onSaveCategory, onDeleteCategory, profileName }: CategoriesScreenProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<TransactionCategory>();
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const categoryCounts = categories.map((category) => ({ category, count: transactions.filter((transaction) => transaction.categoryId === category.id).length }));
  const mostUsedCategory = categoryCounts.reduce<typeof categoryCounts[number] | undefined>((mostUsed, current) => !mostUsed || current.count > mostUsed.count ? current : mostUsed, undefined);

  function openNewCategory() {
    setEditingCategory(undefined);
    setFeedbackMessage("");
    setIsModalOpen(true);
  }

  function openCategoryEditor(category: TransactionCategory) {
    setEditingCategory(category);
    setFeedbackMessage("");
    setIsModalOpen(true);
  }

  async function saveCategory(category: CategoryInput) {
    await onSaveCategory(category, editingCategory?.id);
    setIsModalOpen(false);
  }

  async function deleteCategory(category: TransactionCategory, count: number) {
    if (count > 0) {
      setFeedbackMessage(`Não é possível excluir "${category.name}" porque há transações vinculadas.`);
      return;
    }
    if (window.confirm(`Excluir a categoria "${category.name}"?`)) {
      try {
        await onDeleteCategory(category.id);
        setFeedbackMessage("");
      } catch (error) {
        setFeedbackMessage(getRequestErrorMessage(error));
      }
    }
  }

  return (
    <div className="min-h-screen bg-[var(--gray-100)] text-[var(--gray-800)]">
      <NavigationBar onLogout={onLogout} activePage="categories" onNavigate={onNavigate} profileName={profileName} />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-xl font-bold">Categorias</h1><p className="mt-1 text-sm text-[var(--gray-600)]">Organize suas transações por categorias</p></div>
          <button type="button" onClick={openNewCategory} className="flex h-10 items-center gap-2 rounded-md bg-[var(--brand-base)] px-4 text-sm font-medium text-white hover:bg-[var(--brand-dark)]"><Icon name="plus" /> Nova categoria</button>
        </div>
        <section aria-label="Resumo de categorias" className="grid gap-4 md:grid-cols-3 md:gap-6">
          <article className="flex items-start gap-4 rounded-lg border border-[var(--gray-200)] bg-white p-6"><span className="mt-1 text-[var(--gray-600)]"><Icon name="tag" className="h-5 w-5" /></span><div><p className="text-2xl font-bold">{categories.length}</p><h2 className="mt-1 text-xs font-medium uppercase text-[var(--gray-500)]">Total de categorias</h2></div></article>
          <article className="flex items-start gap-4 rounded-lg border border-[var(--gray-200)] bg-white p-6"><span className="mt-1 text-[var(--purple-base)]"><Icon name="arrow-up-down" className="h-5 w-5" /></span><div><p className="text-2xl font-bold">{transactions.length}</p><h2 className="mt-1 text-xs font-medium uppercase text-[var(--gray-500)]">Total de transações</h2></div></article>
          <article className="flex min-w-0 items-start gap-4 rounded-lg border border-[var(--gray-200)] bg-white p-6"><span className="mt-1 text-[var(--blue-base)]"><Icon name={mostUsedCategory?.count ? mostUsedCategory.category.icon : "tag"} className="h-5 w-5" /></span><div className="min-w-0"><p className="break-words text-xl font-bold">{mostUsedCategory?.count ? mostUsedCategory.category.name : "Nenhuma"}</p><h2 className="mt-1 text-xs font-medium uppercase text-[var(--gray-500)]">Categoria mais utilizada</h2></div></article>
        </section>
        {feedbackMessage && <p role="alert" className="mt-6 rounded-md border border-[var(--red-light)] bg-[var(--red-light)] px-4 py-3 text-sm text-[var(--red-dark)]">{feedbackMessage}</p>}
        <section aria-label="Lista de categorias" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryCounts.map(({ category, count }) => (
            <article key={category.id} className="flex min-h-[190px] min-w-0 flex-col rounded-lg border border-[var(--gray-200)] bg-white p-5">
              <div className="flex items-start justify-between gap-3"><CategoryIcon iconName={category.icon} color={category.color} /><div className="flex gap-2"><button type="button" onClick={() => deleteCategory(category, count)} aria-label={`Excluir ${category.name}`} title="Excluir" className={`${iconButtonClass} text-[var(--red-base)]`}><Icon name="trash" /></button><button type="button" onClick={() => openCategoryEditor(category)} aria-label={`Editar ${category.name}`} title="Editar" className={`${iconButtonClass} text-[var(--gray-600)]`}><Icon name="square-pen" /></button></div></div>
              <h2 className="mt-4 break-words text-sm font-semibold">{category.name}</h2>
              {category.description && <p className="mt-1 break-words text-xs leading-5 text-[var(--gray-600)]">{category.description}</p>}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5"><CategoryBadge name={category.name} color={category.color} /><span className="text-xs text-[var(--gray-500)]">{count} {count === 1 ? "item" : "itens"}</span></div>
            </article>
          ))}
        </section>
        {categories.length === 0 && <p className="mt-8 text-center text-sm text-[var(--gray-500)]">Nenhuma categoria cadastrada.</p>}
      </main>
      {isModalOpen && <CategoryModal category={editingCategory} categories={categories} onClose={() => setIsModalOpen(false)} onSave={saveCategory} />}
    </div>
  );
}

export default CategoriesScreen;