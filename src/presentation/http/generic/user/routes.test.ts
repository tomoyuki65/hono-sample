import { Hono } from "hono";
import { requestId } from "hono/request-id";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
	CreateUserUseCase,
	DeleteUserUseCase,
	FindUsersUseCase,
	FindUserUseCase,
	UpdateUserUseCase,
} from "../../../../generic/user/useCase.js";
import { requestLogger } from "../../middleware/requestLogger.js";
import { createUserRoutes } from "./routes.js";

let app: Hono;

// UseCaseのモック
let createUserUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

let findUsersUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

let findUserUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

let updateUserUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

let deleteUserUseCase: {
	execute: ReturnType<typeof vi.fn>;
};

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

// テスト前の共通セットアップ
beforeEach(() => {
	// モックの初期化
	createUserUseCase = {
		execute: vi.fn().mockResolvedValue({
			uid: "550e8400-e29b-41d4-a716-446655440000",
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		}),
	};

	findUsersUseCase = {
		execute: vi.fn().mockResolvedValue([]),
	};

	findUserUseCase = {
		execute: vi.fn().mockResolvedValue({
			uid: "550e8400-e29b-41d4-a716-446655440000",
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		}),
	};

	updateUserUseCase = {
		execute: vi.fn().mockResolvedValue({
			uid: "550e8400-e29b-41d4-a716-446655440000",
			lastName: "山田",
			firstName: "次郎",
			totalPurchaseAmount: 2000,
		}),
	};

	deleteUserUseCase = {
		execute: vi.fn().mockResolvedValue({
			uid: "550e8400-e29b-41d4-a716-446655440000",
		}),
	};

	// ルーター設定
	const userRoutes = createUserRoutes(
		createUserUseCase as unknown as CreateUserUseCase,
		findUsersUseCase as unknown as FindUsersUseCase,
		findUserUseCase as unknown as FindUserUseCase,
		updateUserUseCase as unknown as UpdateUserUseCase,
		deleteUserUseCase as unknown as DeleteUserUseCase,
	);

	app = new Hono();
	app.use("*", requestId());
	app.use("*", requestLogger);
	app.route("/users", userRoutes);
});

describe("POST /user", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(201);
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
		expect(createUserUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		});
	});

	it("lastNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "太郎",
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("lastNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "あいうえおかきくけこ",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(201);
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("lastNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "あいうえおかきくけこさ",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "あいうえおかきくけこ",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(201);
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("firstNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "あいうえおかきくけこさ",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが0の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: 0,
			}),
		});

		// 検証
		expect(response.status).toBe(201);
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("totalPurchaseAmountがマイナスの場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: -1,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが文字列の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: "1000",
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});
});

describe("GET /user", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request("/users");

		// 検証
		expect(response.status).toBe(200);
		expect(findUsersUseCase.execute).toHaveBeenCalledTimes(1);
	});
});

describe("GET /user/:uid", () => {
	const uid = "550e8400-e29b-41d4-a716-446655440000";

	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`);

		// 検証
		expect(response.status).toBe(200);
		expect(findUserUseCase.execute).toHaveBeenCalledTimes(1);
		expect(findUserUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			uid,
		});
	});

	it("uidがUUID形式ではない場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users/invalid-uid");

		// 検証
		expect(response.status).toBe(400);
		expect(findUserUseCase.execute).not.toHaveBeenCalled();
	});
});

describe("PUT /user/:uid", () => {
	const uid = "550e8400-e29b-41d4-a716-446655440000";

	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "次郎",
				totalPurchaseAmount: 2000,
			}),
		});

		// 検証
		expect(response.status).toBe(200);
		expect(updateUserUseCase.execute).toHaveBeenCalledTimes(1);
		expect(updateUserUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			uid,
			lastName: "山田",
			firstName: "次郎",
			totalPurchaseAmount: 2000,
		});
	});

	it("uidがUUID形式ではない場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users/invalid-uid", {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "次郎",
				totalPurchaseAmount: 2000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("lastNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				firstName: "次郎",
				totalPurchaseAmount: 2000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				totalPurchaseAmount: 2000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "次郎",
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("lastNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "あいうえおかきくけこ",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(200);
		expect(updateUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("lastNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "あいうえおかきくけこさ",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "あいうえおかきくけこ",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(200);
		expect(updateUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("firstNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "あいうえおかきくけこさ",
				totalPurchaseAmount: 1000,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが0の場合に正常終了すること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: 0,
			}),
		});

		// 検証
		expect(response.status).toBe(200);
		expect(updateUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("totalPurchaseAmountがマイナスの場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				lastName: "山田",
				firstName: "次郎",
				totalPurchaseAmount: -1,
			}),
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});
});

describe("DELETE /user/:uid", () => {
	const uid = "550e8400-e29b-41d4-a716-446655440000";

	it("正常終了すること", async () => {
		// テスト実行
		const response = await app.request(`/users/${uid}`, {
			method: "DELETE",
		});

		// 検証
		expect(response.status).toBe(204);
		expect(deleteUserUseCase.execute).toHaveBeenCalledTimes(1);
		expect(deleteUserUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			uid,
		});
	});

	it("uidがUUID形式ではない場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await app.request("/users/invalid-uid", {
			method: "DELETE",
		});

		// 検証
		expect(response.status).toBe(400);
		expect(deleteUserUseCase.execute).not.toHaveBeenCalled();
	});
});
