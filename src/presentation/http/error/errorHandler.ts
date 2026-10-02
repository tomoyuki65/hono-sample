import type { ErrorHandler } from "hono";
import { AppError } from "../../../shared/error/appError.js";
import { errorStatusMap } from "./errorStatusMap.js";

export const errorHandler: ErrorHandler = (err, c) => {
	const logger = c.get("logger");

	// カスタムエラー用のエラーハンドリング
	// 共通エラークラスを利用してカスタムエラークラスを作成し、
	// エラーコードとHTTPステータスコードのマッピングを行う
	if (err instanceof AppError) {
		const status = errorStatusMap[err.code];

		// エラーコードに対応するHTTPステータスコードが存在する場合は、エラーレスポンスを返す
		if (status) {
			// ログ出力
			logger[err.logLevel]("AppError occurred", {
				error: err,
				requestId: c.get("requestId"),
			});

			return c.json(
				{
					code: err.code,
					message: err.message,
				},
				status,
			);
		}
	}

	logger.error("Unexpected error", {
		error: err,
	});

	return c.json(
		{
			message: "Internal Server Error",
		},
		500,
	);
};
