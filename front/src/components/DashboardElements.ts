import React from "react";
import { renderIcon } from "./Icon";
import type { DashboardColor } from "../data/dashboard";

const createElement = React.createElement;

const colorClasses: Record<DashboardColor, string> = {
  green: "bg-[var(--green-light)] text-[var(--green-dark)]",
  blue: "bg-[var(--blue-light)] text-[var(--blue-base)]",
  purple: "bg-[var(--purple-light)] text-[var(--purple-base)]",
  orange: "bg-[var(--orange-light)] text-[var(--orange-dark)]",
  pink: "bg-[var(--pink-light)] text-[var(--pink-base)]",
  yellow: "bg-[var(--yellow-light)] text-[var(--yellow-dark)]",
};

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(amount);
}

export function renderCategoryBadge(categoryName: string, color: DashboardColor) {
  return createElement("span", { className: `inline-flex max-w-full items-center rounded-full px-3 py-1 text-xs font-medium ${colorClasses[color]}` }, categoryName);
}

export function renderCategoryIcon(iconName: string, color: DashboardColor) {
  return createElement("span", { className: `flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${colorClasses[color]}` }, renderIcon(iconName, "h-4 w-4"));
}

export function renderSummaryCard(label: string, amount: number, iconName: string, iconColor: string) {
  return createElement("article", { key: label, className: "rounded-lg border border-[var(--gray-200)] bg-white p-6" },
    createElement("div", { className: "flex items-center gap-3" },
      createElement("span", { className: iconColor }, renderIcon(iconName, "h-5 w-5")),
      createElement("h2", { className: "text-xs font-medium uppercase text-[var(--gray-500)]" }, label),
    ),
    createElement("p", { className: "mt-4 text-2xl font-bold text-[var(--gray-800)] sm:text-[28px]" }, formatCurrency(amount)),
  );
}