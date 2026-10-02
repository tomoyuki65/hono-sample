import type { ContentfulStatusCode } from "hono/utils/http-status";
import { userErrorStatusMap } from "../../../generic/user/errors.js";

// 共通エラーコードとHTTPステータスコードのマッピング
export const errorStatusMap: Record<string, ContentfulStatusCode> = {
	...userErrorStatusMap,
};
