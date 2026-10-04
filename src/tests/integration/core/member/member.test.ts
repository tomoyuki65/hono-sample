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

// テスト用クライアント作成関数
const createTestClient = (config: NodeConfig) => {
	return testClient(createNodeApp(config));
};

// テスト用クライアント変数
let client: ReturnType<typeof createTestClient>;

let testDbPg: DbPg;

// テスト用コンフィグ変数
let testConfig: NodeConfig;

// テスト前の共通セットアップ
beforeEach(() => {
	testConfig = {
		...config,
		db: {
			...config.db,
			name: "testing-db-pg",
		},
	};

	client = createTestClient(testConfig);
	testDbPg = createDbPg(testConfig.db);
});

// テスト後の共通クリーンアップ
afterEach(async () => {
	await testDbPg.db.delete(users);
	await testDbPg.pool.end();
});

describe("GET /api/v1/members/:uid/rank", () => {
	it("対象メンバーのランクを取得し、正常終了すること", async () => {
		// テストデータ登録
		const [resultUser] = await testDbPg.db
			.insert(users)
			.values([
				{
					lastName: "山田",
					firstName: "太郎",
					totalPurchaseAmount: 10_000,
				},
			])
			.returning();

		// テスト実行
		const response = await client.api.v1.members[":uid"].rank.$get({
			param: {
				uid: resultUser.uid,
			},
		});

		// 検証
		expect(response.status).toBe(200);

		// レスポンス結果の検証
		const body = await response.json();
		expect(body).toEqual({
			rank: "silver",
		});
	});
});
