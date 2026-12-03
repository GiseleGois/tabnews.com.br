import migrationRunner from "node-pg-migrate";
import { join } from "node:path";
import databse from "infra/database";

export default async function migrations(request, response) {
  const dbClient = await databse.getNewClient();
  const defaultMigrationOptions = {
    dbClient: dbClient,
    dryRun: true,
    dir: join("infra", "migrations"),
    direction: "up",
    verbose: true,
    migrationsTable: "pgmigrations",
  };

  if (request.method === "GET") {
    const pendingMigrations = await migrationRunner(defaultMigrationOptions);
    await dbClient.end();
    return response.status(200).json(pendingMigrations);
  }

  if (request.method === "POST") {
    const migratedMigreations = await migrationRunner({
      ...defaultMigrationOptions,
      dryRun: false,
    });

    await dbClient.end();

    if (migratedMigreations.length > 0) {
      return response.status(201).json(migratedMigreations);
    }
    return response.status(200).json(migratedMigreations);
  }
  return response.status(405).end();
}
