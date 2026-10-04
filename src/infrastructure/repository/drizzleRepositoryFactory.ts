import { DrizzleMemberRepository } from "../../core/member/infrastructure/persistence/pg/query/drizzleMemberRepository.js";
import type { PgDbClient } from "../database/drizzle/pg/client.js";

export class DrizzleRepositoryFactory {
	create(db: PgDbClient) {
		return {
			member: new DrizzleMemberRepository(db),
		};
	}
}
