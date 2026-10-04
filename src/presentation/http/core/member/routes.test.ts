import { Hono } from "hono";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../../../app.js";
import type { CalculateMemberRankUseCase } from "../../../../core/member/usecase/calculateMemberRank.js";
import type { NodeConfig } from "../../../../runtime/node/config.js";
import { config } from "../../../../runtime/node/config.js";
import { createMemberRoutes } from "./routes.js";

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

// UseCaseのモック
type MockUseCase = {
	execute: ReturnType<typeof vi.fn>;
};
let calculateMemberRankUseCase: MockUseCase;

// テスト用クライアント作成関数
const createTestClient = (config: NodeConfig) => {
	// ルーティング設定
	const v1 = new Hono().route(
		"/members",
		createMemberRoutes(
			calculateMemberRankUseCase as unknown as CalculateMemberRankUseCase,
		),
	);
	const routes = new Hono().route("/v1", v1);
	const app = createApp(config).route("/api", routes);

	return testClient(app);
};

// テスト用クライアント変数
let client: ReturnType<typeof createTestClient>;

// テスト用コンフィグ変数
let testConfig: NodeConfig;

// テストデータ用のUID
let uid: string;

// テスト前の共通セットアップ
beforeEach(() => {
	// モックの初期化
	calculateMemberRankUseCase = {
		execute: vi.fn().mockResolvedValue({
			rank: "gold",
		}),
	};

	testConfig = {
		...config,
	};

	client = createTestClient(testConfig);

	uid = "550e8400-e29b-41d4-a716-446655440000";
});

describe("GET /api/v1/members/:uid/rank", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.members[":uid"].rank.$get({
			param: {
				uid: uid,
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(calculateMemberRankUseCase.execute).toHaveBeenCalledTimes(1);
		expect(calculateMemberRankUseCase.execute).toHaveBeenCalledWith(
			expect.anything(),
			{
				uid,
			},
		);
	});

	it("uidがUUID形式ではない場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.members[":uid"].rank.$get({
			param: {
				uid: "invalid-uid",
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(calculateMemberRankUseCase.execute).not.toHaveBeenCalled();
	});
});
