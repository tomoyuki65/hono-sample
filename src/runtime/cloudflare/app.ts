import { createApp } from "../../app.js";
import { createCloudflareContainer } from "../../di/cloudflareContainer.js";
import { createRoutesCloudflare } from "../../presentation/http/routesCloudflare.js";
import type { CloudflareConfig } from "./config.js";

// Cloudflare環境用のapp作成関数
export const createCloudflareApp = (config: CloudflareConfig) => {
	const container = createCloudflareContainer(config);

	return createApp(config).route("/api", createRoutesCloudflare(container));
};

export type CloudflareApp = ReturnType<typeof createCloudflareApp>;
