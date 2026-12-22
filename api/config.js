// GET /api/config: returns public site settings (currently only the WhatsApp number).
module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(200).json({ whatsapp: "" });

  const headers = { apikey: key };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  try {
    const r = await fetch(`${url}/rest/v1/settings?select=value&key=eq.whatsapp_number`, { headers });
    const rows = r.ok ? await r.json() : [];
    const digits = String((rows[0] && rows[0].value) || "").replace(/\D/g, "");
    const whatsapp = digits.length >= 8 && digits.length <= 15 ? digits : "";
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ whatsapp });
  } catch (err) {
    console.error("Config error", err);
    return res.status(200).json({ whatsapp: "" });
  }
};
