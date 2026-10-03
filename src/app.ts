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

export const createApp = (config: AppConfig) => {
	// Honoでルーティングを作る際は、メソッドチェーン推薦
	return (
		new Hono<AppVariables>()
			.get("/", (c) => {
				return c.text("Hello Hono!");
			})
			// エラーハンドラー設定
			.onError(errorHandler)
			// CORS設定
			.use(
				"*",
				cors({
					origin: config.corsOrigin,
					allowHeaders: ["Content-Type", "Authorization"],
					credentials: true,
				}),
			)
			// 共通ミドルウェア設定
			.use("*", requestId())
			.use("*", requestLogger)
	);
};
