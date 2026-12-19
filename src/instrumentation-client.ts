import posthog from "posthog-js";

const token = process.env.NEXT_PUBLIC_POSTHOG_TOKEN;

if (token) {
  posthog.init(token, {
    // Requests go through /ingest (see rewrites in next.config.ts) so
    // ad-blockers don't drop them. ui_host keeps PostHog toolbar links working.
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    defaults: "2026-01-30",
  });
}
