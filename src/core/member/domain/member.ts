import type { MemberUid } from "./memberUid.js";

export class Member {
	constructor(
		readonly uid: MemberUid,
		readonly lastName: string,
		readonly firstName: string,
		readonly totalPurchaseAmount: number,
	) {}

	// フルネームを出力するメソッド
	get fullName(): string {
		return `${this.lastName} ${this.firstName}`;
	}
}
