import type { Member } from "./member.js";
import type { MemberUid } from "./memberUid.js";

export interface MemberRepository {
	findByUid(uid: MemberUid): Promise<Member | null>;
}
