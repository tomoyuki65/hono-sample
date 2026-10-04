import { eq } from "drizzle-orm";
import type { PgDbClient } from "../../../../../../infrastructure/database/drizzle/pg/client.js";
import { users } from "../../../../../../infrastructure/database/drizzle/pg/schema/users.js";
import { Member } from "../../../../domain/member.js";
import type { MemberRepository } from "../../../../domain/memberRepository.js";
import { MemberUid } from "../../../../domain/memberUid.js";

export class DrizzleMemberRepository implements MemberRepository {
	constructor(private readonly db: PgDbClient) {}

	async findByUid(uid: MemberUid): Promise<Member | null> {
		// 対象ユーザー取得
		const [user] = await this.db
			.select()
			.from(users)
			.where(eq(users.uid, uid.value))
			.limit(1);

		// ユーザー取得チェック
		if (!user) {
			return null;
		}

		return new Member(
			new MemberUid(user.uid),
			user.lastName,
			user.firstName,
			user.totalPurchaseAmount,
		);
	}
}
