import React from "react";
import { renderIcon } from "../components/Icon";
import { formatCurrency, renderCategoryBadge, renderCategoryIcon, renderSummaryCard } from "../components/DashboardElements";
import NavigationBar from "../components/NavigationBar";
import { dashboardCategories, dashboardTotals, dashboardTransactions } from "../data/dashboard";

const createElement = React.createElement;
const unavailableActionClass = "flex items-center gap-1 text-sm font-medium text-[var(--brand-base)] disabled:cursor-not-allowed";

interface DashboardScreenProps {
  onLogout: () => void;
}

function DashboardScreen({ onLogout }: DashboardScreenProps) {
  return createElement("div", { className: "min-h-screen bg-[var(--gray-100)] text-[var(--gray-800)]" },
    createElement(NavigationBar, { onLogout }),
    createElement("main", { className: "mx-auto max-w-[1280px] px-4 py-8 sm:px-8 sm:py-12 lg:px-12" },
      createElement("h1", { className: "sr-only" }, "Dashboard"),
      createElement("section", { "aria-label": "Resumo financeiro", className: "grid gap-4 md:grid-cols-3 md:gap-6" },
        dashboardTotals.map((total) => renderSummaryCard(total.label, total.amount, total.icon, total.iconColor)),
      ),
      createElement("div", { className: "mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]" },
        createElement("section", { className: "overflow-hidden rounded-lg border border-[var(--gray-200)] bg-white", "aria-labelledby": "recent-transactions-title" },
          createElement("div", { className: "flex items-center justify-between gap-4 border-b border-[var(--gray-200)] px-6 py-5" },
            createElement("h2", { id: "recent-transactions-title", className: "text-xs font-medium uppercase text-[var(--gray-500)]" }, "Transações recentes"),
            createElement("button", { type: "button", disabled: true, title: "Disponível em breve", className: unavailableActionClass }, "Ver todas", renderIcon("chevron-right")),
          ),
          createElement("ul", null, dashboardTransactions.map((transaction) =>
            createElement("li", { key: transaction.description, className: "flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--gray-200)] px-6 py-4 sm:flex-nowrap" },
              renderCategoryIcon(transaction.icon, transaction.color),
              createElement("div", { className: "min-w-0 flex-1" },
                createElement("p", { className: "text-sm font-medium" }, transaction.description),
                createElement("p", { className: "mt-1 text-xs text-[var(--gray-500)]" }, transaction.date),
              ),
              createElement("div", { className: "order-3 ml-14 sm:order-none sm:ml-0" }, renderCategoryBadge(transaction.category, transaction.color)),
              createElement("div", { className: "ml-auto flex shrink-0 items-center gap-2 text-sm font-semibold" },
                `${transaction.amount > 0 ? "+" : "-"} ${formatCurrency(Math.abs(transaction.amount))}`,
                createElement("span", { className: transaction.amount > 0 ? "text-[var(--brand-base)]" : "text-[var(--red-base)]" }, renderIcon(transaction.amount > 0 ? "circle-arrow-up" : "circle-arrow-down")),
              ),
            ),
          )),
          createElement("button", { type: "button", disabled: true, title: "Disponível em breve", className: `${unavailableActionClass} h-14 w-full justify-center` }, renderIcon("plus"), "Nova transação"),
        ),
        createElement("section", { className: "overflow-hidden rounded-lg border border-[var(--gray-200)] bg-white", "aria-labelledby": "categories-title" },
          createElement("div", { className: "flex items-center justify-between gap-4 border-b border-[var(--gray-200)] px-6 py-5" },
            createElement("h2", { id: "categories-title", className: "text-xs font-medium uppercase text-[var(--gray-500)]" }, "Categorias"),
            createElement("button", { type: "button", disabled: true, title: "Disponível em breve", className: unavailableActionClass }, "Gerenciar", renderIcon("chevron-right")),
          ),
          createElement("ul", { className: "space-y-4 p-6" }, dashboardCategories.map((category) =>
            createElement("li", { key: category.name, className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs" },
              renderCategoryBadge(category.name, category.color),
              createElement("div", { className: "ml-auto flex items-center gap-4" },
                createElement("span", { className: "text-[var(--gray-500)]" }, `${category.count} itens`),
                createElement("span", { className: "font-semibold text-[var(--gray-800)]" }, formatCurrency(category.amount)),
              ),
            ),
          )),
        ),
      ),
    ),
  );
}

export default DashboardScreen;