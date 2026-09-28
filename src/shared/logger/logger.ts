// ログ用コンテキストの型定義
export type LogContext = {
	requestId?: string;
	[key: string]: unknown;
};

// ロガーのインターフェース定義
export interface Logger {
	info(message: string, context?: LogContext): void;
	warn(message: string, context?: LogContext): void;
	error(message: string, context?: LogContext): void;
	debug(message: string, context?: LogContext): void;
	withRequestId(requestId: string): Logger;
}
