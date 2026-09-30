import type { CloudflareContainer } from "./cloudflareContainer.js";
import type { NodeContainer } from "./nodeContainer.js";

export type Container = NodeContainer | CloudflareContainer;
