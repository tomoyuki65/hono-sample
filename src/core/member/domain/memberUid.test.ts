import { describe, expect, it } from "vitest";
import { MemberUid } from "./memberUid.js";

describe("MemberUid", () => {
	it("有効なUUIDをMemberUidとして生成できる", () => {
		const value = "550e8400-e29b-41d4-a716-446655440000";

		const memberUid = new MemberUid(value);

		expect(memberUid.value).toBe(value);
	});

	it("不正なUUIDの場合はエラーになる", () => {
		expect(() => {
			new MemberUid("invalid-uuid");
		}).toThrow("Invalid MemberUid: invalid-uuid");
	});

	it("空文字の場合はエラーになる", () => {
		expect(() => {
			new MemberUid("");
		}).toThrow("Invalid MemberUid: ");
	});
});
