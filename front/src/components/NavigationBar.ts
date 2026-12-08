import React, { useState } from "react";

const createElement = React.createElement;
const logoUrl = new URL("../assets/financy-logo.svg", import.meta.url).href;

interface NavigationBarProps {
  onLogout: () => void;
}

function NavigationBar({ onLogout }: NavigationBarProps) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  return createElement("header", { className: "border-b border-[var(--gray-200)] bg-white" },
    createElement("div", { className: "mx-auto flex min-h-[72px] max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-8 lg:px-12" },
      createElement("img", { src: logoUrl, alt: "Financy", width: 100, height: 24, className: "h-6 w-[100px]" }),
      createElement("nav", { "aria-label": "Navegação principal", className: "order-3 flex w-full items-center justify-center gap-5 text-sm sm:order-none sm:w-auto sm:gap-6" },
        createElement("span", { "aria-current": "page", className: "font-semibold text-[var(--brand-base)]" }, "Dashboard"),
        createElement("button", { type: "button", disabled: true, title: "Disponível em breve", className: "text-[var(--gray-600)] disabled:cursor-not-allowed" }, "Transações"),
        createElement("button", { type: "button", disabled: true, title: "Disponível em breve", className: "text-[var(--gray-600)] disabled:cursor-not-allowed" }, "Categorias"),
      ),
      createElement("div", { className: "relative" },
        createElement("button", { type: "button", "aria-label": "Menu do perfil", "aria-expanded": isProfileMenuOpen, onClick: () => setIsProfileMenuOpen(!isProfileMenuOpen), className: "flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gray-300)] text-xs font-semibold text-[var(--gray-800)] focus-visible:outline-2 focus-visible:outline-[var(--brand-base)]" }, "CT"),
        isProfileMenuOpen && createElement("div", { className: "absolute right-0 top-full z-10 mt-2 w-32 rounded-md border border-[var(--gray-200)] bg-white p-1 shadow-lg" },
          createElement("button", { type: "button", onClick: onLogout, className: "w-full rounded px-3 py-2 text-left text-sm hover:bg-[var(--gray-100)]" }, "Sair"),
        ),
      ),
    ),
  );
}

export default NavigationBar;