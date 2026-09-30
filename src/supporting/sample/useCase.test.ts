import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Logger } from "../../shared/logger/logger.js";
import { SampleHelloUseCase, SampleTextUseCase } from "./useCase.js";

// ロガーのモック化
const createMockLogger = (): Logger => ({
	info: vi.fn(),
	warn: vi.fn(),
	error: vi.fn(),
	debug: vi.fn(),
	withRequestId: vi.fn(),
});

let logger: Logger;

// テスト前の共通セットアップ
beforeEach(() => {
	logger = createMockLogger();
});

describe("SampleHelloUseCase", () => {
	it("Hello Worldを返す", () => {
		// ユースケース作成
		const useCase = new SampleHelloUseCase();

		// ユースケース実行
		const result = useCase.execute(logger);

		// 検証
		expect(result).toEqual({
			message: "Hello World !!",
		});

		expect(logger.info).toHaveBeenCalledWith("SampleHelloUseCaseを実行！");
	});
});

describe("SampleTextUseCase", () => {
	it("渡されたtextを返す", () => {
		// ユースケース作成
		const useCase = new SampleTextUseCase();

		// ユースケース実行
		const result = useCase.execute(logger, {
			text: "テストメッセージ",
		});

		// 検証
		expect(result).toEqual({
			message: "テストメッセージ",
		});

		expect(logger.info).toHaveBeenCalledWith("SampleTextUseCaseを実行！", {
			text: "テストメッセージ",
		});
	});
});
