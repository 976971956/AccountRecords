import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json",
  };

  if (req.method === "OPTIONS") {
    return new Response("", { status: 204, headers: corsHeaders });
  }

  const user = context.clientContext && context.clientContext.user;

  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: corsHeaders,
    });
  }

  const userId = user.sub || user.email;
  const store = getStore({ name: "accounts", consistency: "strong" });

  try {
    if (req.method === "GET") {
      const data = await store.get(userId, { type: "json" });
      return new Response(JSON.stringify(data || { accounts: [] }), {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method === "POST") {
      const body = await req.json();
      await store.setJSON(userId, body);
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: corsHeaders,
      });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: corsHeaders,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: corsHeaders,
    });
  }
};

export const config = { path: "/api/accounts" };