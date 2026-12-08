import React, { useState } from "react";

const createElement = React.createElement;
const logoUrl = new URL("../assets/financy-logo.svg", import.meta.url).href;
const inputClass = "h-12 w-full rounded-md border border-[var(--gray-300)] bg-white pl-10 pr-10 text-sm text-[var(--gray-800)] outline-none placeholder:text-[var(--gray-400)] focus:border-[var(--brand-base)] focus:ring-2 focus:ring-[var(--brand-base)]/15";
const buttonClass = "flex h-12 w-full items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-base)]";

function renderIcon(iconName: string, iconClass = "h-4 w-4") {
  return createElement("span", {
    "aria-hidden": true,
    className: `inline-block shrink-0 bg-current ${iconClass}`,
    style: {
      maskImage: `url(https://cdn.jsdelivr.net/npm/lucide-static@0.468.0/icons/${iconName}.svg)`,
      maskPosition: "center",
      maskRepeat: "no-repeat",
      maskSize: "contain",
    },
  });
}

function readRememberedEmail() {
  try {
    return localStorage.getItem("financy-remembered-email") ?? "";
  } catch {
    return "";
  }
}

function AuthenticationScreen() {
  const [isRegistration, setIsRegistration] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState(readRememberedEmail);
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(readRememberedEmail()));
  const [feedbackMessage, setFeedbackMessage] = useState("");

  function switchAuthenticationScreen() {
    setIsRegistration(!isRegistration);
    setIsPasswordVisible(false);
    setFeedbackMessage("");
  }

  function submitAuthenticationForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isRegistration) {
      try {
        if (rememberEmail) {
          localStorage.setItem("financy-remembered-email", email);
        } else {
          localStorage.removeItem("financy-remembered-email");
        }
      } catch {
        setFeedbackMessage("Não foi possível lembrar seu e-mail neste navegador.");
        return;
      }
    }

    setFeedbackMessage(isRegistration ? "Cadastro simulado com sucesso." : "Login simulado com sucesso.");
  }

  function renderInputField(label: string, inputName: string, iconName: string, inputProperties: React.InputHTMLAttributes<HTMLInputElement>, description?: string) {
    return createElement("div", { className: "space-y-2" },
      createElement("label", { htmlFor: inputName, className: "block text-sm font-medium text-[var(--gray-700)]" }, label),
      createElement("div", { className: "relative flex items-center" },
        createElement("span", { className: "pointer-events-none absolute left-3 text-[var(--gray-400)]" }, renderIcon(iconName)),
        createElement("input", { id: inputName, name: inputName, className: inputClass, required: true, ...inputProperties }),
        inputName === "password" && createElement("button", {
          type: "button",
          className: "absolute right-3 flex h-8 w-8 items-center justify-center rounded text-[var(--gray-600)] hover:text-[var(--brand-base)] focus-visible:outline-2 focus-visible:outline-[var(--brand-base)]",
          onClick: () => setIsPasswordVisible(!isPasswordVisible),
          "aria-label": isPasswordVisible ? "Ocultar senha" : "Mostrar senha",
          title: isPasswordVisible ? "Ocultar senha" : "Mostrar senha",
        }, renderIcon(isPasswordVisible ? "eye-off" : "eye")),
      ),
      description && createElement("p", { id: `${inputName}-description`, className: "text-xs text-[var(--gray-500)]" }, description),
    );
  }

  return createElement("main", { className: "flex min-h-screen flex-col items-center bg-[var(--gray-100)] px-4 py-12 text-[var(--gray-800)] sm:py-12" },
    createElement("img", { src: logoUrl, alt: "Financy", width: 134, height: 32, className: "mb-8 h-8 w-[134px]" }),
    createElement("section", { className: "w-full max-w-[448px] rounded-lg border border-[var(--gray-200)] bg-white p-6 sm:p-8", "aria-labelledby": "authentication-title" },
      createElement("header", { className: "mb-9 text-center" },
        createElement("h1", { id: "authentication-title", className: "text-xl font-bold" }, isRegistration ? "Criar conta" : "Fazer login"),
        createElement("p", { className: "mt-2 text-sm text-[var(--gray-600)]" }, isRegistration ? "Comece a controlar suas finanças ainda hoje" : "Entre na sua conta para continuar"),
      ),
      createElement("form", { onSubmit: submitAuthenticationForm, className: "space-y-5" },
        isRegistration && renderInputField("Nome completo", "fullName", "user-round", { type: "text", placeholder: "Seu nome completo", autoComplete: "name" }),
        renderInputField("E-mail", "email", "mail", { type: "email", placeholder: "mail@exemplo.com", autoComplete: "email", value: email, onChange: (event) => setEmail(event.currentTarget.value) }),
        renderInputField("Senha", "password", "lock-keyhole", { type: isPasswordVisible ? "text" : "password", placeholder: "Digite sua senha", autoComplete: isRegistration ? "new-password" : "current-password", minLength: isRegistration ? 8 : undefined, "aria-describedby": isRegistration ? "password-description" : undefined }, isRegistration ? "A senha deve ter no mínimo 8 caracteres" : undefined),
        !isRegistration && createElement("div", { className: "flex flex-wrap items-center justify-between gap-3 text-sm" },
          createElement("label", { className: "flex cursor-pointer items-center gap-2 text-[var(--gray-600)]" },
            createElement("input", { type: "checkbox", checked: rememberEmail, onChange: (event) => setRememberEmail(event.currentTarget.checked), className: "h-4 w-4 accent-[var(--brand-base)]" }),
            "Lembrar-me",
          ),
          createElement("button", { type: "button", className: "font-medium text-[var(--brand-base)] hover:underline", onClick: () => setFeedbackMessage("A recuperação de senha estará disponível com a integração do servidor.") }, "Recuperar senha"),
        ),
        feedbackMessage && createElement("p", { role: "status", className: "text-sm text-[var(--brand-base)]" }, feedbackMessage),
        createElement("button", { type: "submit", className: `${buttonClass} bg-[var(--brand-base)] text-white hover:bg-[var(--brand-dark)]` }, isRegistration ? "Cadastrar" : "Entrar"),
      ),
      createElement("div", { className: "my-7 flex items-center gap-3 text-xs text-[var(--gray-500)]" },
        createElement("span", { className: "h-px flex-1 bg-[var(--gray-300)]" }), "ou", createElement("span", { className: "h-px flex-1 bg-[var(--gray-300)]" }),
      ),
      createElement("p", { className: "mb-4 text-center text-sm text-[var(--gray-600)]" }, isRegistration ? "Já tem uma conta?" : "Ainda não tem uma conta?"),
      createElement("button", { type: "button", onClick: switchAuthenticationScreen, className: `${buttonClass} border border-[var(--gray-300)] bg-white text-[var(--gray-700)] hover:bg-[var(--gray-100)]` },
        renderIcon(isRegistration ? "log-in" : "user-round-plus"), isRegistration ? "Fazer login" : "Criar conta",
      ),
    ),
  );
}

export default AuthenticationScreen;