import { Hono } from "hono";
import type { CloudflareContainer } from "../../di/cloudflareContainer.js";
import { createSampleRoutes } from "../http/supporting/sample/routes.js";

export const createRoutesCloudflare = (container: CloudflareContainer) => {
	/******************************
	 * v1用のルーティング
	 ******************************/
	// Honoでルーティングを作る際は、メソッドチェーン推薦
	const v1 = new Hono().route(
		"/sample",
		createSampleRoutes(
			container.sampleHelloUseCase,
			container.sampleTextUseCase,
		),
	);

	/******************************
	 * ルーティング設定
	 ******************************/
	return new Hono().route("/v1", v1);
};
