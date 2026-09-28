import { Hono } from "hono";
import { requestId } from "hono/request-id";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createContainer } from "../../../../di/container.js";
import { config } from "../../../../runtime/node/config.js";
import {
	createSampleHelloUseCase,
	createSampleTextUseCase,
} from "../../../../supporting/sample/useCase.js";
import { requestLogger } from "../../middleware/requestLogger.js";
import { createSampleRoutes } from "./routes.js";

let app: Hono;

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

// モック化
vi.mock("../../../../supporting/sample/useCase.js", () => ({
	createSampleHelloUseCase: vi.fn(),
	createSampleTextUseCase: vi.fn(),
}));

// テスト前の共通セットアップ
beforeEach(() => {
	// モックの戻り値設定
	vi.mocked(createSampleHelloUseCase).mockReturnValue(() => ({
		message: "Hello World !!",
	}));

	vi.mocked(createSampleTextUseCase).mockReturnValue(() => ({
		message: "テキスト！",
	}));

	// ルーター設定
	const container = createContainer(config);
	const sampleRoutes = createSampleRoutes(container);
	app = new Hono();
	app.use("*", requestId());
	app.use("*", requestLogger);
	app.route("/sample", sampleRoutes);
});

describe("GET /", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/sample");

		// 検証
		expect(response.status).toBe(200);
		expect(createSampleHelloUseCase).toHaveBeenCalledTimes(1);
	});
});

describe("POST /", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/sample", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				text: "サンプル！",
			}),
		});

		// 検証
		expect(response.status).toBe(200);
		expect(createSampleTextUseCase).toHaveBeenCalledTimes(1);
	});

	it("textが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/sample", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				text: "",
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createSampleTextUseCase).toHaveBeenCalledTimes(1);
	});

	it("textが全角10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/sample", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				text: "あいうえおかきくけこ",
			}),
		});

		// 検証
		expect(response.status).toBe(200);
		expect(createSampleTextUseCase).toHaveBeenCalledTimes(1);
	});

	it("textが全角10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/sample", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				text: "あいうえおかきくけこさ",
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createSampleTextUseCase).toHaveBeenCalledTimes(1);
	});

	it("textが半角10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/sample", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				text: "abcdefghij",
			}),
		});

		// 検証
		expect(response.status).toBe(200);
		expect(createSampleTextUseCase).toHaveBeenCalledTimes(1);
	});

	it("textが半角10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/sample", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				text: "abcdefghijk",
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createSampleTextUseCase).toHaveBeenCalledTimes(1);
	});
});
