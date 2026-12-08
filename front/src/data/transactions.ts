import type { DashboardColor } from "./dashboard";

export interface Transaction {
  id: string;
  description: string;
  date: string;
  category: string;
  categoryId: string;
  amount: number;
}

export interface TransactionCategory {
  id: string;
  name: string;
  description: string;
  color: DashboardColor;
  icon: string;
}

export function getTransactionCategory(categoryId: string, categories: TransactionCategory[]): TransactionCategory {
  return categories.find((category) => category.id === categoryId)
    ?? { id: categoryId, name: "Categoria indisponível", description: "", color: "green", icon: "tag" };
}

export function formatTransactionDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year.slice(-2)}`;
}