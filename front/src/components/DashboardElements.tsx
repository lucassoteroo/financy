import React from "react";
import { Icon } from "./Icon";
import type { DashboardColor } from "../data/dashboard";

const colorClasses: Record<DashboardColor, string> = {
  green: "bg-[var(--green-light)] text-[var(--green-dark)]",
  blue: "bg-[var(--blue-light)] text-[var(--blue-base)]",
  purple: "bg-[var(--purple-light)] text-[var(--purple-base)]",
  orange: "bg-[var(--orange-light)] text-[var(--orange-dark)]",
  pink: "bg-[var(--pink-light)] text-[var(--pink-base)]",
  yellow: "bg-[var(--yellow-light)] text-[var(--yellow-dark)]",
  red: "bg-[var(--red-light)] text-[var(--red-base)]",
};

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(amount);
}

export function CategoryBadge({ name, color }: { name: string; color: DashboardColor }) {
  return (
    <span className={`inline-flex max-w-full items-center rounded-full px-3 py-1 text-xs font-medium ${colorClasses[color]}`}>
      {name}
    </span>
  );
}

export function CategoryIcon({ iconName, color }: { iconName: string; color: DashboardColor }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${colorClasses[color]}`}>
      <Icon name={iconName} />
    </span>
  );
}

interface SummaryCardProps {
  label: string;
  amount: number;
  iconName: string;
  iconColor: string;
}

export function SummaryCard({ label, amount, iconName, iconColor }: SummaryCardProps) {
  return (
    <article className="rounded-lg border border-[var(--gray-200)] bg-white p-6">
      <div className="flex items-center gap-3">
        <span className={iconColor}><Icon name={iconName} className="h-5 w-5" /></span>
        <h2 className="text-xs font-medium uppercase text-[var(--gray-500)]">{label}</h2>
      </div>
      <p className="mt-4 text-2xl font-bold text-[var(--gray-800)] sm:text-[28px]">{formatCurrency(amount)}</p>
    </article>
  );
}