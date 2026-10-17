/**
 * IndexNow key file. Search engines that support IndexNow (Bing — whose index
 * feeds ChatGPT search and Copilot — plus Yandex, Seznam and Naver) fetch this
 * URL to confirm a submission really came from the site owner.
 *
 * Set INDEXNOW_KEY to any 8–128 character hex string in production; submit
 * changed URLs with `npm run indexnow`.
 */
export function GET() {
  const key = process.env.INDEXNOW_KEY;
  if (!key) return new Response("Not configured", { status: 404 });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
