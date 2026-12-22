// POST /api/bookings: validates a booking request and stores it in Supabase.
// Uses Supabase's REST API directly, so there are no npm dependencies.

const SERVICES = ["Birth chart reading", "Tarot reading", "Compatibility reading", "Year-ahead forecast", "One-card question"];
const MAX_PER_HOUR = 3; // bookings allowed per email per hour

const clean = (v, max) =>
  String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);

function validate(b) {
  const d = {
    name: clean(b.name, 120),
    email: clean(b.email, 254).toLowerCase(),
    birth_date: clean(b.dob, 10),
    birth_time: clean(b.tob, 5),
    birth_place: clean(b.place, 160),
    service: clean(b.svc, 60),
    question: clean(b.q, 2000),
  };
  if (!d.name || !d.email || !d.birth_date || !d.birth_place) return { error: "Please fill in your name, email, birth date and birthplace." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return { error: "Enter a valid email address, such as name@example.com." };
  const t = Date.parse(d.birth_date + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.birth_date) || Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== d.birth_date)
    return { error: "Enter a valid birth date." };
  if (t > Date.now() || d.birth_date < "1900-01-01") return { error: "Enter a valid birth date." };
  if (d.birth_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.birth_time)) return { error: "Enter a valid birth time." };
  if (!SERVICES.includes(d.service)) return { error: "Please choose one of the listed readings." };
  return { data: { ...d, birth_time: d.birth_time || null, question: d.question || null } };
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    return res.status(500).json({ error: "The booking service is not configured yet." });
  }

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Invalid request." });

  // Honeypot: real visitors never fill this hidden field. Pretend success to bots.
  if (body.website) return res.status(200).json({ ok: true });

  const { data, error } = validate(body);
  if (error) return res.status(400).json({ error });

  // Legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys use apikey only.
  const headers = { apikey: key, "Content-Type": "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;

  try {
    // Simple rate limit per email
    const since = new Date(Date.now() - 3600 * 1000).toISOString();
    const check = await fetch(
      `${url}/rest/v1/bookings?select=id&email=eq.${encodeURIComponent(data.email)}&created_at=gte.${encodeURIComponent(since)}`,
      { headers: { ...headers, Prefer: "count=exact", Range: "0-0" } }
    );
    if (check.ok || check.status === 206) {
      const total = Number((check.headers.get("content-range") || "").split("/")[1]);
      if (total >= MAX_PER_HOUR) return res.status(429).json({ error: "Too many requests for this email. Please try again later." });
    }

    const ins = await fetch(`${url}/rest/v1/bookings`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify(data),
    });
    if (!ins.ok) {
      console.error("Supabase insert failed", ins.status, await ins.text());
      return res.status(500).json({ error: "We could not save your request. Please try again." });
    }
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error("Booking error", err);
    return res.status(500).json({ error: "We could not save your request. Please try again." });
  }
};
