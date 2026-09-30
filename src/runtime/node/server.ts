import { serve } from "@hono/node-server";
import { createApp } from "../../app.js";
import { createNodeContainer } from "../../di/nodeContainer.js";
import { createRoutesNode } from "../../presentation/http/routesNode.js";
import { config } from "./config.js";

// DIコンテナ作成
const container = createNodeContainer(config);

// Node用のルーティング作成
const routes = createRoutesNode(container);

// app作成
export const app = createApp(config, routes);

// サーバー起動処理
serve(
	{
		fetch: app.fetch,
		port: config.port,
	},
	(info) => {
		console.log(`Server is running on http://localhost:${info.port}`);
	},
);
