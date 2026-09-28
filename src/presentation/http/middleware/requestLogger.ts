import { createMiddleware } from "hono/factory";
import { logger } from "../../../infrastructure/logger/consoleLogger.js";

export const requestLogger = createMiddleware(async (c, next) => {
	// 処理の開始時刻を取得
	const start = performance.now();

	// Honoのミドルウェアで設定したリクエストIDを取得
	const requestId = c.get("requestId");

	// リクエストIDをセットしたロガーを取得
	const requestLogger = logger.withRequestId(requestId);

	// 共通ロガーを設定
	c.set("logger", requestLogger);

	// 処理実行
	await next();

	// 処理時間を取得
	const duration = performance.now() - start;

	// 処理結果をログ出力
	requestLogger.info("HTTP request", {
		method: c.req.method,
		path: c.req.path,
		durationMs: Math.round(duration),
		status: c.res.status,
	});
});
