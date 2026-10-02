import { Hono } from "hono";
import { cors } from "hono/cors";
import { requestId } from "hono/request-id";
import { errorHandler } from "./presentation/http/error/errorHandler.js";
import { requestLogger } from "./presentation/http/middleware/requestLogger.js";
import type { Logger } from "./shared/logger/logger.js";

// アプリのコンフィグ型
export type AppConfig = {
	env: string;
	corsOrigin: string;
};

// アプリの変数型
export type AppVariables = {
	Variables: {
		requestId: string;
		logger: Logger;
	};
};

export const createApp = (config: AppConfig, routes: Hono) => {
	const app = new Hono<AppVariables>();

	app.get("/", (c) => {
		return c.text("Hello Hono!");
	});

	// エラーハンドラー設定
	app.onError(errorHandler);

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

	// APIのルーティング設定
	app.route("/api", routes);

	return app;
};
