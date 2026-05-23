// supabase/functions/send-sms-notification/index.ts
//
// Sends an SMS to the business owner when a new appointment row is inserted
// into public.appointments. Triggered by a Supabase Database Webhook
// (Database -> Webhooks) pointed at this function on INSERT events.
//
// Required Supabase secrets:
//   TWILIO_ACCOUNT_SID
//   TWILIO_AUTH_TOKEN
//   TWILIO_PHONE_NUMBER     (E.164, e.g. +15551234567)
//   OWNER_PHONE_NUMBER      (E.164, e.g. +15557654321)
//
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are auto-injected by the platform
// and are used to look up the service name from public.services.

// deno-lint-ignore-file no-explicit-any

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

type AppointmentRecord = {
  id?: string;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  service_id?: string | null;
  appointment_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  status?: string | null;
  notes?: string | null;
};

type WebhookPayload = {
  type?: string;
  table?: string;
  schema?: string;
  record?: AppointmentRecord | null;
  old_record?: AppointmentRecord | null;
};

async function fetchServiceName(
  serviceId: string,
  supabaseUrl: string,
  serviceRoleKey: string,
): Promise<string | null> {
  try {
    const url =
      `${supabaseUrl}/rest/v1/services?id=eq.${encodeURIComponent(serviceId)}&select=name`;
    const res = await fetch(url, {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Accept: "application/json",
      },
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ name?: string }>;
    return rows?.[0]?.name ?? null;
  } catch {
    return null;
  }
}

function formatDateTime(date?: string | null, start?: string | null): string {
  if (!date && !start) return "an upcoming slot";
  if (date && start) return `${date} at ${start.slice(0, 5)}`;
  return date ?? start ?? "an upcoming slot";
}

async function sendTwilioSms(opts: {
  accountSid: string;
  authToken: string;
  from: string;
  to: string;
  body: string;
}): Promise<{ ok: boolean; status: number; data: any }> {
  const { accountSid, authToken, from, to, body } = opts;
  const url =
    `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`;
  const form = new URLSearchParams({ From: from, To: to, Body: body });
  const auth = btoa(`${accountSid}:${authToken}`);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = { raw: await res.text().catch(() => "") };
  }
  return { ok: res.ok, status: res.status, data };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return json({ success: false, error: "Method not allowed" }, 405);
  }

  const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
  const twilioFrom = Deno.env.get("TWILIO_PHONE_NUMBER");
  const ownerPhone = Deno.env.get("OWNER_PHONE_NUMBER");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  const missing = [
    ["TWILIO_ACCOUNT_SID", accountSid],
    ["TWILIO_AUTH_TOKEN", authToken],
    ["TWILIO_PHONE_NUMBER", twilioFrom],
    ["OWNER_PHONE_NUMBER", ownerPhone],
  ]
    .filter(([, v]) => !v)
    .map(([k]) => k);

  if (missing.length > 0) {
    return json(
      { success: false, error: `Missing secrets: ${missing.join(", ")}` },
      500,
    );
  }

  let payload: WebhookPayload;
  try {
    payload = (await req.json()) as WebhookPayload;
  } catch {
    return json({ success: false, error: "Invalid JSON body" }, 400);
  }

  if (payload?.table && payload.table !== "appointments") {
    return json(
      { success: true, skipped: true, reason: `Ignored table ${payload.table}` },
      200,
    );
  }
  if (payload?.type && payload.type !== "INSERT") {
    return json(
      { success: true, skipped: true, reason: `Ignored event ${payload.type}` },
      200,
    );
  }

  const record = payload?.record;
  if (!record) {
    return json({ success: false, error: "Missing record in payload" }, 400);
  }

  let serviceName: string | null = null;
  if (record.service_id && supabaseUrl && serviceRoleKey) {
    serviceName = await fetchServiceName(
      record.service_id,
      supabaseUrl,
      serviceRoleKey,
    );
  }

  const customerName = record.full_name?.trim() || "A customer";
  const service = serviceName || "a service";
  const when = formatDateTime(record.appointment_date, record.start_time);
  const phoneLine = record.phone?.trim()
    ? `\nPhone: ${record.phone.trim()}`
    : "";

  const smsBody =
    `New booking\n${customerName} booked ${service} on ${when}.${phoneLine}`;

  try {
    const result = await sendTwilioSms({
      accountSid: accountSid!,
      authToken: authToken!,
      from: twilioFrom!,
      to: ownerPhone!,
      body: smsBody,
    });

    if (!result.ok) {
      return json(
        {
          success: false,
          error: "Twilio request failed",
          status: result.status,
          twilio: result.data,
        },
        502,
      );
    }

    return json(
      {
        success: true,
        message_sid: result.data?.sid ?? null,
        to: ownerPhone,
        appointment_id: record.id ?? null,
      },
      200,
    );
  } catch (err) {
    return json(
      {
        success: false,
        error: "Unexpected error sending SMS",
        detail: err instanceof Error ? err.message : String(err),
      },
      500,
    );
  }
});
