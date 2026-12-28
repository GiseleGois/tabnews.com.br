import migrationRunner from "node-pg-migrate";
import { resolve } from "node:path";
import databse from "infra/database";

export default async function migrations(request, response) {
  const allowedMethods = ["GET", "POST"];
  if (!allowedMethods.includes(request.method)) {
    return response.status(405).json({
      error: `Method "${request.method}" not allowed`,
    });
  }

  let dbClient;

  try {
    dbClient = await databse.getNewClient();

    const defaultMigrationOptions = {
      dbClient: dbClient,
      dryRun: true,
      dir: resolve("infra", "migrations"),
      direction: "up",
      verbose: true,
      migrationsTable: "pgmigrations",
    };

    if (request.method === "GET") {
      const pendingMigrations = await migrationRunner(defaultMigrationOptions);
      return response.status(200).json(pendingMigrations);
    }
    if (request.method === "POST") {
      const migratedMigreations = await migrationRunner({
        ...defaultMigrationOptions,
        dryRun: false,
      });

      if (migratedMigreations.length > 0) {
        return response.status(201).json(migratedMigreations);
      }
      return response.status(200).json(migratedMigreations);
    }
  } catch (error) {
    console.log(error);
  } finally {
    await dbClient.end();
  }
}
