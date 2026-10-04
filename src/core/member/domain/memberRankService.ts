import type { Member } from "./member.js";

export type MemberRank = "bronze" | "silver" | "gold" | "platinum";

export class MemberRankService {
	calculate(member: Member): MemberRank {
		// 100万円以上でプラチナ
		if (member.totalPurchaseAmount >= 1_000_000) {
			return "platinum";
		}

		// 10万円以上でゴールド
		if (member.totalPurchaseAmount >= 100_000) {
			return "gold";
		}

		// 1万円以上でシルバー
		if (member.totalPurchaseAmount >= 10_000) {
			return "silver";
		}

		return "bronze";
	}
}
