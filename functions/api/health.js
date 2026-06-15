export function onRequestGet({ env }) {
  return new Response(
    JSON.stringify({
      ok: true,
      service: "dm-qa-helper",
      apiKeysConfigured: Boolean(env.GEMINI_API_KEY)
    }),
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );
}
