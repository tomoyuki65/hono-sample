import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// テスト用のDB名
const testingDbPgName = "testing-db-pg";

// 接続先DB名
const dbPgName =
	process.env.ENV === "testing" ? testingDbPgName : process.env.DB_PG_NAME;

// 接続先URL
const url =
	`postgresql://${process.env.DB_PG_USER}:${process.env.DB_PG_PASSWORD}` +
	`@${process.env.DB_PG_HOST}:${process.env.DB_PG_PORT}` +
	`/${dbPgName}`;

// drizzleのDB接続設定
export default defineConfig({
	dialect: "postgresql",
	schema: "./src/infrastructure/database/drizzle/pg/schema/*.ts",
	out: "./src/infrastructure/database/drizzle/pg/migrations",
	dbCredentials: {
		url: url,
	},
});
