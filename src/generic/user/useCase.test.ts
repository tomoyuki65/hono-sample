import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PgDatabase } from "../../infrastructure/database/drizzle/pg/client.js";
import type { Logger } from "../../shared/logger/logger.js";
import { UserNotFoundError } from "./errors.js";
import {
	CreateUserUseCase,
	DeleteUserUseCase,
	FindUsersUseCase,
	FindUserUseCase,
	UpdateUserUseCase,
} from "./useCase.js";

// ロガーのモック化
const createMockLogger = (): Logger => ({
	info: vi.fn(),
	warn: vi.fn(),
	error: vi.fn(),
	debug: vi.fn(),
	withRequestId: vi.fn(),
});

// DBのモック化
const createMockDb = <T extends object>(mock: T): PgDatabase =>
	mock as unknown as PgDatabase;

let logger: Logger;

// テスト前の共通セットアップ
beforeEach(() => {
	logger = createMockLogger();
});

describe("CreateUserUseCase", () => {
	it("ユーザーを作成できること", async () => {
		// DBのモック化
		const user = {
			uid: "00000000-0000-0000-0000-000000000001",
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		};
		const returning = vi.fn().mockResolvedValue([user]);
		const values = vi.fn().mockReturnValue({ returning });
		const insert = vi.fn().mockReturnValue({ values });
		const db = createMockDb({
			insert,
		});

		// ユースケース作成
		const useCase = new CreateUserUseCase(db);

		// ユースケース実行
		const result = await useCase.execute(logger, {
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		});

		// 検証
		expect(result).toEqual(user);

		expect(logger.info).toHaveBeenCalledWith("Create user", {
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		});

		expect(values).toHaveBeenCalledWith({
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		});
	});
});

describe("FindUsersUseCase", () => {
	it("全てのユーザーを取得できること", async () => {
		// DBのモック化
		const users = [
			{
				uid: "00000000-0000-0000-0000-000000000001",
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			},
			{
				uid: "00000000-0000-0000-0000-000000000002",
				lastName: "佐藤",
				firstName: "花子",
				totalPurchaseAmount: 2000,
			},
		];
		const from = vi.fn().mockResolvedValue(users);
		const select = vi.fn().mockReturnValue({ from });
		const db = createMockDb({
			select,
		});

		// ユースケース作成
		const useCase = new FindUsersUseCase(db);

		// ユースケース実行
		const result = await useCase.execute(logger);

		// 検証
		expect(result).toEqual(users);

		expect(logger.info).toHaveBeenCalledWith("Find users");
	});
});

describe("FindUserUseCase", () => {
	it("指定したユーザーを取得できること", async () => {
		// DBのモック化
		const user = {
			uid: "00000000-0000-0000-0000-000000000001",
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		};
		const limit = vi.fn().mockResolvedValue([user]);
		const where = vi.fn().mockReturnValue({ limit });
		const from = vi.fn().mockReturnValue({ where });
		const select = vi.fn().mockReturnValue({ from });
		const db = createMockDb({
			select,
		});

		// ユースケース作成
		const useCase = new FindUserUseCase(db);

		// ユースケース実行
		const result = await useCase.execute(logger, {
			uid: user.uid,
		});

		// 検証
		expect(result).toEqual(user);

		expect(logger.info).toHaveBeenCalledWith("Find user", {
			uid: user.uid,
		});

		expect(limit).toHaveBeenCalledWith(1);
	});

	it("ユーザーが存在しない場合は空オブジェクトを返すこと", async () => {
		// DBのモック化
		const limit = vi.fn().mockResolvedValue([]);
		const where = vi.fn().mockReturnValue({ limit });
		const from = vi.fn().mockReturnValue({ where });
		const select = vi.fn().mockReturnValue({ from });
		const db = createMockDb({
			select,
		});

		// ユースケース作成
		const useCase = new FindUserUseCase(db);

		// ユースケース実行
		const result = await useCase.execute(logger, {
			uid: "00000000-0000-0000-0000-000000000099",
		});

		// 検証
		expect(result).toEqual({});

		expect(logger.info).toHaveBeenCalledWith("Find user", {
			uid: "00000000-0000-0000-0000-000000000099",
		});
	});
});

