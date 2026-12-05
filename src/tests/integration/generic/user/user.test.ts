import { eq } from "drizzle-orm";
import { testClient } from "hono/testing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DbPg } from "../../../../infrastructure/database/drizzle/pg/client.js";
import { createDbPg } from "../../../../infrastructure/database/drizzle/pg/client.js";
import { users } from "../../../../infrastructure/database/drizzle/pg/schema/users.js";
import { createNodeApp } from "../../../../runtime/node/app.js";
import type { NodeConfig } from "../../../../runtime/node/config.js";
import { config } from "../../../../runtime/node/config.js";

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

// ロールバック用のエラー定義
const rollbackError = new Error("ROLLBACK");

// テスト用DB変数
let testDbPg: DbPg;

// テスト用コンフィグ変数
let testConfig: NodeConfig;

// テスト用クライアント作成関数
const createTestClient = (tx: typeof testDbPg.db) => {
	return testClient(
		createNodeApp(testConfig, {
			...testDbPg,
			db: tx,
		}),
	);
};

// テスト前の共通セットアップ
beforeEach(() => {
	testConfig = {
		...config,
		db: {
			...config.db,
			name: "testing-db-pg",
		},
	};

	testDbPg = createDbPg(testConfig.db);
});

// テスト後の共通クリーンアップ
afterEach(async () => {
	await testDbPg.pool.end();
});

describe("POST /api/v1/users", () => {
	it("ユーザーが新規作成され、正常終了すること", async () => {
		try {
			await testDbPg.db.transaction(async (tx) => {
				// テスト用クライアント作成
				const client = createTestClient(tx);

				// テスト実行
				const response = await client.api.v1.users.$post({
					json: {
						lastName: "山田",
						firstName: "太郎",
						totalPurchaseAmount: 1000,
					},
				});

				// 検証
				expect(response.status).toBe(201);

				// レスポンス結果の検証
				type CreateUserResponse = {
					id: number;
					uid: string;
					lastName: string;
					firstName: string;
					totalPurchaseAmount: number;
					createdAt: string;
					updatedAt: string;
				};
				const body = (await response.json()) as CreateUserResponse;
				expect(body).toEqual({
					id: expect.any(Number),
					uid: expect.any(String),
					lastName: "山田",
					firstName: "太郎",
					totalPurchaseAmount: 1000,
					createdAt: expect.any(String),
					updatedAt: expect.any(String),
				});

				// DBに保存されていることを検証
				const [user] = await tx
					.select()
					.from(users)
					.where(eq(users.uid, body.uid))
					.limit(1);

				expect(user).toEqual({
					id: body.id,
					uid: body.uid,
					lastName: body.lastName,
					firstName: body.firstName,
					totalPurchaseAmount: body.totalPurchaseAmount,
					createdAt: new Date(body.createdAt),
					updatedAt: new Date(body.updatedAt),
				});

				// ロールバック処理
				throw rollbackError;
			});
		} catch (error) {
			if (error !== rollbackError) {
				throw error;
			}
		}
	});
});

describe("GET /api/v1/users", () => {
	it("全てのユーザーを取得し、正常終了すること", async () => {
		try {
			await testDbPg.db.transaction(async (tx) => {
				// テスト用クライアント作成
				const client = createTestClient(tx);

				// テストデータ登録
				const resultUsers = await tx
					.insert(users)
					.values([
						{
							lastName: "山田",
							firstName: "太郎",
							totalPurchaseAmount: 1000,
						},
						{
							lastName: "佐藤",
							firstName: "花子",
							totalPurchaseAmount: 2000,
						},
					])
					.returning();
				const expectedUsers = resultUsers.map((user) => ({
					...user,
					createdAt: user.createdAt.toISOString(),
					updatedAt: user.updatedAt.toISOString(),
				}));

				// テスト実行
				const response = await client.api.v1.users.$get();

				// 検証
				expect(response.status).toBe(200);

				// レスポンス結果の検証
				const body = await response.json();
				expect(body).toHaveLength(2);
				expect(body).toEqual(expectedUsers);

				// ロールバック処理
				throw rollbackError;
			});
		} catch (error) {
			if (error !== rollbackError) {
				throw error;
			}
		}
	});
});

