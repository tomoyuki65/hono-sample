import { Hono } from "hono";
import { cors } from "hono/cors";
import { requestId } from "hono/request-id";
import { createContainer } from "./di/container.js";
import { requestLogger } from "./presentation/http/middleware/requestLogger.js";
import { createRoutesV1 } from "./presentation/http/routesV1.js";
import type { Logger } from "./shared/logger/logger.js";

// アプリのコンフィング定義
export type AppConfig = {
	env: string;
	port: number;
	corsOrigin: string;
};

// アプリの変数定義
export type AppVariables = {
	Variables: {
		requestId: string;
		logger: Logger;
	};
};

export const createApp = (config: AppConfig) => {
	const app = new Hono<AppVariables>();

	app.get("/", (c) => {
		return c.text("Hello Hono!");
	});

	// CORS設定
	app.use(
		"*",
		cors({
			origin: config.corsOrigin,
			allowHeaders: ["Content-Type", "Authorization"], // Bearerトークンで認証する場合
			credentials: true, // Cookieを利用する場合
		}),
	);

	// 共通ミドルウェア設定
	app.use("*", requestId());
	app.use("*", requestLogger);

	// DIコンテナ作成
	const container = createContainer(config);

	// ルーティング設定
	const routesV1 = createRoutesV1(container);
	app.route("/api/v1", routesV1);

	return app;
};
