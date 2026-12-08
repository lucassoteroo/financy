import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import type { Transaction, TransactionCategory } from "../data/transactions";
import { getRequestErrorMessage, type TransactionInput } from "../services/graphql";

interface TransactionModalProps {
  transaction?: Transaction;
  categories: TransactionCategory[];
  onClose: () => void;
  onNavigateToCategories: () => void;
  onSave: (transaction: TransactionInput) => Promise<void>;
}

const inputClass = "h-12 w-full rounded-md border border-[var(--gray-300)] bg-white px-3 text-sm text-[var(--gray-800)] outline-none placeholder:text-[var(--gray-400)] focus:border-[var(--brand-base)] focus:ring-2 focus:ring-[var(--brand-base)]/15";

function TransactionModal({ transaction, categories, onClose, onNavigateToCategories, onSave }: TransactionModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isIncome, setIsIncome] = useState(transaction ? transaction.amount > 0 : false);
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [date, setDate] = useState(transaction?.date ?? "");
  const [amount, setAmount] = useState(transaction ? String(Math.abs(transaction.amount)) : "");
  const [category, setCategory] = useState(transaction?.categoryId ?? "");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLInputElement>("#transaction-description")?.focus();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  async function submitTransaction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const transactionAmount = Number(amount);

    if (!description.trim() || !date || !category || !Number.isFinite(transactionAmount) || transactionAmount <= 0) {
      setErrorMessage("Preencha todos os campos com um valor maior que zero.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    try {
      await onSave({ description: description.trim(), date, categoryId: category, amount: isIncome ? transactionAmount : -transactionAmount });
    } catch (error) {
      setErrorMessage(getRequestErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <dialog ref={dialogRef} onCancel={(event) => { event.preventDefault(); if (!isSaving) onClose(); }} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); if (!isSaving) onClose(); } }} aria-labelledby="transaction-modal-title" className="m-auto max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-[448px] overflow-y-auto rounded-lg bg-white p-6 text-[var(--gray-800)] shadow-xl backdrop:bg-black/40">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="transaction-modal-title" className="text-lg font-semibold">{transaction ? "Editar transação" : "Nova transação"}</h2>
          <p className="mt-1 text-sm text-[var(--gray-600)]">Registre sua despesa ou receita</p>
        </div>
        <button type="button" onClick={onClose} disabled={isSaving} aria-label="Fechar" title="Fechar" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--gray-300)] text-[var(--gray-600)] hover:bg-[var(--gray-100)] disabled:opacity-60"><Icon name="x" /></button>
      </div>
      <form onSubmit={submitTransaction} className="mt-6 space-y-5">
        <div role="group" aria-label="Tipo de transação" className="grid grid-cols-2 gap-2 rounded-lg border border-[var(--gray-200)] p-2">
          <button type="button" aria-pressed={!isIncome} onClick={() => setIsIncome(false)} className={`flex h-11 items-center justify-center gap-2 rounded-md text-sm font-medium ${!isIncome ? "border border-[var(--red-base)] bg-[var(--gray-100)] text-[var(--gray-800)]" : "text-[var(--gray-500)]"}`}><span className={!isIncome ? "text-[var(--red-base)]" : ""}><Icon name="circle-arrow-down" /></span>Despesa</button>
          <button type="button" aria-pressed={isIncome} onClick={() => setIsIncome(true)} className={`flex h-11 items-center justify-center gap-2 rounded-md text-sm font-medium ${isIncome ? "border border-[var(--green-base)] bg-[var(--gray-100)] text-[var(--gray-800)]" : "text-[var(--gray-500)]"}`}><span className={isIncome ? "text-[var(--green-base)]" : ""}><Icon name="circle-arrow-up" /></span>Receita</button>
        </div>
        <div className="space-y-2">
          <label htmlFor="transaction-description" className="block text-sm font-medium text-[var(--gray-700)]">Descrição</label>
          <input id="transaction-description" className={inputClass} value={description} onChange={(event) => setDescription(event.currentTarget.value)} placeholder="Ex. Almoço no restaurante" required autoFocus />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="transaction-date" className="block text-sm font-medium text-[var(--gray-700)]">Data</label>
            <input id="transaction-date" type="date" className={inputClass} value={date} onChange={(event) => setDate(event.currentTarget.value)} required />
          </div>
          <div className="space-y-2">
            <label htmlFor="transaction-amount" className="block text-sm font-medium text-[var(--gray-700)]">Valor</label>
            <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm">R$</span><input id="transaction-amount" type="number" min="0.01" step="0.01" inputMode="decimal" className={`${inputClass} pl-10`} value={amount} onChange={(event) => setAmount(event.currentTarget.value)} placeholder="0,00" required /></div>
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="transaction-category" className="block text-sm font-medium text-[var(--gray-700)]">Categoria</label>
          <select id="transaction-category" className={inputClass} value={category} onChange={(event) => setCategory(event.currentTarget.value)} required>
            <option value="">Selecione</option>
            {categories.map((transactionCategory) => <option key={transactionCategory.id} value={transactionCategory.id}>{transactionCategory.name}</option>)}
          </select>
          {categories.length === 0 && <p className="text-xs text-[var(--gray-600)]">Nenhuma categoria cadastrada. <button type="button" onClick={onNavigateToCategories} className="font-medium text-[var(--brand-base)] underline">Criar categoria</button></p>}
        </div>
        {errorMessage && <p role="alert" className="text-sm text-[var(--red-base)]">{errorMessage}</p>}
        <button type="submit" disabled={isSaving || categories.length === 0} className="h-12 w-full rounded-md bg-[var(--brand-base)] text-sm font-medium text-white hover:bg-[var(--brand-dark)] disabled:opacity-60">{isSaving ? "Salvando..." : "Salvar"}</button>
      </form>
    </dialog>
  );
}

export default TransactionModal;