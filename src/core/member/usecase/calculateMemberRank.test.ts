import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "../../../infrastructure/database/database.js";
import type { PgDbClient } from "../../../infrastructure/database/drizzle/pg/client.js";
import type { DrizzleRepositoryFactory } from "../../../infrastructure/repository/drizzleRepositoryFactory.js";
import type { Logger } from "../../../shared/logger/logger.js";
import { Member } from "../domain/member.js";
import { MemberUid } from "../domain/memberUid.js";
import { CalculateMemberRankUseCase } from "./calculateMemberRank.js";
import { MemberNotFoundError } from "./errors.js";

// ロガーのモック化
const createMockLogger = (): Logger => ({
	info: vi.fn(),
	warn: vi.fn(),
	error: vi.fn(),
	debug: vi.fn(),
	withRequestId: vi.fn(),
});

// DBのモック化
const createMockDb = <T extends object>(mock: T): PgDbClient =>
	mock as unknown as PgDbClient;

let logger: Logger;

beforeEach(() => {
	logger = createMockLogger();
});

describe("CalculateMemberRankUseCase", () => {
	it("メンバーのランクを取得できること", async () => {
		// メンバーのモック
		const uid = "550e8400-e29b-41d4-a716-446655440000";

		const member = new Member(new MemberUid(uid), "山田", "太郎", 100_000);

		// Repositoryのモック化
		const findByUid = vi.fn().mockResolvedValue(member);

		const repository = {
			member: {
				findByUid,
			},
		};

		// DBのモック化
		const dbClient = createMockDb({});

		const getClient = vi.fn().mockReturnValue(dbClient);

		const db = {
			getClient,
		} as unknown as Database;

		// RepositoryFactoryのモック化
		const create = vi.fn().mockReturnValue(repository);

		const repositoryFactory = {
			create,
		} as unknown as DrizzleRepositoryFactory;

		// ユースケース作成
		const useCase = new CalculateMemberRankUseCase(db, repositoryFactory);

		// ユースケース実行
		const result = await useCase.execute(logger, {
			uid,
		});

		// 検証
		expect(result).toEqual({
			rank: "gold",
		});
		expect(findByUid).toHaveBeenCalledOnce();
	});

	it("メンバーが存在しない場合はエラーになること", async () => {
		// Repositoryのモック化
		const findByUid = vi.fn().mockResolvedValue(null);

		const repository = {
			member: {
				findByUid,
			},
		};

		// DBのモック化
		const dbClient = createMockDb({});

		const getClient = vi.fn().mockReturnValue(dbClient);

		const db = {
			getClient,
		} as unknown as Database;

		// RepositoryFactoryのモック化
		const create = vi.fn().mockReturnValue(repository);

		const repositoryFactory = {
			create,
		} as unknown as DrizzleRepositoryFactory;

		// ユースケース作成
		const useCase = new CalculateMemberRankUseCase(db, repositoryFactory);

		// ユースケース実行・検証
		await expect(
			useCase.execute(logger, {
				uid: "550e8400-e29b-41d4-a716-446655440000",
			}),
		).rejects.toBeInstanceOf(MemberNotFoundError);
	});
});
