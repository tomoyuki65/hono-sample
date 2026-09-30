import type { CloudflareConfig } from "../runtime/cloudflare/config.js";
import {
	SampleHelloUseCase,
	SampleTextUseCase,
} from "../supporting/sample/useCase.js";

export const createCloudflareContainer = (_config: CloudflareConfig) => {
	const sampleHelloUseCase = new SampleHelloUseCase();
	const sampleTextUseCase = new SampleTextUseCase();

	return {
		sampleHelloUseCase,
		sampleTextUseCase,
	};
};

export type CloudflareContainer = ReturnType<typeof createCloudflareContainer>;
