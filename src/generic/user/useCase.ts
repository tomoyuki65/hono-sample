import { eq } from "drizzle-orm";
import type { PgDatabase } from "../../infrastructure/database/drizzle/pg/client.js";
import { users } from "../../infrastructure/database/drizzle/pg/schema/users.js";
import type { Logger } from "../../shared/logger/logger.js";
import { UserNotFoundError } from "./errors.js";

export type CreateUserInput = {
	lastName: string;
	firstName: string;
	totalPurchaseAmount: number;
};

export type FindUserInput = {
	uid: string;
};

export type UpdateUserInput = {
	uid: string;
	lastName: string;
	firstName: string;
	totalPurchaseAmount: number;
};

export type DeleteUserInput = {
	uid: string;
};

// ユーザー作成
export class CreateUserUseCase {
	constructor(private readonly db: PgDatabase) {}

	async execute(logger: Logger, input: CreateUserInput) {
		logger.info("Create user", input);

		const [user] = await this.db
			.insert(users)
			.values({
				lastName: input.lastName,
				firstName: input.firstName,
				totalPurchaseAmount: input.totalPurchaseAmount,
			})
			.returning();

		return user;
	}
}

// 全てのユーザー取得
export class FindUsersUseCase {
	constructor(private readonly db: PgDatabase) {}

	async execute(logger: Logger) {
		logger.info("Find users");

		const result = await this.db.select().from(users);

		return result;
	}
}

// 対象のユーザー取得
export class FindUserUseCase {
	constructor(private readonly db: PgDatabase) {}

	async execute(logger: Logger, input: FindUserInput) {
		logger.info("Find user", input);

		const [user] = await this.db
			.select()
			.from(users)
			.where(eq(users.uid, input.uid))
			.limit(1);

		return user ?? {};
	}
}

// 対象のユーザー更新
export class UpdateUserUseCase {
	constructor(private readonly db: PgDatabase) {}

	async execute(logger: Logger, input: UpdateUserInput) {
		logger.info("Update user", input);

		const user = await this.db.transaction(async (tx) => {
			const [user] = await tx
				.update(users)
				.set({
					lastName: input.lastName,
					firstName: input.firstName,
					totalPurchaseAmount: input.totalPurchaseAmount,
					updatedAt: new Date(),
				})
				.where(eq(users.uid, input.uid))
				.returning();

			if (!user) {
				throw new UserNotFoundError();
			}

			return user;
		});

		return user;
	}
}

// 対象のユーザー削除
export class DeleteUserUseCase {
	constructor(private readonly db: PgDatabase) {}

	async execute(logger: Logger, input: DeleteUserInput) {
		logger.info("Delete user", input);

		const [user] = await this.db
			.delete(users)
			.where(eq(users.uid, input.uid))
			.returning();

		if (!user) {
			throw new UserNotFoundError();
		}

		return user;
	}
}
