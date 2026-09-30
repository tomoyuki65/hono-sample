import { createApp } from "../../app.js";
import { createCloudflareContainer } from "../../di/cloudflareContainer.js";
import { createRoutesCloudflare } from "../../presentation/http/routesCloudflare.js";
import { createConfig } from "./config.js";

// サーバー起動処理
export default {
	fetch: (request: Request, env: Env, ctx: ExecutionContext) => {
		// コンフィグ作成
		const config = createConfig(env);

		// DIコンテナ作成
		const container = createCloudflareContainer(config);

		// Cloudflare用のルーティング作成
		const routes = createRoutesCloudflare(container);

		// app作成
		const app = createApp(config, routes);

		// 戻り値
		return app.fetch(request, env, ctx);
	},
};
