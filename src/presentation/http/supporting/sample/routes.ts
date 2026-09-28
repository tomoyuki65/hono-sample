import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppVariables } from "../../../../app.js";
import type { Container } from "../../../../di/container.js";

const requestBodySchema = z.object({
	text: z
		.string()
		.min(1, "textは必須です")
		.max(10, "textは10文字以内で入力してください"),
});

export const createSampleRoutes = (container: Container) => {
	const routes = new Hono<AppVariables>();

	routes.get("/", (c) => {
		// 共通ロガーの取得
		const logger = c.get("logger");

		// ユースケース実行
		const exec = container.sampleHelloUseCase(logger);

		return c.json(exec);
	});

	routes.post("/", zValidator("json", requestBodySchema), (c) => {
		// 共通ロガーの取得
		const logger = c.get("logger");

		// バリデーション済みのリクエストボディから「text」を取得
		const { text } = c.req.valid("json");

		// ユースケース実行
		const exec = container.sampleTextUseCase(logger, text);

		return c.json(exec);
	});

	return routes;
};
