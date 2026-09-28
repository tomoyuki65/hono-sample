import { serve } from "@hono/node-server";
import { createApp } from "../../app.js";
import { config } from "./config.js";

// app作成
export const app = createApp(config);

// サーバー設定
serve(
	{
		fetch: app.fetch,
		port: config.port,
	},
	(info) => {
		console.log(`Server is running on http://localhost:${info.port}`);
	},
);
