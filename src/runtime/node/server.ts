import { serve } from "@hono/node-server";
import { createNodeApp } from "./app.js";
import { config } from "./config.js";

// Node.js環境用のapp作成
const app = createNodeApp(config);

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
