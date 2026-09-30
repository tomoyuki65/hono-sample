import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// PostgreSQL用のコンフィグ型
export type PgConfig = {
	name: string;
	user: string;
	password: string;
	host: string;
	port: number;
	maxOpenConns: number;
	connMaxLifetime: number;
};

// PostgreSQLのインスタンス型
export type PgDatabase = NodePgDatabase;

// PostgreSQLのトランザクションのインスタンス型
export type PgTransaction = Parameters<
	Parameters<PgDatabase["transaction"]>[0]
>[0];

// PostgreSQLのDBクライアント型
export type PgDbClient = PgDatabase | PgTransaction;

// DBインスタンス生成用関数
export const createDbPg = (config: PgConfig): PgDatabase => {
	const pool = new Pool({
		database: config.name,
		user: config.user,
		password: config.password,
		host: config.host,
		port: config.port,
		max: config.maxOpenConns,
		maxLifetimeSeconds: config.connMaxLifetime,
	});

	return drizzle({
		client: pool,
	});
};
