import { createApp } from "../../app.js";
import { createNodeContainer } from "../../di/nodeContainer.js";
import type { DbPg } from "../../infrastructure/database/drizzle/pg/client.js";
import { createRoutesNode } from "../../presentation/http/routesNode.js";
import type { NodeConfig } from "./config.js";

// Node.js環境用のapp作成関数
export const createNodeApp = (config: NodeConfig, dbPg?: DbPg) => {
	const container = createNodeContainer(config, dbPg);

	return createApp(config).route("/api", createRoutesNode(container));
};

export type NodeApp = ReturnType<typeof createNodeApp>;
