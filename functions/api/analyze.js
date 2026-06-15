import { analyzeDecisionMaker } from "../_shared/analyze.js";

const json = (body, init = {}) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {})
    }
  });

export async function onRequestPost({ request, env }) {
  try {
    const input = await request.json();
    const result = await analyzeDecisionMaker(input || {}, env);
    return json(result);
  } catch (error) {
    return json(
      {
        error: "Analyze failed",
        message: error.message
      },
      { status: 500 }
    );
  }
}
