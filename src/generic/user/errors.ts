import type { ContentfulStatusCode } from "hono/utils/http-status";
import { AppError } from "../../shared/error/appError.js";

// エラーコード（カスタムエラー用）
// 「|」で区切って追加可能
export type UserErrorCode = "USER_NOT_FOUND";

// エラーコードとHTTPステータスコードのマッピング
export const userErrorStatusMap: Record<UserErrorCode, ContentfulStatusCode> = {
	USER_NOT_FOUND: 404,
};

export class UserNotFoundError extends AppError<UserErrorCode> {
	constructor() {
		super("User not found", "USER_NOT_FOUND", "warn");
	}
}
