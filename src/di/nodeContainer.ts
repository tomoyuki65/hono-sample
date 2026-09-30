import type { NodeConfig } from "../runtime/node/config.js";
import {
	SampleHelloUseCase,
	SampleTextUseCase,
} from "../supporting/sample/useCase.js";

export const createNodeContainer = (_config: NodeConfig) => {
	const sampleHelloUseCase = new SampleHelloUseCase();
	const sampleTextUseCase = new SampleTextUseCase();

	return {
		sampleHelloUseCase,
		sampleTextUseCase,
	};
};

export type NodeContainer = ReturnType<typeof createNodeContainer>;
