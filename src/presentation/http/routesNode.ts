import { Hono } from "hono";
import type { NodeContainer } from "../../di/nodeContainer.js";
import { createUserRoutes } from "../http/generic/user/routes.js";
import { createSampleRoutes } from "../http/supporting/sample/routes.js";
import { createMemberRoutes } from "./core/member/routes.js";

export const createRoutesNode = (container: NodeContainer) => {
	/******************************
	 * v1用のルーティング
	 ******************************/
	// Honoでルーティングを作る際は、メソッドチェーン推薦
	const v1 = new Hono()
		.route(
			"/sample",
			createSampleRoutes(
				container.sampleHelloUseCase,
				container.sampleTextUseCase,
			),
		)
		.route(
			"/users",
			createUserRoutes(
				container.createUserUseCase,
				container.findUsersUseCase,
				container.findUserUseCase,
				container.updateUserUseCase,
				container.deleteUserUseCase,
			),
		)
		.route(
			"/members",
			createMemberRoutes(container.calculateMemberRankUseCase),
		);

	/******************************
	 * ルーティング設定
	 ******************************/
	return new Hono().route("/v1", v1);
};
