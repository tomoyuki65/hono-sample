import { createCloudflareApp } from "./app.js";
import { createConfig } from "./config.js";

// サーバー起動処理
export default {
	fetch: (request: Request, env: Env, ctx: ExecutionContext) => {
		// コンフィグ作成
		const config = createConfig(env);

		// Cloudflare用のapp作成
		const app = createCloudflareApp(config);

		// 戻り値
		return app.fetch(request, env, ctx);
	},
};
