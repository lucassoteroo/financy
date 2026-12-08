import React, { useState } from "react";
import { Icon } from "../components/Icon";
import { getRequestErrorMessage } from "../services/graphql";

const logoUrl = new URL("../assets/financy-logo.svg", import.meta.url).href;
const inputClass = "h-12 w-full rounded-md border border-[var(--gray-300)] bg-white pl-10 pr-10 text-sm text-[var(--gray-800)] outline-none placeholder:text-[var(--gray-400)] focus:border-[var(--brand-base)] focus:ring-2 focus:ring-[var(--brand-base)]/15";
const buttonClass = "flex h-12 w-full items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-base)]";

function readRememberedEmail() {
  try {
    return localStorage.getItem("financy-remembered-email") ?? "";
  } catch {
    return "";
  }
}

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  iconName: string;
  description?: string;
  passwordToggle?: React.ReactNode;
}

function InputField({ label, name, iconName, description, passwordToggle, ...inputProperties }: InputFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-[var(--gray-700)]">{label}</label>
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-[var(--gray-400)]"><Icon name={iconName} /></span>
        <input id={name} name={name} className={inputClass} required {...inputProperties} />
        {passwordToggle}
      </div>
      {description && <p id={`${name}-description`} className="text-xs text-[var(--gray-500)]">{description}</p>}
    </div>
  );
}

function AuthenticationScreen({ onAuthenticate, initialError }: { onAuthenticate: (email: string, password: string, name?: string) => Promise<void>; initialError?: string }) {
  const [isRegistration, setIsRegistration] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState(readRememberedEmail);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(readRememberedEmail()));
  const [feedbackMessage, setFeedbackMessage] = useState(initialError ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function switchAuthenticationScreen() {
    setIsRegistration(!isRegistration);
    setIsPasswordVisible(false);
    setFeedbackMessage("");
  }

  async function submitAuthenticationForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedbackMessage("");
    setIsSubmitting(true);
    try {
      await onAuthenticate(email.trim(), password, isRegistration ? name.trim() : undefined);
      try {
        if (!isRegistration && rememberEmail) {
          localStorage.setItem("financy-remembered-email", email);
        } else if (!isRegistration) {
          localStorage.removeItem("financy-remembered-email");
        }
      } catch {
        return;
      }
    } catch (error) {
      setFeedbackMessage(getRequestErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const passwordToggleLabel = isPasswordVisible ? "Ocultar senha" : "Mostrar senha";

  return (
    <main className="flex min-h-screen flex-col items-center bg-[var(--gray-100)] px-4 py-12 text-[var(--gray-800)] sm:py-12">
      <img src={logoUrl} alt="Financy" width={134} height={32} className="mb-8 h-8 w-[134px]" />
      <section className="w-full max-w-[448px] rounded-lg border border-[var(--gray-200)] bg-white p-6 sm:p-8" aria-labelledby="authentication-title">
        <header className="mb-9 text-center">
          <h1 id="authentication-title" className="text-xl font-bold">{isRegistration ? "Criar conta" : "Fazer login"}</h1>
          <p className="mt-2 text-sm text-[var(--gray-600)]">{isRegistration ? "Comece a controlar suas finanças ainda hoje" : "Entre na sua conta para continuar"}</p>
        </header>
        <form onSubmit={submitAuthenticationForm} className="space-y-5">
          {isRegistration && <InputField label="Nome completo" name="fullName" iconName="user-round" type="text" placeholder="Seu nome completo" autoComplete="name" maxLength={100} value={name} onChange={(event) => setName(event.currentTarget.value)} />}
          <InputField label="E-mail" name="email" iconName="mail" type="email" placeholder="mail@exemplo.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.currentTarget.value)} />
          <InputField
            label="Senha"
            name="password"
            iconName="lock"
            type={isPasswordVisible ? "text" : "password"}
            placeholder="Digite sua senha"
            autoComplete={isRegistration ? "new-password" : "current-password"}
            minLength={isRegistration ? 8 : undefined}
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            aria-describedby={isRegistration ? "password-description" : undefined}
            description={isRegistration ? "A senha deve ter no mínimo 8 caracteres" : undefined}
            passwordToggle={
              <button type="button" className="absolute right-3 flex h-8 w-8 items-center justify-center rounded text-[var(--gray-600)] hover:text-[var(--brand-base)] focus-visible:outline-2 focus-visible:outline-[var(--brand-base)]" onClick={() => setIsPasswordVisible(!isPasswordVisible)} aria-label={passwordToggleLabel} title={passwordToggleLabel}>
                <Icon name={isPasswordVisible ? "eye-closed" : "eye"} />
              </button>
            }
          />
          {!isRegistration && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-[var(--gray-600)]">
                <input type="checkbox" checked={rememberEmail} onChange={(event) => setRememberEmail(event.currentTarget.checked)} className="h-4 w-4 accent-[var(--brand-base)]" />
                Lembrar-me
              </label>
              <button type="button" className="font-medium text-[var(--brand-base)] hover:underline" onClick={() => setFeedbackMessage("A recuperação de senha ainda não está disponível.")}>Recuperar senha</button>
            </div>
          )}
          {feedbackMessage && <p role="alert" className="text-sm text-[var(--red-base)]">{feedbackMessage}</p>}
          <button type="submit" disabled={isSubmitting} className={`${buttonClass} bg-[var(--brand-base)] text-white hover:bg-[var(--brand-dark)] disabled:opacity-60`}>{isSubmitting ? "Aguarde..." : isRegistration ? "Cadastrar" : "Entrar"}</button>
        </form>
        <div className="my-7 flex items-center gap-3 text-xs text-[var(--gray-500)]">
          <span className="h-px flex-1 bg-[var(--gray-300)]" />ou<span className="h-px flex-1 bg-[var(--gray-300)]" />
        </div>
        <p className="mb-4 text-center text-sm text-[var(--gray-600)]">{isRegistration ? "Já tem uma conta?" : "Ainda não tem uma conta?"}</p>
        <button type="button" disabled={isSubmitting} onClick={switchAuthenticationScreen} className={`${buttonClass} border border-[var(--gray-300)] bg-white text-[var(--gray-700)] hover:bg-[var(--gray-100)] disabled:opacity-60`}>
          <Icon name={isRegistration ? "log-in" : "user-round-plus"} />{isRegistration ? "Fazer login" : "Criar conta"}
        </button>
      </section>
    </main>
  );
}

export default AuthenticationScreen;