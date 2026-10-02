import { Hono } from "hono";
import type { CloudflareContainer } from "../../di/cloudflareContainer.js";
import { createSampleRoutes } from "../http/supporting/sample/routes.js";

export const createRoutesCloudflare = (container: CloudflareContainer) => {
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

	/******************************
	 * ルーティング設定
	 ******************************/
	const routes = new Hono();

	routes.route("/v1", v1);

	return routes;
};
