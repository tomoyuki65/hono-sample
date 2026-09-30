import type { DrizzleD1Database } from "drizzle-orm/d1";
import { drizzle } from "drizzle-orm/d1";

// DBインスタンスの型
export type DatabaseD1 = DrizzleD1Database;

// DBクライアントの型
export type DbClient = DatabaseD1;

// DBインスタンス生成用関数
export const createDbD1 = (db: D1Database): DatabaseD1 => {
	return drizzle(db);
};
