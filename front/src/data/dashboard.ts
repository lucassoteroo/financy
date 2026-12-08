export type DashboardColor = "green" | "blue" | "purple" | "orange" | "pink" | "yellow";

export interface DashboardCategory {
  name: string;
  count: number;
  amount: number;
  color: DashboardColor;
}

export const dashboardTotals = [
  { label: "Saldo total", amount: 12847.32, icon: "wallet", iconColor: "text-[var(--purple-base)]" },
  { label: "Receitas do mês", amount: 4250, icon: "circle-arrow-up", iconColor: "text-[var(--brand-base)]" },
  { label: "Despesas do mês", amount: 2180.45, icon: "circle-arrow-down", iconColor: "text-[var(--red-base)]" },
];

export const dashboardCategories: DashboardCategory[] = [
  { name: "Alimentação", count: 12, amount: 542.3, color: "blue" },
  { name: "Transporte", count: 8, amount: 385.5, color: "purple" },
  { name: "Mercado", count: 3, amount: 298.75, color: "orange" },
  { name: "Entretenimento", count: 2, amount: 186.2, color: "pink" },
  { name: "Utilidades", count: 7, amount: 245.8, color: "yellow" },
];