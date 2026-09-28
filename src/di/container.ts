import type { AppConfig } from "../app.js";
import {
	createSampleHelloUseCase,
	createSampleTextUseCase,
} from "../supporting/sample/useCase.js";

export const createContainer = (_config: AppConfig) => {
	const sampleHelloUseCase = createSampleHelloUseCase();
	const sampleTextUseCase = createSampleTextUseCase();

	return {
		sampleHelloUseCase,
		sampleTextUseCase,
	};
};

export type Container = ReturnType<typeof createContainer>;
