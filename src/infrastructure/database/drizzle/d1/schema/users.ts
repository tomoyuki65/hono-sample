import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
	"users",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		uid: text("uid").notNull().unique(),
		lastName: text("last_name").notNull(),
		firstName: text("first_name").notNull(),
		totalPurchaseAmount: integer("total_purchase_amount").notNull().default(0),
		createdAt: integer("created_at", {
			mode: "timestamp",
		})
			.notNull()
			.$defaultFn(() => new Date()),
		updatedAt: integer("updated_at", {
			mode: "timestamp",
		})
			.notNull()
			.$defaultFn(() => new Date()),
	},
	(table) => [index("users_last_name_idx").on(table.lastName)],
);
