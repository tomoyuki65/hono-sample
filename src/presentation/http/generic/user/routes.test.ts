import { Hono } from "hono";
import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../../../app.js";
import type {
	CreateUserUseCase,
	DeleteUserUseCase,
	FindUsersUseCase,
	FindUserUseCase,
	UpdateUserUseCase,
} from "../../../../generic/user/useCase.js";
import type { NodeConfig } from "../../../../runtime/node/config.js";
import { config } from "../../../../runtime/node/config.js";
import { createUserRoutes } from "./routes.js";

// ログ出力の無効化
vi.spyOn(console, "log").mockImplementation(() => {});

// UseCaseのモック
type MockUseCase = {
	execute: ReturnType<typeof vi.fn>;
};
let createUserUseCase: MockUseCase;
let findUsersUseCase: MockUseCase;
let findUserUseCase: MockUseCase;
let updateUserUseCase: MockUseCase;
let deleteUserUseCase: MockUseCase;

// テスト用クライアント作成関数
const createTestClient = (config: NodeConfig) => {
	// ルーティング設定
	const v1 = new Hono().route(
		"/users",
		createUserRoutes(
			createUserUseCase as unknown as CreateUserUseCase,
			findUsersUseCase as unknown as FindUsersUseCase,
			findUserUseCase as unknown as FindUserUseCase,
			updateUserUseCase as unknown as UpdateUserUseCase,
			deleteUserUseCase as unknown as DeleteUserUseCase,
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

	testConfig = {
		...config,
	};

	client = createTestClient(testConfig);

	uid = "550e8400-e29b-41d4-a716-446655440000";
});

describe("POST /api/v1/users", () => {
	it("正常終了すること", async () => {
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
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
		expect(createUserUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			lastName: "山田",
			firstName: "太郎",
			totalPurchaseAmount: 1000,
		});
	});

	it("lastNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			} as never,
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "山田",
				totalPurchaseAmount: 1000,
			} as never,
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "山田",
				firstName: "太郎",
			} as never,
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("lastNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "あいうえおかきくけこ",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(201);
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("lastNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "あいうえおかきくけこさ",
				firstName: "太郎",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "山田",
				firstName: "あいうえおかきくけこ",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(201);
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("firstNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "山田",
				firstName: "あいうえおかきくけこさ",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが0の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: 0,
			},
		});

		// 検証
		expect(response.status).toBe(201);
		expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("totalPurchaseAmountがマイナスの場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: -1,
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが文字列の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$post({
			json: {
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: "1000",
			} as never,
		});

		// 検証
		expect(response.status).toBe(400);
		expect(createUserUseCase.execute).not.toHaveBeenCalled();
	});
});

describe("GET /api/v1/users", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users.$get();

		// 検証
		expect(response.status).toBe(200);
		expect(findUsersUseCase.execute).toHaveBeenCalledTimes(1);
	});
});

describe("GET /api/v1/users/:uid", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$get({
			param: {
				uid: uid,
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(findUserUseCase.execute).toHaveBeenCalledTimes(1);
		expect(findUserUseCase.execute).toHaveBeenCalledWith(expect.anything(), {
			uid,
		});
	});

	it("uidがUUID形式ではない場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$get({
			param: {
				uid: "invalid-uid",
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(findUserUseCase.execute).not.toHaveBeenCalled();
	});
});

describe("PUT /api/v1/users/:uid", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "山田",
				firstName: "次郎",
				totalPurchaseAmount: 2000,
			},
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
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: "invalid-uid",
			},
			json: {
				lastName: "山田",
				firstName: "次郎",
				totalPurchaseAmount: 2000,
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("lastNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				firstName: "次郎",
				totalPurchaseAmount: 2000,
			} as never,
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "山田",
				totalPurchaseAmount: 2000,
			} as never,
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが未指定の場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "山田",
				firstName: "次郎",
			} as never,
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("lastNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "あいうえおかきくけこ",
				firstName: "次郎",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(updateUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("lastNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "あいうえおかきくけこさ",
				firstName: "次郎",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("firstNameが10文字以内の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "山田",
				firstName: "あいうえおかきくけこ",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(updateUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("firstNameが10文字を超えている場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "山田",
				firstName: "あいうえおかきくけこさ",
				totalPurchaseAmount: 1000,
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});

	it("totalPurchaseAmountが0の場合に正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: 0,
			},
		});

		// 検証
		expect(response.status).toBe(200);
		expect(updateUserUseCase.execute).toHaveBeenCalledTimes(1);
	});

	it("totalPurchaseAmountがマイナスの場合にバリデーションエラーになること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$put({
			param: {
				uid: uid,
			},
			json: {
				lastName: "山田",
				firstName: "太郎",
				totalPurchaseAmount: -1,
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(updateUserUseCase.execute).not.toHaveBeenCalled();
	});
});

describe("DELETE /api/v1/users/:uid", () => {
	it("正常終了すること", async () => {
		// テスト実行
		const response = await client.api.v1.users[":uid"].$delete({
			param: {
				uid: uid,
			},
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
		const response = await client.api.v1.users[":uid"].$delete({
			param: {
				uid: "invalid-uid",
			},
		});

		// 検証
		expect(response.status).toBe(400);
		expect(deleteUserUseCase.execute).not.toHaveBeenCalled();
	});
});
