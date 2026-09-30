import type { AppConfig } from "../../app.js";
// import type { PgConfig } from "../../infrastructure/database/drizzle/pg/client.js";

// Node環境用のコンフィグ型
export type NodeConfig = AppConfig & {
	port: number;
	// db: PgConfig;
};

// Node環境用のコンフィグ設定
export const config: NodeConfig = {
	env: process.env.ENV ?? "local",
	corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
	port: Number(process.env.PORT ?? "3000"),
	// db: {
	// 	name: process.env.DB_PG_NAME ?? "local-db-pg",
	// 	user: process.env.DB_PG_USER ?? "root",
	// 	password: process.env.DB_PG_PASSWORD ?? "root-pass",
	// 	host: process.env.DB_PG_HOST ?? "localhost",
	// 	port: Number(process.env.DB_PG_PORT ?? "5432"),
	// 	maxOpenConns: Number(process.env.DB_PG_MAX_OPEN_CONNS ?? "2"),
	// 	connMaxLifetime: Number(process.env.DB_PG_CONN_MAX_LIFETIME ?? "300"),
	// },
};
