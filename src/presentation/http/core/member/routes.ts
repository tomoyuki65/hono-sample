import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type {
	CalculateMemberRankUseCase,
	CalculateMemberRankUseCaseInput,
} from "../../../../core/member/usecase/calculateMemberRank.js";
import { createCalculateMemberRankHandler } from "./handler.js";

// リクエストパラメータのスキーマ定義
const calculateMemberRankRequestParamSchema = z.object({
	uid: z.uuid().min(1, "uidは必須です"),
});

export const createMemberRoutes = (
	calculateMemberRankUseCase: CalculateMemberRankUseCase,
) => {
	const routes = new Hono().get(
		"/:uid/rank",
		zValidator("param", calculateMemberRankRequestParamSchema),
		(c) => {
			// バリデーション済みのリクエストパラメータを取得
			const { uid } = c.req.valid("param");

			// インプットパラメータ作成
			const input: CalculateMemberRankUseCaseInput = { uid };

			return createCalculateMemberRankHandler(calculateMemberRankUseCase)(
				c,
				input,
			);
		},
	);

	return routes;
};
