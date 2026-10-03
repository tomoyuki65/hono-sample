import {
	CreateUserUseCase,
	DeleteUserUseCase,
	FindUsersUseCase,
	FindUserUseCase,
	UpdateUserUseCase,
} from "../generic/user/useCase.js";
import { createDbPg } from "../infrastructure/database/drizzle/pg/client.js";
import type { NodeConfig } from "../runtime/node/config.js";
import {
	SampleHelloUseCase,
	SampleTextUseCase,
} from "../supporting/sample/useCase.js";

export const createNodeContainer = (config: NodeConfig) => {
	// DBインスタンスの初期化
	const dbPg = createDbPg(config.db);

	// サンプル関連のユースケースを初期化
	const sampleHelloUseCase = new SampleHelloUseCase();
	const sampleTextUseCase = new SampleTextUseCase();

	// ユーザー関連のユースケースを初期化
	const createUserUseCase = new CreateUserUseCase(dbPg.db);
	const findUsersUseCase = new FindUsersUseCase(dbPg.db);
	const findUserUseCase = new FindUserUseCase(dbPg.db);
	const updateUserUseCase = new UpdateUserUseCase(dbPg.db);
	const deleteUserUseCase = new DeleteUserUseCase(dbPg.db);

	return {
		sampleHelloUseCase,
		sampleTextUseCase,
		createUserUseCase,
		findUsersUseCase,
		findUserUseCase,
		updateUserUseCase,
		deleteUserUseCase,
	};
};

export type NodeContainer = ReturnType<typeof createNodeContainer>;
