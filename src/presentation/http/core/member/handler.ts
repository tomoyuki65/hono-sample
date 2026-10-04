import type { Context } from "hono";
import type {
	CalculateMemberRankUseCase,
	CalculateMemberRankUseCaseInput,
} from "../../../../core/member/usecase/calculateMemberRank.js";

export const createCalculateMemberRankHandler =
	(useCase: CalculateMemberRankUseCase) =>
	async (c: Context, input: CalculateMemberRankUseCaseInput) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const result = await useCase.execute(logger, input);

		return c.json(result);
	};
