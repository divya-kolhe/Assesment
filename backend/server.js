import dotenv from "dotenv";
dotenv.config();

import { ApolloServer, gql } from "apollo-server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import _ from "lodash";

const prisma = new PrismaClient();
const SECRET = process.env.JWT_SECRET;

// GraphQL Schema
const typeDefs = gql`
  type Employee {
    id: ID!
    name: String!
    age: Int
    class: String
    subjects: [String]
    attendance: Float
    flagged: Boolean
  }

  type User {
    id: ID!
    username: String!
    role: String!
    employeeId: Int
  }

  type AuthPayload {
    token: String
    user: User
  }

  input EmployeeInput {
    name: String!
    age: Int
    class: String
    subjects: [String]
    attendance: Float
  }

  input EmployeeFilter {
    nameContains: String
    minAge: Int
    maxAge: Int
    classEquals: String
  }

  input SortInput {
    field: String
    order: String
  }

  type EmployeeList {
    items: [Employee]
    total: Int
    page: Int
    limit: Int
  }

  type Query {
    me: User
    employees(page: Int, limit: Int, filter: EmployeeFilter, sort: SortInput): EmployeeList
    employee(id: ID!): Employee
  }

  type Mutation {
    login(username: String!, password: String!): AuthPayload

    addEmployee(input: EmployeeInput!): Employee
    updateEmployee(id: ID!, input: EmployeeInput!): Employee
    deleteEmployee(id: ID!): Boolean
    flagEmployee(id: ID!, flag: Boolean!): Employee
  }
`;

const resolvers = {
  Query: {
    me: (_, __, { user }) => user,

    employees: async (_, { page = 1, limit = 10, filter, sort }, context) => {
      if (!context.user) throw new Error("Not authenticated");

      const skip = (page - 1) * limit;

      let where = {};

      if (context.user.role === "EMPLOYEE") {
        where.id = context.user.employeeId;
      }

      if (filter) {
        if (filter.nameContains)
          where.name = { contains: filter.nameContains, mode: 'insensitive' };

        if (filter.classEquals)
          where.class = filter.classEquals;

        if (filter.minAge || filter.maxAge)
          where.age = {
            gte: filter.minAge || undefined,
            lte: filter.maxAge || undefined,
          };
      }

      const orderBy = sort
        ? { [sort.field]: sort.order.toLowerCase() }
        : { id: "asc" };

      const [items, total] = await Promise.all([
        prisma.employee.findMany({ skip, take: limit, where, orderBy }),
        prisma.employee.count({ where }),
      ]);

      return { items, total, page, limit };
    },

    employee: async (_, { id }, context) => {
      if (!context.user) throw new Error("Not authenticated");

      const emp = await prisma.employee.findUnique({
        where: { id: Number(id) },
      });

      if (!emp) throw new Error("Employee not found");

      if (context.user.role === "EMPLOYEE" && context.user.employeeId !== emp.id)
        throw new Error("Not authorized");

      return emp;
    },
  },

  Mutation: {
    login: async (_, { username, password }) => {
      const user = await prisma.user.findUnique({ where: { username } });
      if (!user) throw new Error("Invalid credentials");

      const match = await bcrypt.compare(password, user.password);
      if (!match) throw new Error("Invalid credentials");

      const token = jwt.sign(
        { id: user.id, role: user.role, employeeId: user.employeeId },
        SECRET,
        { expiresIn: "8h" }
      );

      return { token, user };
    },

    addEmployee: async (_, { input }, context) => {
      if (context.user.role !== "ADMIN") throw new Error("Not authorized");

      return prisma.employee.create({ data: input });
    },

    updateEmployee: async (_, { id, input }, context) => {
      if (context.user.role !== "ADMIN") throw new Error("Not authorized");

      return prisma.employee.update({
        where: { id: Number(id) },
        data: input,
      });
    },

    deleteEmployee: async (_, { id }, context) => {
      if (context.user.role !== "ADMIN") throw new Error("Not authorized");

      await prisma.employee.delete({ where: { id: Number(id) } });
      return true;
    },

    flagEmployee: async (_, { id, flag }, context) => {
      if (context.user.role !== "ADMIN") throw new Error("Not authorized");

      return prisma.employee.update({
        where: { id: Number(id) },
        data: { flagged: flag },
      });
    },
  },
};

async function startServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => {
      const auth = req.headers.authorization || "";

      if (auth.startsWith("Bearer ")) {
        try {
          const user = jwt.verify(auth.slice(7), SECRET);
          return { user };
        } catch {
          return {};
        }
      }

      return {};
    },
  });

  server.listen({ port: 4000 }).then(({ url }) => {
    console.log(`Server running at ${url}`);
  });
}

startServer();
