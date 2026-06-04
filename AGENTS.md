<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Database Table Creation and Access Rules

When creating and accessing tables (e.g., Supabase/PostgreSQL), ALWAYS apply the following rules:
- Explicitly include `GRANT` SQL statements (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, etc.) so that the `anon` and `authenticated` roles can access the table via the PostgREST API.
- Enable RLS (Row Level Security) and write Policies so that authenticated users (`authenticated`) can only read and write their own data.
