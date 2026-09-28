import type { LogContext, Logger } from "../../shared/logger/logger.js";

// ロガーの作成用関数
const createLogger = (baseContext: LogContext = {}): Logger => {
	// ログ出力用の関数定義
	const log = (level: string, message: string, context: LogContext = {}) => {
		console.log(
			JSON.stringify({
				level,
				message,
				...baseContext,
				...context,
				timestamp: new Date().toISOString(),
			}),
		);
	};

	return {
		info(message, context) {
			log("INFO", message, context);
		},

		warn(message, context) {
			log("WARN", message, context);
		},

		error(message, context) {
			log("ERROR", message, context);
		},

		debug(message, context) {
			log("DEBUG", message, context);
		},

		withRequestId(requestId) {
			return createLogger({
				...baseContext,
				requestId,
			});
		},
	};
};

// ロガーのインスタンス
export const logger = createLogger();
