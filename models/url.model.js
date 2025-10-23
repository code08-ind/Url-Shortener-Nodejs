import { usersTable } from './user.model.js';
import { pgTable, uuid, timestamp, varchar, text } from "drizzle-orm/pg-core";

export const urlsTable = pgTable("urls", {
    id: uuid().primaryKey().defaultRandom(),
    shortCode: varchar('code', { length: 155 }).notNull().unique(),
    targetURL: text('target_url').notNull(),

    userId: uuid('user_id').references(() => usersTable.id).notNull(),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('created_at').$onUpdate(() => new Date()),
});

