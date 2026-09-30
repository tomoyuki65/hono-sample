import type { Context } from "hono";
import type {
	SampleHelloUseCase,
	SampleTextInput,
	SampleTextUseCase,
} from "../../../../supporting/sample/useCase.js";

export const createSampleHelloHandler =
	(useCase: SampleHelloUseCase) => (c: Context) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const result = useCase.execute(logger);

		return c.json(result);
	};

export const createSampleTextHandler =
	(useCase: SampleTextUseCase) => (c: Context, input: SampleTextInput) => {
		// 共通ロガー取得
		const logger = c.get("logger");

		// ユースケース実行
		const result = useCase.execute(logger, input);

		return c.json(result);
	};
