import { GraphQLError } from "graphql";
import { Prisma, type Transaction, type User } from "@prisma/client";
import { createAccessToken, hashPassword, requireUserId, verifyPassword, type RequestContext } from "./auth.ts";
import { database } from "./database.ts";
import { convertAmountToCents, rejectInvalidInput, validateDate, validateEmail, validatePassword, validateText } from "./validation.ts";

interface CategoryInput {
  name: string;
  description?: string | null;
  icon: string;
  color: string;
}

interface TransactionInput {
  description: string;
  date: string;
  amount: number;
  categoryId: string;
}

const allowedColors = new Set(["green", "blue", "purple", "pink", "red", "orange", "yellow"]);
const dummyPasswordHash = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxN96YBrOeVnDLG3NnH7G7T3/ny";

function createNotFoundError(): GraphQLError {
  return new GraphQLError("Recurso não encontrado.", { extensions: { code: "NOT_FOUND" } });
}

function createAuthenticationPayload(user: User) {
  return { token: createAccessToken(user.id), user };
}

function validateCategoryInput(input: CategoryInput) {
  const name = validateText(input.name, "Título", 60);
  const icon = validateText(input.icon, "Ícone", 80);
  const description = input.description?.trim() || null;
  if (description && description.length > 150) rejectInvalidInput("A descrição deve ter no máximo 150 caracteres.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(icon)) rejectInvalidInput("Informe um ícone válido.");
  if (!allowedColors.has(input.color)) rejectInvalidInput("Informe uma cor válida.");
  return { name, description, icon, color: input.color };
}

function validateTransactionInput(input: TransactionInput) {
  return {
    description: validateText(input.description, "Descrição", 150),
    date: validateDate(input.date),
    amountCents: convertAmountToCents(input.amount),
    categoryId: validateText(input.categoryId, "Categoria", 100),
  };
}

async function findOwnedCategory(categoryId: string, userId: string) {
  const category = await database.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw createNotFoundError();
  return category;
}

async function findOwnedTransaction(transactionId: string, userId: string) {
  const transaction = await database.transaction.findFirst({ where: { id: transactionId, userId } });
  if (!transaction) throw createNotFoundError();
  return transaction;
}

function handleUniqueConstraint(error: unknown, message: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") rejectInvalidInput(message);
  throw error;
}

export const resolvers = {
  Query: {
    async me(_parent: unknown, _arguments: unknown, context: RequestContext) {
      const user = await database.user.findUnique({ where: { id: requireUserId(context) } });
      if (!user) throw createNotFoundError();
      return user;
    },
    categories(_parent: unknown, _arguments: unknown, context: RequestContext) {
      return database.category.findMany({ where: { userId: requireUserId(context) }, orderBy: { name: "asc" } });
    },
    transactions(_parent: unknown, _arguments: unknown, context: RequestContext) {
      return database.transaction.findMany({ where: { userId: requireUserId(context) }, orderBy: [{ date: "desc" }, { createdAt: "desc" }] });
    },
  },
  Mutation: {
    async register(_parent: unknown, argumentsValue: { name: string; email: string; password: string }) {
      const name = validateText(argumentsValue.name, "Nome", 100);
      const email = validateEmail(argumentsValue.email);
      const password = validatePassword(argumentsValue.password);
      const passwordHash = await hashPassword(password);
      try {
        const user = await database.user.create({ data: { name, email, passwordHash } });
        return createAuthenticationPayload(user);
      } catch (error) {
        return handleUniqueConstraint(error, "Este e-mail já está cadastrado.");
      }
    },
    async login(_parent: unknown, argumentsValue: { email: string; password: string }) {
      const email = validateEmail(argumentsValue.email);
      const user = await database.user.findUnique({ where: { email } });
      const passwordMatches = await verifyPassword(argumentsValue.password, user?.passwordHash ?? dummyPasswordHash);
      if (!user || !passwordMatches || Buffer.byteLength(argumentsValue.password, "utf8") > 72) {
        throw new GraphQLError("E-mail ou senha inválidos.", { extensions: { code: "UNAUTHENTICATED" } });
      }
      return createAuthenticationPayload(user);
    },
    async updateProfile(_parent: unknown, argumentsValue: { name: string }, context: RequestContext) {
      const userId = requireUserId(context);
      const name = validateText(argumentsValue.name, "Nome", 100);
      const result = await database.user.updateMany({ where: { id: userId }, data: { name } });
      if (result.count === 0) throw createNotFoundError();
      return database.user.findUniqueOrThrow({ where: { id: userId } });
    },
    async createCategory(_parent: unknown, argumentsValue: { input: CategoryInput }, context: RequestContext) {
      const userId = requireUserId(context);
      const categoryInput = validateCategoryInput(argumentsValue.input);
      try {
        return await database.category.create({ data: { ...categoryInput, userId } });
      } catch (error) {
        return handleUniqueConstraint(error, "Já existe uma categoria com esse título.");
      }
    },
    async updateCategory(_parent: unknown, argumentsValue: { id: string; input: CategoryInput }, context: RequestContext) {
      const userId = requireUserId(context);
      const categoryInput = validateCategoryInput(argumentsValue.input);
      try {
        const result = await database.category.updateMany({ where: { id: argumentsValue.id, userId }, data: categoryInput });
        if (result.count === 0) throw createNotFoundError();
        return findOwnedCategory(argumentsValue.id, userId);
      } catch (error) {
        return handleUniqueConstraint(error, "Já existe uma categoria com esse título.");
      }
    },
    async deleteCategory(_parent: unknown, argumentsValue: { id: string }, context: RequestContext) {
      const userId = requireUserId(context);
      const result = await database.category.deleteMany({ where: { id: argumentsValue.id, userId, transactions: { none: {} } } });
      if (result.count > 0) return true;
      await findOwnedCategory(argumentsValue.id, userId);
      return rejectInvalidInput("Não é possível excluir uma categoria com transações vinculadas.");
    },
    async createTransaction(_parent: unknown, argumentsValue: { input: TransactionInput }, context: RequestContext) {
      const userId = requireUserId(context);
      const transactionInput = validateTransactionInput(argumentsValue.input);
      await findOwnedCategory(transactionInput.categoryId, userId);
      return database.transaction.create({ data: { ...transactionInput, userId } });
    },
    async updateTransaction(_parent: unknown, argumentsValue: { id: string; input: TransactionInput }, context: RequestContext) {
      const userId = requireUserId(context);
      const transactionInput = validateTransactionInput(argumentsValue.input);
      await findOwnedTransaction(argumentsValue.id, userId);
      await findOwnedCategory(transactionInput.categoryId, userId);
      const result = await database.transaction.updateMany({ where: { id: argumentsValue.id, userId }, data: transactionInput });
      if (result.count === 0) throw createNotFoundError();
      return findOwnedTransaction(argumentsValue.id, userId);
    },
    async deleteTransaction(_parent: unknown, argumentsValue: { id: string }, context: RequestContext) {
      const result = await database.transaction.deleteMany({ where: { id: argumentsValue.id, userId: requireUserId(context) } });
      if (result.count === 0) throw createNotFoundError();
      return true;
    },
  },
  Transaction: {
    amount(transaction: Transaction) {
      return transaction.amountCents / 100;
    },
    category(transaction: Transaction, _arguments: unknown, context: RequestContext) {
      return findOwnedCategory(transaction.categoryId, requireUserId(context));
    },
  },
};