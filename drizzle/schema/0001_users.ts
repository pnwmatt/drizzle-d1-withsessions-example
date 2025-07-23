import * as t from "drizzle-orm/sqlite-core";

export const users = t.sqliteTable('users', {
  id: t.integer('id').primaryKey(),
  name: t.text('name').notNull(),
  email: t.text('email').notNull(),
});