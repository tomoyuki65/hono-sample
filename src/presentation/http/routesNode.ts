import { Hono } from "hono";
import type { NodeContainer } from "../../di/nodeContainer.js";
import { createUserRoutes } from "../http/generic/user/routes.js";
import { createSampleRoutes } from "../http/supporting/sample/routes.js";

export const createRoutesNode = (container: NodeContainer) => {
	/******************************
	 * v1用のルーティング
	 ******************************/
	const v1 = new Hono();

	v1.route(
		"/sample",
		createSampleRoutes(
			container.sampleHelloUseCase,
			container.sampleTextUseCase,
		),
	);

	v1.route(
		"/users",
		createUserRoutes(
			container.createUserUseCase,
			container.findUsersUseCase,
			container.findUserUseCase,
			container.updateUserUseCase,
			container.deleteUserUseCase,
		),
	);

	/******************************
	 * ルーティング設定
	 ******************************/
	const routes = new Hono();

	routes.route("/v1", v1);

	return routes;
};
