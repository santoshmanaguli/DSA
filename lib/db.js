import { neon } from '@neondatabase/serverless';
import { SCHEMA } from './schema.js';
const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL;
/* accounts need only the database. GitHub sign-in is an extra that needs its own two keys */
export const ready = () => !!(globalThis.__q || url()), github = () => ready() && !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
let run, made;
const setup = async () => { for (const s of SCHEMA) await run(s, []); };
/* every value goes in as a parameter ($1, $2), never inside the text, so SQL injection is not possible */
export async function q(text, params = []) {
  if (!run) { if (globalThis.__q) run = globalThis.__q; else { const sql = neon(url()); run = (t, p) => sql.query(t, p); } }
  made ??= setup().catch(() => setup()).catch(e => { made = null; throw e; }); /* two cold starts can race once */
  await made; return run(text, params);
}
