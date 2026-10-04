import type { ContentfulStatusCode } from "hono/utils/http-status";
import { AppError } from "../../../shared/error/appError.js";

// エラーコード（カスタムエラー用）
// 「|」で区切って追加可能
export type MemberErrorCode = "MEMBER_NOT_FOUND";

// エラーコードとHTTPステータスコードのマッピング
export const memberErrorStatusMap: Record<
	MemberErrorCode,
	ContentfulStatusCode
> = {
	MEMBER_NOT_FOUND: 404,
};

export class MemberNotFoundError extends AppError<MemberErrorCode> {
	constructor() {
		super("Member not found", "MEMBER_NOT_FOUND", "warn");
	}
}
