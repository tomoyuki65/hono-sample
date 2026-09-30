import {
	bigint,
	index,
	integer,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable(
	"users",
	{
		id: bigint("id", { mode: "number" })
			.primaryKey()
			.generatedAlwaysAsIdentity(),
		uid: uuid().notNull().defaultRandom().unique(),
		lastName: text("last_name").notNull(),
		firstName: text("first_name").notNull(),
		totalPurchaseAmount: integer("total_purchase_amount").notNull().default(0),
		createdAt: timestamp("created_at", {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", {
			withTimezone: true,
		})
			.notNull()
			.defaultNow(),
	},
	(table) => [index("users_last_name_idx").on(table.lastName)],
);
