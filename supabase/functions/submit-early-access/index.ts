import { createClient } from "@supabase/supabase-js";

declare const Deno: {
  serve: (handler: (request: Request) => Response | Promise<Response>) => void;
  env: { get: (name: string) => string | undefined };
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type JsonRecord = Record<string, unknown>;

function jsonResponse(body: JsonRecord, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Submit a valid email address." }, 400);
  }

  if (!isRecord(payload)) {
    return jsonResponse({ error: "Submit a valid email address." }, 400);
  }

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const phone =
    payload.phone === null || payload.phone === undefined
      ? null
      : typeof payload.phone === "string"
        ? payload.phone.trim()
        : undefined;
  const source = payload.source;

  if (
    email.length > 320 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone === undefined ||
    (phone !== null && phone.length > 50) ||
    (source !== "home" && source !== "product")
  ) {
    return jsonResponse({ error: "Check your email and phone number, then try again." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Early access signup service is missing Supabase configuration.");
    return jsonResponse({ error: "The signup service is temporarily unavailable." }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await supabase.from("early_access_signups").insert({
    email,
    phone: phone || null,
    source,
  });

  if (error) {
    console.error("Could not save the early access signup.", error);
    return jsonResponse({ error: "We couldn't save your signup. Please try again." }, 500);
  }

  return jsonResponse({ success: true });
});
