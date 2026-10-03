import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createNodeApp } from "../../../../runtime/node/app.js";
import type { NodeConfig } from "../../../../runtime/node/config.js";
import { config } from "../../../../runtime/node/config.js";

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

// テスト用コンフィグ変数
let testConfig: NodeConfig;

// テスト用クライアント作成関数
const createTestClient = (config: NodeConfig) => {
	return testClient(createNodeApp(config));
};

// テスト用クライアント変数
let client: ReturnType<typeof createTestClient>;

// テスト前の共通セットアップ
beforeEach(() => {
	testConfig = {
		...config,
	};

	client = createTestClient(testConfig);
});

describe("GET /api/v1/sample", () => {
	it("メッセージに「Hello World !!」を出力し、正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$get();

		// 検証
		expect(response.status).toBe(200);

		// レスポンス結果の検証
		const body = await response.json();
		expect(body).toEqual({
			message: "Hello World !!",
		});
	});
});

describe("POST /api/v1/sample", () => {
	it("メッセージに「サンプルテキスト！」を出力し、正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$post({
			json: {
				text: "サンプルテキスト！",
			},
		});

		// 検証
		expect(response.status).toBe(200);

		// レスポンス結果の検証
		const body = await response.json();
		expect(body).toEqual({
			message: "サンプルテキスト！",
		});
	});
});
