/// <reference types="@cloudflare/workers-types" />
import { drizzle, DrizzleD1Database } from 'drizzle-orm/d1';
import { eq } from "drizzle-orm";
import { users } from "../drizzle/schema/0001_users";
import { Hono } from 'hono';
import { Bindings } from 'hono/types';

declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    ASSETS: Fetcher;
  }
}
interface Env extends Cloudflare.Env { }
const app = new Hono<{ Bindings: Bindings }>();
let db: DrizzleD1Database | null = null;

function getDB(c): DrizzleD1Database {
  if (!db) {
    console.log("Initializing database connection");
    db = drizzle((c.env as Env).DB, {}, c.req.query('initialBookmark') || 'first-unconstrained');
  }
  return db;
}

app.get("/", (c) => {
  return (c.env as Env).ASSETS.fetch("index.html");
});
app.get("/users/:id", async (c) => {
  const db = getDB(c);
  const userId = Number(c.req.param("id"));
  try {
    let results = await db.select().from(users).where(eq(users.id, userId));
    if (results.length === 0) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json({ results: results, initialBookmark: db.getInitialBookmark(), bookmark: db.getBookmark(), meta: { ...db.getMeta() } });
  } catch (e) {
    return c.json({ err: e.message }, 500);
  }
});

app.get("/users/", async (c) => {

  const db = getDB(c);
  try {
    let results = await db.select().from(users);
    return c.json({ results: results, initialBookmark: db.getInitialBookmark(), bookmark: db.getBookmark(), meta: { ...db.getMeta() } });
  } catch (e) {
    return c.json({ err: e.message }, 500);
  }
});

app.delete("/users/:id", async (c) => {
  const db = getDB(c);
  const userId = Number(c.req.param("id"));
  try {
    const result = await db.delete(users).where(eq(users.id, userId)).returning();
    if (result.length === 0) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json({ result: result[0], initialBookmark: db.getInitialBookmark(), bookmark: db.getBookmark(), meta: { ...db.getMeta() } });
  } catch (e) {
    return c.json({ err: e.message }, 500);
  }
});

app.delete("/users/", async (c) => {

  const db = getDB(c);
  try {
    const result = await db.delete(users).returning();
    return c.json({ result: result, initialBookmark: db.getInitialBookmark(), bookmark: db.getBookmark(), meta: { ...db.getMeta() } });
  } catch (e) {
    return c.json({ err: e.message }, 500);
  }
});

app.post("/users", async (c) => {

  const db = getDB(c);
  try {
    const { name, email } = await c.req.json();

    if (!name || !email) {
      return c.json({ error: "Name and email are required" }, 400);
    }

    const result = await db.insert(users).values({ name, email }).returning();
    return c.json({ result: result[0], initialBookmark: db.getInitialBookmark(), bookmark: db.getBookmark(), meta: { ...db.getMeta() } });
  } catch (e) {
    return c.json({ err: e.message }, 500);
  }
});

export default app;