import { describe, expect, it } from "vitest";
import { Member } from "./member.js";
import { MemberRankService } from "./memberRankService.js";
import { MemberUid } from "./memberUid.js";

describe("MemberRankService", () => {
	const service = new MemberRankService();

	const createMember = (totalPurchaseAmount: number) => {
		return new Member(
			new MemberUid("550e8400-e29b-41d4-a716-446655440000"),
			"山田",
			"太郎",
			totalPurchaseAmount,
		);
	};

	it("合計購入金額が10,000円未満ならbronze", () => {
		const member = createMember(9_999);

		expect(service.calculate(member)).toBe("bronze");
	});

	it("合計購入金額が10,000円以上ならsilver", () => {
		const member = createMember(10_000);

		expect(service.calculate(member)).toBe("silver");
	});

	it("合計購入金額が100,000円以上ならgold", () => {
		const member = createMember(100_000);

		expect(service.calculate(member)).toBe("gold");
	});

	it("合計購入金額が1,000,000円以上ならplatinum", () => {
		const member = createMember(1_000_000);

		expect(service.calculate(member)).toBe("platinum");
	});
});
