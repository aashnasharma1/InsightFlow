# Engineering notes: make your rate limiter tell you the truth before launch

Here's a habit from this project that I think pays off on any product
team: **treat "works on my machine" infrastructure as guilty until proven
guilty in the target runtime.**

The concrete story. This app rate-limits its public write endpoint. The
obvious implementation — the one every tutorial reaches for — is an in-memory
counter: a `Map` of IP → request count, wiped every minute. It works
perfectly in local dev. It passes every test you'd think to write. And on
Vercel it does approximately nothing, because each serverless invocation can
land on a cold instance whose `Map` is empty. Your limiter isn't limiting;
it's a mood.

Nothing tells you this. No error, no warning, no failed request. The bug is
invisible precisely because the feature *degrades into silence* — the limiter
that never fires looks identical to the limiter that never needed to fire.
The only way to catch it is to ask, per dependency: *what does this assume
about the process lifecycle, and does my runtime honor that assumption?*
In-memory state assumes a long-lived process. Serverless breaks that. So the
limiter has to live outside the process — we used Upstash Redis, where the
counter survives across invocations because it isn't *in* an invocation.

The generalizable practice costs about ten minutes per project: when
you pick a deployment target, write down the three assumptions it breaks.
For serverless it's roughly:

1. **No process memory between requests** — kills in-memory rate limiters,
   caches, and "singleton" state that isn't external.
2. **No filesystem you can keep** — kills file-based sessions, local uploads,
   SQLite-on-disk.
3. **Connection multiplication** — every cold start opens fresh DB
   connections, which is why this project pools through Neon's pgbouncer
   endpoint instead of hitting Postgres directly.

Then grep your dependencies against that list *before* the first deploy, not
after the incident. It's the cheapest audit you'll run, and it converts
a class of production-only bugs into a code-review checkbox.

The deeper point isn't about serverless. It's that the most dangerous
failures are the ones with no error message — features that silently no-op
when an environmental assumption breaks. A missing env var that crashes at
boot is a good failure (this project validates all env vars with Zod at
startup for exactly that reason — loud and immediate). A rate limiter that
silently stops limiting is a bad failure. This bit us twice: pino's
pretty-print transport spawns a worker thread that Next's bundler kills, so
every log line vanished silently — we only noticed when an expected OTP
code never appeared. When you design anything
infrastructural, ask: *if the environment betrays me, do I find out?* If the
answer is no, either make it fail loudly or move the state somewhere that
can't betray you.

Cheap to adopt, org-wide: one paragraph in the PR template — "what does this
assume about process lifetime, disk, and connections?" — would catch most of
it.
