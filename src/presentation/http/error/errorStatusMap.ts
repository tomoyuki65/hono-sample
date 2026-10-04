import type { ContentfulStatusCode } from "hono/utils/http-status";
import { memberErrorStatusMap } from "../../../core/member/usecase/errors.js";
import { userErrorStatusMap } from "../../../generic/user/errors.js";

// 共通エラーコードとHTTPステータスコードのマッピング
export const errorStatusMap: Record<string, ContentfulStatusCode> = {
	...userErrorStatusMap,
	...memberErrorStatusMap,
};
