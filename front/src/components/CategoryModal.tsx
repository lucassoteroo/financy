import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import type { DashboardColor } from "../data/dashboard";
import type { TransactionCategory } from "../data/transactions";
import { getRequestErrorMessage, type CategoryInput } from "../services/graphql";

const categoryIcons = [
  { name: "briefcase-business", label: "Trabalho" },
  { name: "car-front", label: "Transporte" },
  { name: "heart-pulse", label: "Saúde" },
  { name: "piggy-bank", label: "Investimento" },
  { name: "shopping-cart", label: "Compras" },
  { name: "ticket", label: "Ingresso" },
  { name: "gift", label: "Presente" },
  { name: "utensils", label: "Alimentação" },
  { name: "paw-print", label: "Animais" },
  { name: "house", label: "Casa" },
  { name: "baggage-claim", label: "Viagem" },
  { name: "dumbbell", label: "Exercício" },
  { name: "book-open", label: "Educação" },
  { name: "tool-case", label: "Ferramentas" },
  { name: "mailbox", label: "Correio" },
  { name: "receipt-text", label: "Conta" },
];

const categoryColors: { name: DashboardColor; label: string; className: string }[] = [
  { name: "green", label: "Verde", className: "bg-[var(--green-base)]" },
  { name: "blue", label: "Azul", className: "bg-[var(--blue-base)]" },
  { name: "purple", label: "Roxo", className: "bg-[var(--purple-base)]" },
  { name: "pink", label: "Rosa", className: "bg-[var(--pink-base)]" },
  { name: "red", label: "Vermelho", className: "bg-[var(--red-base)]" },
  { name: "orange", label: "Laranja", className: "bg-[var(--orange-base)]" },
  { name: "yellow", label: "Amarelo", className: "bg-[var(--yellow-base)]" },
];

interface CategoryModalProps {
  category?: TransactionCategory;
  categories: TransactionCategory[];
  onClose: () => void;
  onSave: (category: CategoryInput) => Promise<void>;
}

const inputClass = "h-11 w-full rounded-md border border-[var(--gray-300)] bg-white px-3 text-sm text-[var(--gray-800)] outline-none placeholder:text-[var(--gray-400)] focus:border-[var(--brand-base)] focus:ring-2 focus:ring-[var(--brand-base)]/15";

function CategoryModal({ category, categories, onClose, onSave }: CategoryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [icon, setIcon] = useState(category?.icon ?? categoryIcons[0].name);
  const [color, setColor] = useState<DashboardColor>(category?.color ?? "green");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLInputElement>("#category-name")?.focus();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  async function submitCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const categoryName = name.trim();
    if (!categoryName) {
      setErrorMessage("Informe o título da categoria.");
      return;
    }
    if (categories.some((existingCategory) => existingCategory.id !== category?.id && existingCategory.name.toLocaleLowerCase("pt-BR") === categoryName.toLocaleLowerCase("pt-BR"))) {
      setErrorMessage("Já existe uma categoria com esse título.");
      return;
    }
    setIsSaving(true);
    setErrorMessage("");
    try {
      await onSave({ name: categoryName, description: description.trim(), icon, color });
    } catch (error) {
      setErrorMessage(getRequestErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <dialog ref={dialogRef} onCancel={(event) => { event.preventDefault(); if (!isSaving) onClose(); }} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); if (!isSaving) onClose(); } }} aria-labelledby="category-modal-title" className="m-auto max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-[448px] overflow-y-auto rounded-lg bg-white p-6 text-[var(--gray-800)] shadow-xl backdrop:bg-black/40">
      <div className="flex items-start justify-between gap-4">
        <div><h2 id="category-modal-title" className="text-lg font-semibold">{category ? "Editar categoria" : "Nova categoria"}</h2><p className="mt-1 text-sm text-[var(--gray-600)]">Organize suas transações com categorias</p></div>
        <button type="button" onClick={onClose} disabled={isSaving} aria-label="Fechar" title="Fechar" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--gray-300)] text-[var(--gray-600)] hover:bg-[var(--gray-100)] disabled:opacity-60"><Icon name="x" /></button>
      </div>
      <form onSubmit={submitCategory} className="mt-6 space-y-5">
        <div className="space-y-2"><label htmlFor="category-name" className="block text-sm font-medium text-[var(--gray-700)]">Título</label><input id="category-name" className={inputClass} value={name} onChange={(event) => setName(event.currentTarget.value)} placeholder="Ex. Alimentação" maxLength={60} required /></div>
        <div className="space-y-2"><label htmlFor="category-description" className="block text-sm font-medium text-[var(--gray-700)]">Descrição</label><input id="category-description" className={inputClass} value={description} onChange={(event) => setDescription(event.currentTarget.value)} placeholder="Descrição da categoria" maxLength={150} /><p className="text-xs text-[var(--gray-500)]">Opcional</p></div>
        <fieldset><legend className="mb-2 text-sm font-medium text-[var(--gray-700)]">Ícone</legend><div className="grid grid-cols-6 gap-2 min-[420px]:grid-cols-8">{categoryIcons.map((categoryIcon) => <button key={categoryIcon.name} type="button" aria-label={categoryIcon.label} aria-pressed={icon === categoryIcon.name} title={categoryIcon.label} onClick={() => setIcon(categoryIcon.name)} className={`flex h-10 w-full items-center justify-center rounded-md border text-[var(--gray-600)] hover:bg-[var(--gray-100)] ${icon === categoryIcon.name ? "border-[var(--brand-base)] bg-[var(--green-light)]" : "border-[var(--gray-300)]"}`}><Icon name={categoryIcon.name} /></button>)}</div></fieldset>
        <fieldset><legend className="mb-2 text-sm font-medium text-[var(--gray-700)]">Cor</legend><div className="grid grid-cols-7 gap-2">{categoryColors.map((categoryColor) => <button key={categoryColor.name} type="button" aria-label={categoryColor.label} aria-pressed={color === categoryColor.name} title={categoryColor.label} onClick={() => setColor(categoryColor.name)} className={`flex h-8 items-center justify-center rounded border p-1 ${color === categoryColor.name ? "border-[var(--brand-base)]" : "border-[var(--gray-300)]"}`}><span className={`h-full w-full rounded-sm ${categoryColor.className}`} /></button>)}</div></fieldset>
        {errorMessage && <p role="alert" className="text-sm text-[var(--red-base)]">{errorMessage}</p>}
        <button type="submit" disabled={isSaving} className="h-12 w-full rounded-md bg-[var(--brand-base)] text-sm font-medium text-white hover:bg-[var(--brand-dark)] disabled:opacity-60">{isSaving ? "Salvando..." : "Salvar"}</button>
      </form>
    </dialog>
  );
}

export default CategoryModal;