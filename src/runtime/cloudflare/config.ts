import type { AppConfig } from "../../app.js";

// Cloudflare環境用のコンフィグ定義
export type CloudflareConfig = AppConfig & {
	db: D1Database;
};

// Cloudflare環境用のコンフィグ設定関数
export const createConfig = (env: Env): CloudflareConfig => {
	return {
		env: env.ENV,
		corsOrigin: env.CORS_ORIGIN,
		db: env.ENV === "testing" ? env.TEST_DB : env.DB,
	};
};
