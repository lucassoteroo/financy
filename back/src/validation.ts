import { GraphQLError } from "graphql";

export function rejectInvalidInput(message: string): never {
  throw new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });
}

export function validateText(value: string, label: string, maximumLength: number): string {
  const trimmedValue = value.trim();
  if (!trimmedValue || trimmedValue.length > maximumLength) {
    rejectInvalidInput(`${label} deve ter entre 1 e ${maximumLength} caracteres.`);
  }
  return trimmedValue;
}

export function validateEmail(email: string): string {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    rejectInvalidInput("Informe um e-mail válido.");
  }
  return normalizedEmail;
}

export function validatePassword(password: string): string {
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    rejectInvalidInput("A senha deve ter pelo menos 8 caracteres e no máximo 72 bytes.");
  }
  return password;
}

export function validateDate(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) rejectInvalidInput("A data deve estar no formato AAAA-MM-DD.");
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    rejectInvalidInput("Informe uma data válida.");
  }
  return date;
}

export function convertAmountToCents(amount: number): number {
  const cents = Math.round(amount * 100);
  if (!Number.isFinite(amount) || !Number.isSafeInteger(cents) || cents === 0 || Math.abs(cents) > 2147483647 || Math.abs(amount * 100 - cents) > 0.000001) {
    rejectInvalidInput("O valor deve ser diferente de zero e ter no máximo duas casas decimais.");
  }
  return cents;
}