# send-sms-notification

Supabase Edge Function that sends an SMS to the business owner via Twilio
whenever a row is inserted into `public.appointments`. Triggered by a Supabase
Database Webhook.

## 1. Supabase secrets

Set these in **Project Settings → Edge Functions → Secrets** (or via CLI):

```bash
supabase secrets set \
  TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx \
  TWILIO_AUTH_TOKEN=your_twilio_auth_token \
  TWILIO_PHONE_NUMBER=+15551234567 \
  OWNER_PHONE_NUMBER=+15557654321
```

Notes:
- All phone numbers must be E.164 (`+` + country code + number, no spaces).
- `TWILIO_PHONE_NUMBER` must be a Twilio-owned number (or verified sender).
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are auto-injected by the
  platform — do not set them manually. They are used to look up the service
  name from `public.services`.

## 2. Deploy

```bash
supabase functions deploy send-sms-notification --no-verify-jwt
```

`--no-verify-jwt` is required because Supabase Database Webhooks do not send
a user JWT.

## 3. Database Webhook settings

In Supabase Dashboard → **Database → Webhooks → Create a new webhook**:

| Field           | Value                                                                 |
| --------------- | --------------------------------------------------------------------- |
| Name            | `appointments_sms_notification`                                       |
| Table           | `public.appointments`                                                 |
| Events          | ✅ Insert  (leave Update / Delete unchecked)                          |
| Type            | Supabase Edge Functions                                               |
| Edge function   | `send-sms-notification`                                               |
| Method          | `POST`                                                                |
| HTTP headers    | `Content-Type: application/json` (added automatically)                |
| HTTP params     | (none)                                                                |
| Timeout         | 5000 ms                                                               |

The webhook will POST a JSON payload of the form:

```json
{
  "type": "INSERT",
  "table": "appointments",
  "schema": "public",
  "record": { "id": "...", "full_name": "...", "phone": "...", "service_id": "...", "appointment_date": "...", "start_time": "...", ... },
  "old_record": null
}
```

## 4. Response shape

Success:

```json
{ "success": true, "message_sid": "SMxxxx", "to": "+1...", "appointment_id": "..." }
```

Skipped (wrong table/event — webhook misconfigured):

```json
{ "success": true, "skipped": true, "reason": "Ignored event UPDATE" }
```

Errors return `success: false` with a 4xx/5xx status and a descriptive
`error` field. Twilio errors include the upstream response under `twilio`.
