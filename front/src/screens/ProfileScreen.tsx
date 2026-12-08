import React, { useState } from "react";
import NavigationBar, { type AppPage } from "../components/NavigationBar";
import ProfileAvatar from "../components/ProfileAvatar";
import { Icon } from "../components/Icon";

interface ProfileScreenProps {
  name: string;
  email: string;
  onSaveName: (name: string) => void;
  onLogout: () => void;
  onNavigate: (page: AppPage) => void;
}

function ProfileScreen({ name, email, onSaveName, onLogout, onNavigate }: ProfileScreenProps) {
  const [editedName, setEditedName] = useState(name);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isError, setIsError] = useState(false);

  function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = editedName.trim();
    if (!trimmedName) {
      setIsError(true);
      setFeedbackMessage("Informe seu nome completo.");
      return;
    }
    onSaveName(trimmedName);
    setEditedName(trimmedName);
    setIsError(false);
    setFeedbackMessage("Alterações salvas.");
  }

  return (
    <div className="min-h-screen bg-[var(--gray-100)] text-[var(--gray-800)]">
      <NavigationBar onLogout={onLogout} activePage="profile" onNavigate={onNavigate} profileName={name} />
      <main className="mx-auto flex max-w-[1280px] justify-center px-4 py-10 sm:px-8 sm:py-12">
        <section aria-labelledby="profile-title" className="w-full max-w-[432px] rounded-lg border border-[var(--gray-200)] bg-white p-6 sm:p-8">
          <header className="flex flex-col items-center border-b border-[var(--gray-200)] pb-8 text-center">
            <ProfileAvatar name={name} className="h-16 w-16 text-xl" />
            <h1 id="profile-title" className="mt-5 break-words text-lg font-semibold">{name}</h1>
            <p className="mt-1 max-w-full break-all text-sm text-[var(--gray-500)]">{email}</p>
          </header>
          <form onSubmit={saveProfile} className="space-y-5 pt-8">
            <div className="space-y-2">
              <label htmlFor="profile-name" className="block text-sm font-medium text-[var(--gray-700)]">Nome completo</label>
              <div className="relative flex items-center"><span className="pointer-events-none absolute left-3 text-[var(--gray-700)]"><Icon name="user-round" /></span><input id="profile-name" name="name" autoComplete="name" required maxLength={100} value={editedName} onChange={(event) => { setEditedName(event.currentTarget.value); setFeedbackMessage(""); }} className="h-12 w-full rounded-md border border-[var(--gray-300)] bg-white pl-10 pr-3 text-sm outline-none focus:border-[var(--brand-base)] focus:ring-2 focus:ring-[var(--brand-base)]/15" /></div>
            </div>
            <div className="space-y-2">
              <label htmlFor="profile-email" className="block text-sm font-medium text-[var(--gray-700)]">E-mail</label>
              <div className="relative flex items-center"><span className="pointer-events-none absolute left-3 text-[var(--gray-400)]"><Icon name="mail" /></span><input id="profile-email" type="email" value={email} readOnly aria-describedby="profile-email-description" className="h-12 w-full rounded-md border border-[var(--gray-200)] bg-white pl-10 pr-3 text-sm text-[var(--gray-500)]" /></div>
              <p id="profile-email-description" className="text-xs text-[var(--gray-500)]">O e-mail não pode ser alterado</p>
            </div>
            {feedbackMessage && <p role={isError ? "alert" : "status"} className={`text-sm ${isError ? "text-[var(--red-base)]" : "text-[var(--brand-base)]"}`}>{feedbackMessage}</p>}
            <button type="submit" className="h-12 w-full rounded-md bg-[var(--brand-base)] text-sm font-medium text-white hover:bg-[var(--brand-dark)]">Salvar alterações</button>
          </form>
          <button type="button" onClick={onLogout} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-md border border-[var(--gray-300)] text-sm font-medium text-[var(--gray-700)] hover:bg-[var(--gray-100)]"><span className="text-[var(--red-base)]"><Icon name="log-out" /></span>Sair da conta</button>
        </section>
      </main>
    </div>
  );
}

export default ProfileScreen;