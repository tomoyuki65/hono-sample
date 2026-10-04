import { describe, expect, it } from "vitest";
import { Member } from "./member.js";
import { MemberUid } from "./memberUid.js";

describe("Member", () => {
	it("メンバー情報を保持する", () => {
		const uid = new MemberUid("550e8400-e29b-41d4-a716-446655440000");

		const member = new Member(uid, "山田", "太郎", 10000);

		expect(member.uid).toBe(uid);
		expect(member.lastName).toBe("山田");
		expect(member.firstName).toBe("太郎");
		expect(member.totalPurchaseAmount).toBe(10000);
	});

	it("fullNameに姓と名を結合した名前を返す", () => {
		const member = new Member(
			new MemberUid("550e8400-e29b-41d4-a716-446655440000"),
			"山田",
			"太郎",
			10000,
		);

		expect(member.fullName).toBe("山田 太郎");
	});
});
