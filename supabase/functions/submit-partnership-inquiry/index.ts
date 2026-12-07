import { createClient } from "@supabase/supabase-js"

declare const Deno: {
  serve: (handler: (request: Request) => Response | Promise<Response>) => void
  env: { get: (name: string) => string | undefined }
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",

  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",

  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

type JsonRecord = Record<string, unknown>

function jsonResponse(body: JsonRecord, status = 200) {
  return new Response(JSON.stringify(body), {
    status,

    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function escapeHtml(value: string | number | null) {
  const text = value === null ? "N/A" : String(value)

  return text.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",

      "<": "&lt;",

      ">": "&gt;",

      '"': "&quot;",

      "'": "&#39;",
    }

    return entities[character]
  })
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405)
  }

  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return jsonResponse({ error: "Submit a valid partnership inquiry." }, 400)
  }

  if (!isRecord(payload)) {
    return jsonResponse({ error: "Submit a valid partnership inquiry." }, 400)
  }

  const company =
    typeof payload.company === "string" ? payload.company.trim() : ""

  const contactName =
    typeof payload.contact_name === "string" ? payload.contact_name.trim() : ""

  const email =
    typeof payload.email === "string" ? payload.email.trim().toLowerCase() : ""

  const phone =
    payload.phone === null || payload.phone === undefined
      ? null
      : typeof payload.phone === "string"
        ? payload.phone.trim()
        : undefined

  const partnerType =
    typeof payload.partner_type === "string" ? payload.partner_type.trim() : ""

  const details =
    payload.details === null || payload.details === undefined
      ? null
      : typeof payload.details === "string"
        ? payload.details.trim()
        : undefined

  const placements =
    payload.placements_per_year === undefined ||
    payload.placements_per_year === null
      ? null
      : typeof payload.placements_per_year === "number"
        ? payload.placements_per_year
        : undefined

  const allowedPartnerTypes = [
    "HR and people teams",

    "Hospital coordinator",

    "Insurance carrier",

    "Relocation group",

    "Other",
  ]

  if (
    !company ||
    company.length > 200 ||
    !contactName ||
    contactName.length > 200 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 320 ||
    phone === undefined ||
    (phone !== null && phone.length > 50) ||
    !allowedPartnerTypes.includes(partnerType) ||
    placements === undefined ||
    (placements !== null &&
      (!Number.isSafeInteger(placements) ||
        placements < 1 ||
        placements > 100000)) ||
    details === undefined ||
    (details !== null && details.length > 5000)
  ) {
    return jsonResponse(
      { error: "Check the inquiry details and try again." },
      400,
    )
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")

  const resendApiKey = Deno.env.get("RESEND_API_KEY")

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Partnership submission service is missing required environment configuration.",
    )

    return jsonResponse(
      { error: "The submission service is temporarily unavailable." },
      500,
    )
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { error: insertError } = await supabase

    .from("partner_inquiries")

    .insert({
      company,

      contact_name: contactName,

      email,

      phone: phone || null,

      partner_type: partnerType,

      placements_per_year: placements ?? null,

      details: details || null,
    })

  if (insertError) {
    console.error("Could not save the partnership inquiry.", insertError)

    return jsonResponse(
      { error: "We couldn't save your inquiry. Please try again." },
      500,
    )
  }

  if (!resendApiKey) {
    console.error("RESEND_API_KEY is not configured for partnership notifications.")
    return jsonResponse(
      {
        error: "The inquiry was saved, but its email notification could not be sent.",
        saved: true,
      },
      502,
    )
  }

  const rows: [string, string | number | null][] = [
    ["Company", company],

    ["Contact person", contactName],

    ["Work email", email],

    ["Phone", phone || null],

    ["Partnership type", partnerType],

    ["Placements per year", placements ?? null],

    ["Details", details || null],
  ]

  const htmlRows = rows

    .map(
      ([label, value], index) => `
        <tr style="background-color:${index % 2 ? "#f9f9f9" : "#ffffff"}">
          <td style="padding:8px;font-weight:bold;color:#555;width:30%;vertical-align:top">${escapeHtml(label)}</td>
          <td style="padding:8px;color:#222;white-space:pre-wrap">${escapeHtml(value)}</td>
        </tr>
      `,
    )

    .join("")

  let emailResponse: Response

  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",

        Authorization: `Bearer ${resendApiKey}`,
      },

      body: JSON.stringify({
        from: "auth@mail.luxelp.com",

        to: "info@luxelp.com",

        reply_to: email,

        subject: `New Partnership Inquiry from ${contactName.replace(/[\r\n]/g, " ").slice(0, 120)}`,

        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #eaeaea;border-radius:8px">
            <h2 style="color:#111;border-bottom:2px solid #f4f4f4;padding-bottom:10px">New Partnership Inquiry</h2>
            <table style="width:100%;border-collapse:collapse;margin-top:15px">${htmlRows}</table>
          </div>
        `,
      }),
    })
  } catch (error) {
    console.error(
      "Could not reach the email provider for a partnership inquiry.",
      error,
    )

    return jsonResponse(
      {
        error:
          "The inquiry was saved, but its email notification could not be sent.",

        saved: true,
      },
      502,
    )
  }

  if (!emailResponse.ok) {
    console.error(
      "The email provider rejected the partnership notification.",
      emailResponse.status,
    )

    return jsonResponse(
      {
        error:
          "The inquiry was saved, but its email notification could not be sent.",

        saved: true,
      },
      502,
    )
  }

  return jsonResponse({ success: true }, 200)
})
