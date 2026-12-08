import { createSchema } from "graphql-yoga";
import { resolvers } from "./resolvers.ts";
import type { RequestContext } from "./auth.ts";

export const schema = createSchema<RequestContext>({
  typeDefs: `
    type User {
      id: ID!
      name: String!
      email: String!
    }

    type AuthPayload {
      token: String!
      user: User!
    }

    type Category {
      id: ID!
      name: String!
      description: String
      icon: String!
      color: String!
    }

    type Transaction {
      id: ID!
      description: String!
      date: String!
      amount: Float!
      category: Category!
    }

    input CategoryInput {
      name: String!
      description: String
      icon: String!
      color: String!
    }

    input TransactionInput {
      description: String!
      date: String!
      amount: Float!
      categoryId: ID!
    }

    type Query {
      me: User!
      categories: [Category!]!
      transactions: [Transaction!]!
    }

    type Mutation {
      register(name: String!, email: String!, password: String!): AuthPayload!
      login(email: String!, password: String!): AuthPayload!
      updateProfile(name: String!): User!
      createCategory(input: CategoryInput!): Category!
      updateCategory(id: ID!, input: CategoryInput!): Category!
      deleteCategory(id: ID!): Boolean!
      createTransaction(input: TransactionInput!): Transaction!
      updateTransaction(id: ID!, input: TransactionInput!): Transaction!
      deleteTransaction(id: ID!): Boolean!
    }
  `,
  resolvers,
});