describe("GET /api/v1/users/:uid", () => {
	it("対象ユーザーを取得し、正常終了すること", async () => {
		try {
			await testDbPg.db.transaction(async (tx) => {
				// テスト用クライアント作成
				const client = createTestClient(tx);

				// テストデータ登録
				const [resultUser] = await tx
					.insert(users)
					.values({
						lastName: "山田",
						firstName: "太郎",
						totalPurchaseAmount: 1000,
					})
					.returning();

				const expectedUser = {
					...resultUser,
					createdAt: resultUser.createdAt.toISOString(),
					updatedAt: resultUser.updatedAt.toISOString(),
				};

				// テスト実行
				const response = await client.api.v1.users[":uid"].$get({
					param: {
						uid: resultUser.uid,
					},
				});

				// 検証
				expect(response.status).toBe(200);

				// レスポンス結果の検証
				const body = await response.json();
				expect(body).toEqual(expectedUser);

				// ロールバック処理
				throw rollbackError;
			});
		} catch (error) {
			if (error !== rollbackError) {
				throw error;
			}
		}
	});
});

describe("PUT /api/v1/users/:uid", () => {
	it("対象ユーザーを更新し、正常終了すること", async () => {
		try {
			await testDbPg.db.transaction(async (tx) => {
				// テスト用クライアント作成
				const client = createTestClient(tx);

				// テストデータ登録
				const [resultUser] = await tx
					.insert(users)
					.values({
						lastName: "山田",
						firstName: "太郎",
						totalPurchaseAmount: 1000,
					})
					.returning();

				const expectedUser = {
					...resultUser,
					lastName: "佐藤",
					firstName: "二郎",
					totalPurchaseAmount: 2000,
					createdAt: resultUser.createdAt.toISOString(),
					updatedAt: expect.any(String),
				};

				// テスト実行
				const response = await client.api.v1.users[":uid"].$put({
					param: {
						uid: resultUser.uid,
					},
					json: {
						lastName: expectedUser.lastName,
						firstName: expectedUser.firstName,
						totalPurchaseAmount: expectedUser.totalPurchaseAmount,
					},
				});

				// 検証
				expect(response.status).toBe(200);

				// レスポンス結果の検証
				const body = await response.json();
				expect(body).toEqual(expectedUser);
				expect(body.createdAt).toBe(expectedUser.createdAt);
				expect(body.updatedAt).not.toBe(expectedUser.createdAt);

				// ロールバック処理
				throw rollbackError;
			});
		} catch (error) {
			if (error !== rollbackError) {
				throw error;
			}
		}
	});
});

describe("DELETE /api/v1/users/:uid", () => {
	it("対象ユーザーを削除し、正常終了すること", async () => {
		try {
			await testDbPg.db.transaction(async (tx) => {
				// テスト用クライアント作成
				const client = createTestClient(tx);

				// テストデータ登録
				const [resultUser] = await tx
					.insert(users)
					.values({
						lastName: "山田",
						firstName: "太郎",
						totalPurchaseAmount: 1000,
					})
					.returning();

				// テスト実行
				const response = await client.api.v1.users[":uid"].$delete({
					param: {
						uid: resultUser.uid,
					},
				});

				// 検証
				expect(response.status).toBe(204);

				// DBから削除されていることを確認
				const deletedUsers = await tx
					.select()
					.from(users)
					.where(eq(users.uid, resultUser.uid));

				expect(deletedUsers).toHaveLength(0);

				// ロールバック処理
				throw rollbackError;
			});
		} catch (error) {
			if (error !== rollbackError) {
				throw error;
			}
		}
	});
});
