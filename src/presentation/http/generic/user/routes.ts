import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type {
	CreateUserInput,
	CreateUserUseCase,
	DeleteUserInput,
	DeleteUserUseCase,
	FindUserInput,
	FindUsersUseCase,
	FindUserUseCase,
	UpdateUserInput,
	UpdateUserUseCase,
} from "../../../../generic/user/useCase.js";
import {
	createCreateUserHandler,
	createDeleteUserHandler,
	createFindUserHandler,
	createFindUsersHandler,
	createUpdateUserHandler,
} from "./handler.js";

// ユーザー作成用のリクエストボディスキーマ定義
const createUserRequestBodySchema = z.object({
	lastName: z
		.string()
		.min(1, "lastNameは必須です")
		.max(10, "lastNameは10文字以内で入力してください"),
	firstName: z
		.string()
		.min(1, "firstNameは必須です")
		.max(10, "firstNameは10文字以内で入力してください"),
	totalPurchaseAmount: z
		.number()
		.min(0, "totalPurchaseAmountは0以上の数値で入力してください"),
});

// ユーザー取得用のリクエストパラメータのスキーマ定義
const findUserRequestParamSchema = z.object({
	uid: z.uuid().min(1, "uidは必須です"),
});

// ユーザー更新用のリクエストパラメータのスキーマ定義
const updateUserRequestParamSchema = z.object({
	uid: z.uuid().min(1, "uidは必須です"),
});

// ユーザー更新用のリクエストボディスキーマ定義
const updateUserRequestBodySchema = z.object({
	lastName: z
		.string()
		.min(1, "lastNameは必須です")
		.max(10, "lastNameは10文字以内で入力してください"),
	firstName: z
		.string()
		.min(1, "firstNameは必須です")
		.max(10, "firstNameは10文字以内で入力してください"),
	totalPurchaseAmount: z
		.number()
		.min(0, "totalPurchaseAmountは0以上の数値で入力してください"),
});

// ユーザー削除用のリクエストパラメータのスキーマ定義
const deleteUserRequestParamSchema = z.object({
	uid: z.uuid().min(1, "uidは必須です"),
});

export const createUserRoutes = (
	createUserUseCase: CreateUserUseCase,
	findUsersUseCase: FindUsersUseCase,
	findUserUseCase: FindUserUseCase,
	updateUserUseCase: UpdateUserUseCase,
	deleteUserUseCase: DeleteUserUseCase,
) => {
	const routes = new Hono();

	// ユーザー作成
	routes.post("/", zValidator("json", createUserRequestBodySchema), (c) => {
		// バリデーション済みのリクエストパラメータを取得
		const { lastName, firstName, totalPurchaseAmount } = c.req.valid("json");

		// インプットパラメータ作成
		const input: CreateUserInput = {
			lastName,
			firstName,
			totalPurchaseAmount,
		};

		return createCreateUserHandler(createUserUseCase)(c, input);
	});

	// ユーザー一覧取得
	routes.get("/", createFindUsersHandler(findUsersUseCase));

	// ユーザー取得
	routes.get("/:uid", zValidator("param", findUserRequestParamSchema), (c) => {
		// バリデーション済みのリクエストパラメータを取得
		const { uid } = c.req.valid("param");

		// インプットパラメータ作成
		const input: FindUserInput = { uid };

		return createFindUserHandler(findUserUseCase)(c, input);
	});

	// ユーザー更新
	routes.put(
		"/:uid",
		zValidator("param", updateUserRequestParamSchema),
		zValidator("json", updateUserRequestBodySchema),
		(c) => {
			// バリデーション済みのリクエストパラメータを取得
			const { uid } = c.req.valid("param");
			const { lastName, firstName, totalPurchaseAmount } = c.req.valid("json");

			// インプットパラメータ作成
			const input: UpdateUserInput = {
				uid,
				lastName,
				firstName,
				totalPurchaseAmount,
			};

			return createUpdateUserHandler(updateUserUseCase)(c, input);
		},
	);

	// ユーザー削除
	routes.delete(
		"/:uid",
		zValidator("param", deleteUserRequestParamSchema),
		(c) => {
			// バリデーション済みのリクエストパラメータを取得
			const { uid } = c.req.valid("param");

			// インプットパラメータ作成
			const input: DeleteUserInput = { uid };

			return createDeleteUserHandler(deleteUserUseCase)(c, input);
		},
	);

	return routes;
};
