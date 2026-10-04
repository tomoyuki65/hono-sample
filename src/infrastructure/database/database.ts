import type { PgDbClient } from "./drizzle/pg/client.js";

export class Database {
	constructor(private readonly db: PgDbClient) {}

	getClient(): PgDbClient {
		return this.db;
	}
}
