import type { Logger } from "../../shared/logger/logger.js";

export const createSampleHelloUseCase = () => {
	return (logger: Logger) => {
		// ログ出力
		logger.info("SampleHelloUseCaseを実行！");

		return {
			message: "Hello World !!",
		};
	};
};

export const createSampleTextUseCase = () => {
	return (logger: Logger, text: string) => {
		// ログ出力
		logger.info("SampleTextUseCaseを実行！", { text });

		return {
			message: text,
		};
	};
};
