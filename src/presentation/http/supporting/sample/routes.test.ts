import { Hono } from "hono";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../../../app.js";
import type { NodeConfig } from "../../../../runtime/node/config.js";
import { config } from "../../../../runtime/node/config.js";
import type {
	SampleHelloUseCase,
	SampleTextUseCase,
} from "../../../../supporting/sample/useCase.js";
import { createSampleRoutes } from "./routes.js";

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

// UseCaseのモック
let sampleHelloUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

let sampleTextUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

// テスト用クライアント作成関数
const createTestClient = (config: NodeConfig) => {
	// ルーティング設定
	const v1 = new Hono().route(
		"/sample",
		createSampleRoutes(
			sampleHelloUseCase as SampleHelloUseCase,
			sampleTextUseCase as SampleTextUseCase,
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

// テスト前の共通セットアップ
beforeEach(() => {
	// モックの初期化
	sampleHelloUseCase = {
		execute: vi.fn().mockReturnValue({
			message: "Hello World !!",
		}),
	};

	sampleTextUseCase = {
		execute: vi.fn().mockReturnValue({
			message: "テキスト！",
		}),
	};

	testConfig = {
		...config,
	};

	client = createTestClient(testConfig);
});

describe("GET /api/v1/sample", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$get();

		// 検証
		expect(response.status).toBe(200);
		expect(sampleHelloUseCase.execute).toHaveBeenCalledTimes(1);
	});
});

describe("POST /api/v1/sample", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$post({
			json: {
				text: "サンプル！",
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(sampleTextUseCase.execute).toHaveBeenCalledTimes(1);
		expect(sampleTextUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			text: "サンプル！",
		});
	});

	it("textが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$post({
			json: {
				text: "",
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(sampleTextUseCase.execute).not.toHaveBeenCalled();
	});

	it("textが全角10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$post({
			json: {
				text: "あいうえおかきくけこ",
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(sampleTextUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("textが全角10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$post({
			json: {
				text: "あいうえおかきくけこさ",
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(sampleTextUseCase.execute).not.toHaveBeenCalled();
	});

	it("textが半角10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$post({
			json: {
				text: "abcdefghij",
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(sampleTextUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("textが半角10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.sample.$post({
			json: {
				text: "abcdefghijk",
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(sampleTextUseCase.execute).not.toHaveBeenCalled();
	});
});
