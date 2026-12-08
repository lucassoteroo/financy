import type { DashboardColor } from "./dashboard";

export interface Transaction {
  id: string;
  description: string;
  date: string;
  category: string;
  amount: number;
}

export interface TransactionCategory {
  name: string;
  color: DashboardColor;
  icon: string;
}

export const transactionCategories: TransactionCategory[] = [
  { name: "Alimentação", color: "blue", icon: "utensils" },
  { name: "Transporte", color: "purple", icon: "car-front" },
  { name: "Mercado", color: "orange", icon: "shopping-cart" },
  { name: "Investimento", color: "green", icon: "piggy-bank" },
  { name: "Utilidades", color: "yellow", icon: "house" },
  { name: "Salário", color: "green", icon: "briefcase-business" },
  { name: "Receita", color: "green", icon: "briefcase-business" },
  { name: "Entretenimento", color: "pink", icon: "ticket" },
];

export const initialTransactions: Transaction[] = [
  { id: "salary", description: "Pagamento de Salário", date: "2025-12-01", category: "Receita", amount: 4250 },
  { id: "restaurant", description: "Jantar no Restaurante", date: "2025-11-30", category: "Alimentação", amount: -89.5 },
  { id: "fuel", description: "Posto de Gasolina", date: "2025-11-29", category: "Transporte", amount: -100 },
  { id: "groceries", description: "Compras no Mercado", date: "2025-11-28", category: "Mercado", amount: -156.8 },
  { id: "investment", description: "Retorno de Investimento", date: "2025-11-26", category: "Investimento", amount: 340.25 },
  { id: "rent", description: "Aluguel", date: "2025-11-26", category: "Utilidades", amount: -1700 },
  { id: "freelance", description: "Freelance", date: "2025-11-24", category: "Salário", amount: 2500 },
  { id: "dinner", description: "Compras Jantar", date: "2025-11-22", category: "Mercado", amount: -150 },
  { id: "cinema", description: "Cinema", date: "2025-11-18", category: "Entretenimento", amount: -88 },
];

export function getTransactionCategory(categoryName: string): TransactionCategory {
  return transactionCategories.find((category) => category.name === categoryName) ?? transactionCategories[0];
}

export function formatTransactionDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year.slice(-2)}`;
}