describe("UpdateUserUseCase", () => {
	it("ユーザーを更新できること", async () => {
		// DBのモック化
		const user = {
			uid: "00000000-0000-0000-0000-000000000001",
			lastName: "山田",
			firstName: "次郎",
			totalPurchaseAmount: 3000,
		};
		const returning = vi.fn().mockResolvedValue([user]);
		const where = vi.fn().mockReturnValue({ returning });
		const set = vi.fn().mockReturnValue({ where });
		const update = vi.fn().mockReturnValue({ set });
		const transaction = vi.fn(async (callback) => {
			return callback({
				update,
			});
		});
		const db = createMockDb({
			transaction,
		});

		// ユースケース作成
		const useCase = new UpdateUserUseCase(db);

		// ユースケース実行
		const result = await useCase.execute(logger, {
			uid: user.uid,
			lastName: "山田",
			firstName: "次郎",
			totalPurchaseAmount: 3000,
		});

		// 検証
		expect(result).toEqual(user);

		expect(logger.info).toHaveBeenCalledWith("Update user", {
			uid: user.uid,
			lastName: "山田",
			firstName: "次郎",
			totalPurchaseAmount: 3000,
		});

		expect(set).toHaveBeenCalledWith({
			lastName: "山田",
			firstName: "次郎",
			totalPurchaseAmount: 3000,
			updatedAt: expect.any(Date),
		});
	});

	it("ユーザーが存在しない場合はUserNotFoundErrorを投げること", async () => {
		// DBのモック化
		const returning = vi.fn().mockResolvedValue([]);
		const where = vi.fn().mockReturnValue({ returning });
		const set = vi.fn().mockReturnValue({ where });
		const update = vi.fn().mockReturnValue({ set });
		const transaction = vi.fn(async (callback) => {
			return callback({
				update,
			});
		});
		const db = createMockDb({
			transaction,
		});

		// ユースケース作成
		const useCase = new UpdateUserUseCase(db);

		// ユースケース実行・検証
		await expect(
			useCase.execute(logger, {
				uid: "00000000-0000-0000-0000-000000000099",
				lastName: "山田",
				firstName: "次郎",
				totalPurchaseAmount: 3000,
			}),
		).rejects.toBeInstanceOf(UserNotFoundError);

		expect(logger.info).toHaveBeenCalledWith("Update user", {
			uid: "00000000-0000-0000-0000-000000000099",
			lastName: "山田",
			firstName: "次郎",
			totalPurchaseAmount: 3000,
		});
	});
});

describe("DeleteUserUseCase", () => {
	it("ユーザーを削除できること", async () => {
		// DBのモック化
		const user = {
			uid: "00000000-0000-0000-0000-000000000001",
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		};
		const returning = vi.fn().mockResolvedValue([user]);
		const where = vi.fn().mockReturnValue({ returning });
		const deleteUser = vi.fn().mockReturnValue({ where });
		const db = createMockDb({
			delete: deleteUser,
		});

		// ユースケース作成
		const useCase = new DeleteUserUseCase(db);

		// ユースケース実行
		const result = await useCase.execute(logger, {
			uid: user.uid,
		});

		// 検証
		expect(result).toEqual(user);

		expect(logger.info).toHaveBeenCalledWith("Delete user", {
			uid: user.uid,
		});
	});

	it("ユーザーが存在しない場合はUserNotFoundErrorを投げること", async () => {
		// DBのモック化
		const returning = vi.fn().mockResolvedValue([]);
		const where = vi.fn().mockReturnValue({ returning });
		const deleteUser = vi.fn().mockReturnValue({ where });
		const db = createMockDb({
			delete: deleteUser,
		});

		// ユースケース作成
		const useCase = new DeleteUserUseCase(db);

		// ユースケース実行・検証
		await expect(
			useCase.execute(logger, {
				uid: "00000000-0000-0000-0000-000000000099",
			}),
		).rejects.toBeInstanceOf(UserNotFoundError);

		expect(logger.info).toHaveBeenCalledWith("Delete user", {
			uid: "00000000-0000-0000-0000-000000000099",
		});
	});
});
