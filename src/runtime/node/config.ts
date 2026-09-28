import type { AppConfig } from "../../app.js";

// 環境変数設定
export const config: AppConfig = {
	env: process.env.ENV ?? "local",
	port: Number(process.env.PORT ?? "3000"),
	corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
};
