import { ApolloClient, ApolloLink, HttpLink, InMemoryCache, gql } from "@apollo/client";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import type { DashboardColor } from "../data/dashboard";

export interface ApiUser {
  id: string;
  name: string;
  email: string;
}

export interface ApiCategory {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  color: DashboardColor;
}

export interface ApiTransaction {
  id: string;
  description: string;
  date: string;
  amount: number;
  category: ApiCategory;
}

export interface CategoryInput {
  name: string;
  description: string;
  icon: string;
  color: DashboardColor;
}

export interface TransactionInput {
  description: string;
  date: string;
  amount: number;
  categoryId: string;
}

interface AuthPayload {
  token: string;
  user: ApiUser;
}

const tokenStorageKey = "financy-access-token";
const environment = (import.meta as ImportMeta & { env: { VITE_GRAPHQL_URL?: string } }).env;
const graphqlUrl = environment.VITE_GRAPHQL_URL || "http://localhost:4000/graphql";

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(tokenStorageKey);
  } catch {
    return null;
  }
}

let accessToken = readStoredToken();

const authenticationLink = new ApolloLink((operation, forward) => {
  operation.setContext(({ headers = {} }: { headers?: Record<string, string> }) => ({
    headers: accessToken ? { ...headers, authorization: `Bearer ${accessToken}` } : headers,
  }));
  return forward(operation);
});

const client = new ApolloClient({
  link: ApolloLink.from([authenticationLink, new HttpLink({ uri: graphqlUrl })]),
  cache: new InMemoryCache(),
  defaultOptions: { query: { fetchPolicy: "no-cache" }, mutate: { fetchPolicy: "no-cache" } },
});

const userFields = gql`fragment UserFields on User { id name email }`;
const categoryFields = gql`fragment CategoryFields on Category { id name description icon color }`;
const transactionFields = gql`
  fragment TransactionFields on Transaction {
    id description date amount
    category { ...CategoryFields }
  }
  ${categoryFields}
`;

const loginMutation = gql`mutation Login($email: String!, $password: String!) { login(email: $email, password: $password) { token user { ...UserFields } } } ${userFields}`;
const registerMutation = gql`mutation Register($name: String!, $email: String!, $password: String!) { register(name: $name, email: $email, password: $password) { token user { ...UserFields } } } ${userFields}`;
const accountQuery = gql`query Account { me { ...UserFields } categories { ...CategoryFields } transactions { ...TransactionFields } } ${userFields} ${transactionFields}`;
const createCategoryMutation = gql`mutation CreateCategory($input: CategoryInput!) { createCategory(input: $input) { ...CategoryFields } } ${categoryFields}`;
const updateCategoryMutation = gql`mutation UpdateCategory($id: ID!, $input: CategoryInput!) { updateCategory(id: $id, input: $input) { ...CategoryFields } } ${categoryFields}`;
const deleteCategoryMutation = gql`mutation DeleteCategory($id: ID!) { deleteCategory(id: $id) }`;
const createTransactionMutation = gql`mutation CreateTransaction($input: TransactionInput!) { createTransaction(input: $input) { ...TransactionFields } } ${transactionFields}`;
const updateTransactionMutation = gql`mutation UpdateTransaction($id: ID!, $input: TransactionInput!) { updateTransaction(id: $id, input: $input) { ...TransactionFields } } ${transactionFields}`;
const deleteTransactionMutation = gql`mutation DeleteTransaction($id: ID!) { deleteTransaction(id: $id) }`;
const updateProfileMutation = gql`mutation UpdateProfile($name: String!) { updateProfile(name: $name) { ...UserFields } } ${userFields}`;

export function hasSession(): boolean {
  return Boolean(accessToken);
}

export function setSessionToken(token: string | null): void {
  accessToken = token;
  try {
    if (token) sessionStorage.setItem(tokenStorageKey, token);
    else sessionStorage.removeItem(tokenStorageKey);
  } catch {
    return;
  }
}

export function isUnauthenticated(error: unknown): boolean {
  return CombinedGraphQLErrors.is(error) && error.errors.some((graphqlError) => graphqlError.extensions?.code === "UNAUTHENTICATED");
}

export function getRequestErrorMessage(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) return error.errors.map((graphqlError) => graphqlError.message).join(" ");
  return "Não foi possível conectar ao servidor. Verifique se o back-end está em execução.";
}

export async function loginUser(email: string, password: string): Promise<AuthPayload> {
  const result = await client.mutate<{ login: AuthPayload }>({ mutation: loginMutation, variables: { email, password } });
  if (!result.data) throw new Error("Resposta inválida do servidor.");
  return result.data.login;
}

export async function registerUser(name: string, email: string, password: string): Promise<AuthPayload> {
  const result = await client.mutate<{ register: AuthPayload }>({ mutation: registerMutation, variables: { name, email, password } });
  if (!result.data) throw new Error("Resposta inválida do servidor.");
  return result.data.register;
}

export async function loadAccount() {
  const result = await client.query<{ me: ApiUser; categories: ApiCategory[]; transactions: ApiTransaction[] }>({ query: accountQuery });
  if (!result.data) throw new Error("Resposta inválida do servidor.");
  return result.data;
}

export async function saveCategory(input: CategoryInput, id?: string): Promise<ApiCategory> {
  const result = await client.mutate<{ createCategory?: ApiCategory; updateCategory?: ApiCategory }>({ mutation: id ? updateCategoryMutation : createCategoryMutation, variables: id ? { id, input } : { input } });
  const category = result.data?.createCategory ?? result.data?.updateCategory;
  if (!category) throw new Error("Resposta inválida do servidor.");
  return category;
}

export async function removeCategory(id: string): Promise<void> {
  await client.mutate({ mutation: deleteCategoryMutation, variables: { id } });
}

export async function saveTransaction(input: TransactionInput, id?: string): Promise<ApiTransaction> {
  const result = await client.mutate<{ createTransaction?: ApiTransaction; updateTransaction?: ApiTransaction }>({ mutation: id ? updateTransactionMutation : createTransactionMutation, variables: id ? { id, input } : { input } });
  const transaction = result.data?.createTransaction ?? result.data?.updateTransaction;
  if (!transaction) throw new Error("Resposta inválida do servidor.");
  return transaction;
}

export async function removeTransaction(id: string): Promise<void> {
  await client.mutate({ mutation: deleteTransactionMutation, variables: { id } });
}

export async function updateProfile(name: string): Promise<ApiUser> {
  const result = await client.mutate<{ updateProfile: ApiUser }>({ mutation: updateProfileMutation, variables: { name } });
  if (!result.data) throw new Error("Resposta inválida do servidor.");
  return result.data.updateProfile;
}