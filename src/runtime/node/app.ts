import { createApp } from "../../app.js";
import { createNodeContainer } from "../../di/nodeContainer.js";
import { createRoutesNode } from "../../presentation/http/routesNode.js";
import type { NodeConfig } from "./config.js";

// Node.js環境用のapp作成関数
export const createNodeApp = (config: NodeConfig) => {
	const container = createNodeContainer(config);

	return createApp(config).route("/api", createRoutesNode(container));
};

export type createNodeApp = ReturnType<typeof createNodeApp>;
