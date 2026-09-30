import type { Logger } from "../../shared/logger/logger.js";

export type SampleTextInput = {
	text: string;
};

export class SampleHelloUseCase {
	execute(logger: Logger) {
		// ログ出力
		logger.info("SampleHelloUseCaseを実行！");

		return {
			message: "Hello World !!",
		};
	}
}

export class SampleTextUseCase {
	execute(logger: Logger, input: SampleTextInput) {
		// ログ出力
		logger.info("SampleTextUseCaseを実行！", { text: input.text });

		return {
			message: input.text,
		};
	}
}
