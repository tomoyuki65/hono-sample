import { describe, expect, it, vi } from "vitest";
import { app } from "../../../../runtime/node/server.js";

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

describe("GET /api/v1/sample", () => {
	it("メッセージに「Hello World !!」を出力し、正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/api/v1/sample");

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
		const response = await app.request("/api/v1/sample", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				text: "サンプルテキスト！",
			}),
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
