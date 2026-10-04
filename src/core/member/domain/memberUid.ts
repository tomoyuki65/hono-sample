export class MemberUid {
	constructor(readonly value: string) {
		if (!MemberUid.isValid(value)) {
			throw new Error(`Invalid MemberUid: ${value}`);
		}
	}

	// uuid形式チェック
	private static isValid(value: string): boolean {
		return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
			value,
		);
	}
}
