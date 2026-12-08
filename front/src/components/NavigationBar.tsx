import React, { useState } from "react";
import ProfileAvatar from "./ProfileAvatar";

const logoUrl = new URL("../assets/financy-logo.svg", import.meta.url).href;

export type AppPage = "dashboard" | "transactions" | "categories" | "profile";

interface NavigationBarProps {
  onLogout: () => void;
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  profileName: string;
}

function NavigationBar({ onLogout, activePage, onNavigate, profileName }: NavigationBarProps) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  return (
    <header className="border-b border-[var(--gray-200)] bg-white">
      <div className="mx-auto flex min-h-[72px] max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-8 lg:px-12">
        <img src={logoUrl} alt="Financy" width={100} height={24} className="h-6 w-[100px]" />
        <nav aria-label="Navegação principal" className="order-3 flex w-full items-center justify-center gap-5 text-sm sm:order-none sm:w-auto sm:gap-6">
          <button type="button" aria-current={activePage === "dashboard" ? "page" : undefined} onClick={() => onNavigate("dashboard")} className={activePage === "dashboard" ? "font-semibold text-[var(--brand-base)]" : "text-[var(--gray-600)]"}>Dashboard</button>
          <button type="button" aria-current={activePage === "transactions" ? "page" : undefined} onClick={() => onNavigate("transactions")} className={activePage === "transactions" ? "font-semibold text-[var(--brand-base)]" : "text-[var(--gray-600)]"}>Transações</button>
          <button type="button" aria-current={activePage === "categories" ? "page" : undefined} onClick={() => onNavigate("categories")} className={activePage === "categories" ? "font-semibold text-[var(--brand-base)]" : "text-[var(--gray-600)]"}>Categorias</button>
        </nav>
        <div className="relative">
          <button type="button" aria-label="Menu do perfil" aria-expanded={isProfileMenuOpen} onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="rounded-full focus-visible:outline-2 focus-visible:outline-[var(--brand-base)]"><ProfileAvatar name={profileName} /></button>
          {isProfileMenuOpen && (
            <div className="absolute right-0 top-full z-10 mt-2 w-32 rounded-md border border-[var(--gray-200)] bg-white p-1 shadow-lg">
              <button type="button" onClick={() => { setIsProfileMenuOpen(false); onNavigate("profile"); }} className="w-full rounded px-3 py-2 text-left text-sm hover:bg-[var(--gray-100)]">Meu perfil</button>
              <button type="button" onClick={onLogout} className="w-full rounded px-3 py-2 text-left text-sm hover:bg-[var(--gray-100)]">Sair</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default NavigationBar;