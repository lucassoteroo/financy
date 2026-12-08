import { createServer } from "node:http";
import { createYoga } from "graphql-yoga";
import { createRequestContext } from "./auth.ts";
import { config } from "./config.ts";
import { database } from "./database.ts";
import { schema } from "./schema.ts";

const yoga = createYoga({
  schema,
  context: ({ request }) => createRequestContext(request),
  cors: { origin: config.corsOrigin },
  maxRequestBodySize: 1024 * 1024,
});

const server = createServer(yoga);

server.listen(config.port, () => {
  console.log(`API GraphQL disponível em http://localhost:${config.port}/graphql`);
});

function shutdownServer() {
  server.close(() => {
    void database.$disconnect().finally(() => process.exit(0));
  });
}

process.once("SIGINT", shutdownServer);
process.once("SIGTERM", shutdownServer);