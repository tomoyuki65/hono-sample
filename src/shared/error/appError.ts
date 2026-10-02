// ログレベル
export type LogLevel = "info" | "warn" | "error" | "debug";

// 共通エラークラス
export class AppError<TCode extends string = string> extends Error {
	constructor(
		message: string,
		public readonly code: TCode,
		public readonly logLevel: LogLevel = "info",
	) {
		super(message);
		this.name = "AppError";
	}
}
