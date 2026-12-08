import React, { useState } from "react";

const logoUrl = new URL("../assets/financy-logo.svg", import.meta.url).href;

interface NavigationBarProps {
  onLogout: () => void;
  activePage: "dashboard" | "transactions";
  onNavigate: (page: "dashboard" | "transactions") => void;
}

function NavigationBar({ onLogout, activePage, onNavigate }: NavigationBarProps) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  return (
    <header className="border-b border-[var(--gray-200)] bg-white">
      <div className="mx-auto flex min-h-[72px] max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-8 lg:px-12">
        <img src={logoUrl} alt="Financy" width={100} height={24} className="h-6 w-[100px]" />
        <nav aria-label="Navegação principal" className="order-3 flex w-full items-center justify-center gap-5 text-sm sm:order-none sm:w-auto sm:gap-6">
          <button type="button" aria-current={activePage === "dashboard" ? "page" : undefined} onClick={() => onNavigate("dashboard")} className={activePage === "dashboard" ? "font-semibold text-[var(--brand-base)]" : "text-[var(--gray-600)]"}>Dashboard</button>
          <button type="button" aria-current={activePage === "transactions" ? "page" : undefined} onClick={() => onNavigate("transactions")} className={activePage === "transactions" ? "font-semibold text-[var(--brand-base)]" : "text-[var(--gray-600)]"}>Transações</button>
          <button type="button" disabled title="Disponível em breve" className="text-[var(--gray-600)] disabled:cursor-not-allowed">Categorias</button>
        </nav>
        <div className="relative">
          <button type="button" aria-label="Menu do perfil" aria-expanded={isProfileMenuOpen} onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gray-300)] text-xs font-semibold text-[var(--gray-800)] focus-visible:outline-2 focus-visible:outline-[var(--brand-base)]">CT</button>
          {isProfileMenuOpen && (
            <div className="absolute right-0 top-full z-10 mt-2 w-32 rounded-md border border-[var(--gray-200)] bg-white p-1 shadow-lg">
              <button type="button" onClick={onLogout} className="w-full rounded px-3 py-2 text-left text-sm hover:bg-[var(--gray-100)]">Sair</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default NavigationBar;