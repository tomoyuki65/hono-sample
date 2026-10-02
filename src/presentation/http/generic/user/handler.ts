import type { Context } from "hono";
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

export const createCreateUserHandler =
	(useCase: CreateUserUseCase) =>
	async (c: Context, input: CreateUserInput) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const result = await useCase.execute(logger, input);

		return c.json(result, 201);
	};

export const createFindUsersHandler =
	(useCase: FindUsersUseCase) => async (c: Context) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const result = await useCase.execute(logger);

		return c.json(result);
	};

export const createFindUserHandler =
	(useCase: FindUserUseCase) => async (c: Context, input: FindUserInput) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const result = await useCase.execute(logger, input);

		return c.json(result);
	};

export const createUpdateUserHandler =
	(useCase: UpdateUserUseCase) =>
	async (c: Context, input: UpdateUserInput) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const result = await useCase.execute(logger, input);

		return c.json(result);
	};

export const createDeleteUserHandler =
	(useCase: DeleteUserUseCase) =>
	async (c: Context, input: DeleteUserInput) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const _result = await useCase.execute(logger, input);

		return c.body(null, 204);
	};
