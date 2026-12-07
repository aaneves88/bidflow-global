# Ebook nurture daily schedule

The live database already contained `send-ebook-nurture-daily` at 10:00 UTC
when this request was checked on 2026-12-07. The original SQL migrations for
the other email jobs used obsolete Vault authentication; the ebook function
already supported the project's internal token instead.

Lovable Cloud rejected the proposed HTTP scheduling migration because HTTP
callbacks must now be registered through the managed scheduling tools.
Consequently, no SQL migration was applied for this change.

The replacement managed schedule is:

- Name: `send-ebook-nurture-emails-daily`
- Cron expression: `0 10 * * *` (daily at 10:00 UTC)
- Target: `send-ebook-nurture-emails`
- Static request body: `{}`
- Authentication: generated `authenticateCronRequest` verifier, in addition
  to the function's existing internal-token and service-role authentication.

The legacy job is retired so only one callback runs each day. Other email
schedules and nurture eligibility/idempotency behavior remain unchanged.

## Verification

- Managed schedule listing confirms job 105 is active at `0 10 * * *`, targets
  the ebook function, and has an empty JSON request body.
- The legacy schedule (job 62) was unscheduled successfully and is absent from
  the subsequent listing.
- Direct `cron.job` verification was blocked after managed scheduling was
  enabled; the supported schedule listing supplied the verification instead.
- Four authentication tests pass (current token, rotation token, unrelated
  token rejection, and unauthenticated rejection).
- The deployed function rejects an invalid scheduler token with HTTP 401.
- No authorized email batch was manually invoked; the next scheduled run's
  delivery results have not been checked.

To restore this job in another environment, repair managed cron authentication,
deploy the function with the generated helper, and create the above schedule
through Cloud's scheduling tools. SQL migrations do not recreate this schedule.