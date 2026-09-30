import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type {
	SampleHelloUseCase,
	SampleTextInput,
	SampleTextUseCase,
} from "../../../../supporting/sample/useCase.js";
import {
	createSampleHelloHandler,
	createSampleTextHandler,
} from "./handler.js";

// リクエストボディ用のスキーマ定義
const sampleTextRequestBodySchema = z.object({
	text: z
		.string()
		.min(1, "textは必須です")
		.max(10, "textは10文字以内で入力してください"),
});

export const createSampleRoutes = (
	sampleHelloUseCase: SampleHelloUseCase,
	sampleTextUseCase: SampleTextUseCase,
) => {
	const routes = new Hono();

	routes.get("/", createSampleHelloHandler(sampleHelloUseCase));

	routes.post(
		"/",
		zValidator("json", sampleTextRequestBodySchema), // バリデーションチェック
		(c) => {
			// バリデーション済みのリクエストパラメータを取得
			const { text } = c.req.valid("json");

			// インプットパラメータ作成
			const input: SampleTextInput = { text };

			return createSampleTextHandler(sampleTextUseCase)(c, input);
		},
	);

	return routes;
};
