import { Hono } from "hono";
import type { Container } from "../../di/container.js";
import { createSampleRoutes } from "./supporting/sample/routes.js";

export const createRoutesV1 = (container: Container) => {
	const routes = new Hono();

	// ルーティング設定
	routes.route("/sample", createSampleRoutes(container));

	return routes;
};
