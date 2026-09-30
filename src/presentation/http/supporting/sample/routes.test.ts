import { Hono } from "hono";
import { requestId } from "hono/request-id";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
	SampleHelloUseCase,
	SampleTextUseCase,
} from "../../../../supporting/sample/useCase.js";
import { requestLogger } from "../../middleware/requestLogger.js";
import { createSampleRoutes } from "./routes.js";

let app: Hono;

// UseCaseのモック
let sampleHelloUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

let sampleTextUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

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

	// ルーター設定
	const sampleRoutes = createSampleRoutes(
		sampleHelloUseCase as unknown as SampleHelloUseCase,
		sampleTextUseCase as unknown as SampleTextUseCase,
	);

	app = new Hono();
	app.use("*", requestId());
	app.use("*", requestLogger);
	app.route("/sample", sampleRoutes);
});

describe("GET /sample", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/sample");

		// 検証
		expect(response.status).toBe(200);
		expect(sampleHelloUseCase.execute).toHaveBeenCalledTimes(1);
	});
});

describe("POST /sample", () => {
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
		expect(sampleTextUseCase.execute).toHaveBeenCalledTimes(1);
		expect(sampleTextUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			text: "サンプル！",
		});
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
		expect(sampleTextUseCase.execute).not.toHaveBeenCalled();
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
		expect(sampleTextUseCase.execute).toHaveBeenCalledTimes(1);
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
		expect(sampleTextUseCase.execute).not.toHaveBeenCalled();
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
		expect(sampleTextUseCase.execute).toHaveBeenCalledTimes(1);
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
		expect(sampleTextUseCase.execute).not.toHaveBeenCalled();
	});
});
