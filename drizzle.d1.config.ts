import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// 接続先DBパス
const dbPath =
	process.env.ENV === "testing"
		? process.env.DB_D1_TEST_PATH
		: process.env.DB_D1_PATH;

// 接続先URL
const url = `${dbPath}`;

// drizzleのDB接続設定
export default defineConfig({
	dialect: "sqlite",
	schema: "./src/infrastructure/database/drizzle/d1/schema/*.ts",
	out: "./src/infrastructure/database/drizzle/d1/migrations",
	dbCredentials: {
		url: url,
	},
});
