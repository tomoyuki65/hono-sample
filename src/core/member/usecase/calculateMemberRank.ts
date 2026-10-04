import type { Database } from "../../../infrastructure/database/database.js";
import type { DrizzleRepositoryFactory } from "../../../infrastructure/repository/drizzleRepositoryFactory.js";
import type { Logger } from "../../../shared/logger/logger.js";
import { MemberRankService } from "../domain/memberRankService.js";
import { MemberUid } from "../domain/memberUid.js";
import { MemberNotFoundError } from "./errors.js";

export type CalculateMemberRankUseCaseInput = {
	uid: string;
};

export class CalculateMemberRankUseCase {
	constructor(
		private readonly db: Database,
		private readonly repositoryFactory: DrizzleRepositoryFactory,
	) {}

	async execute(_logger: Logger, input: CalculateMemberRankUseCaseInput) {
		// リポジトリのインスタンス化
		const repo = this.repositoryFactory.create(this.db.getClient());

		// uidからメンバーを取得
		const member = await repo.member.findByUid(new MemberUid(input.uid));

		// 必須チェック
		if (!member) {
			throw new MemberNotFoundError();
		}

		// メンバーのランク取得
		const rank = new MemberRankService().calculate(member);

		return {
			rank,
		};
	}
}
