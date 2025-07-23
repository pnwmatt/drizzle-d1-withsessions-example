### Warning
Drizzle doesn't currently support the `withSession` Cloudflare Sessions API, so this example will not work unless you custom build drizzle-orm with my branch at https://github.com/drizzle-team/drizzle-orm/compare/main...pnwmatt:drizzle-orm:d1-session


Steps to test this with the Cloudflare D1 Sessions API:
(Please make pull requests for any errors I have here!)
```bash
git clone https://github.com/pnwmatt/drizzle-orm.git
cd drizzle-orm
git checkout d1-sessions
pnpm i
pnpm run build:orm
cd ../
git clone https://github.com/pnwmatt/drizzle-d1-withsessions-example.git
bun install # I'm sorry I didn't use pnpm, feel free to pr to fix this!
bun wrangler login
bun wrangler d1 create db-drizzle-d1-withsessions-example
// update wrangler.toml with your creds
bun run db:regen
bun run db:migrateProduction
bun run wrangler deploy
```
