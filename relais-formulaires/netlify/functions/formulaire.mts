// Relais des formulaires du site : reçoit un FormData et l'envoie par email via Resend.
// Variables d'environnement (Netlify, portée « Functions ») :
//   RESEND_API_KEY   clé Resend (obligatoire)
//   ADMIN_EMAIL      destinataire, défaut contact@sinaetprestige.fr
//   MAIL_FROM        expéditeur, défaut "Site Sina & Prestige <formulaires@sinaetprestige.fr>"
//   ALLOWED_ORIGINS  origines autorisées, séparées par des virgules

const DEFAULT_ORIGINS = "https://sinaetprestige.fr,https://www.sinaetprestige.fr";
const HONEYPOTS = ["_gotcha", "website"];
const HIDDEN_FIELDS = new Set(["_subject", "_replyto", "_language", ...HONEYPOTS]);
const MAX_FIELD = 5000;
const MAX_ATTACHMENTS_BYTES = 4 * 1024 * 1024; // limite Netlify ~4,5 Mo de binaire par requête
const ALLOWED_EXT = /\.(pdf|docx?|odt|png|jpe?g|webp)$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const env = (k: string, d = "") => (globalThis as any).Netlify?.env.get(k) ?? process.env[k] ?? d;

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Retire les retours à la ligne des valeurs utilisées en en-tête (injection d'en-tête)
export const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

function cors(origin: string | null) {
  const allowed = env("ALLOWED_ORIGINS", DEFAULT_ORIGINS).split(",").map((o: string) => o.trim());
  const h: Record<string, string> = { Vary: "Origin" };
  if (origin && allowed.includes(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Accept, Content-Type";
  }
  return { h, ok: !!origin && allowed.includes(origin) };
}

const json = (body: object, status: number, headers: Record<string, string>) =>
  Response.json(body, { status, headers });

export async function buildEmail(fd: FormData) {
  const rows: string[] = [];
  const attachments: { filename: string; content: string }[] = [];
  let total = 0;

  for (const [key, value] of fd.entries()) {
    if (HIDDEN_FIELDS.has(key)) continue;
    if (typeof value === "string") {
      const v = value.trim().slice(0, MAX_FIELD);
      if (!v) continue;
      rows.push(
        `<tr><td style="padding:6px 12px 6px 0;vertical-align:top;color:#555"><strong>${escapeHtml(key)}</strong></td>` +
          `<td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`
      );
    } else if (value.size > 0) {
      if (!ALLOWED_EXT.test(value.name)) throw new UserError(`Type de fichier non accepté : ${value.name}`);
      total += value.size;
      if (total > MAX_ATTACHMENTS_BYTES) throw new UserError("Les pièces jointes dépassent 4 Mo au total.");
      const buf = Buffer.from(await value.arrayBuffer());
      attachments.push({ filename: oneLine(value.name).slice(0, 120), content: buf.toString("base64") });
    }
  }

  const get = (k: string) => String(fd.get(k) ?? "").trim();
  const name = [get("prenom"), get("nom")].filter(Boolean).join(" ") || get("name");
  const subject = oneLine(get("_subject") || `${get("form_type") || "CONTACT"} | ${name || "Site web"}`).slice(0, 250);
  const replyTo = [get("_replyto"), get("email")].find((e) => EMAIL_RE.test(e));

  const html =
    `<div style="font-family:Arial,sans-serif;max-width:700px">` +
    `<h2 style="color:#061936">${escapeHtml(subject)}</h2>` +
    `<table style="border-collapse:collapse;font-size:14px">${rows.join("")}</table>` +
    (attachments.length ? `<p style="color:#555">Pièces jointes : ${attachments.length}</p>` : "") +
    `<p style="color:#999;font-size:12px">Envoyé depuis le site sinaetprestige.fr</p></div>`;

  return { subject, replyTo, html, attachments };
}

class UserError extends Error {}

export default async (req: Request) => {
  const { h, ok } = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: ok ? 204 : 403, headers: h });
  if (req.method !== "POST") return json({ ok: false, error: "Méthode non autorisée." }, 405, h);
  if (!ok) return json({ ok: false, error: "Origine non autorisée." }, 403, h);

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return json({ ok: false, error: "Formulaire illisible." }, 400, h);
  }

  // Robot détecté : on répond « ok » sans rien envoyer
  if (HONEYPOTS.some((k) => String(fd.get(k) ?? "").trim())) return json({ ok: true }, 200, h);

  let mail;
  try {
    mail = await buildEmail(fd);
  } catch (e) {
    if (e instanceof UserError) return json({ ok: false, error: e.message }, 400, h);
    throw e;
  }

  const apiKey = env("RESEND_API_KEY");
  if (!apiKey) {
    console.error("RESEND_API_KEY manquante");
    return json({ ok: false, error: "Envoi indisponible. Écrivez-nous à contact@sinaetprestige.fr." }, 500, h);
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("MAIL_FROM", "Site Sina & Prestige <formulaires@sinaetprestige.fr>"),
      to: [env("ADMIN_EMAIL", "contact@sinaetprestige.fr")],
      subject: mail.subject,
      html: mail.html,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      ...(mail.attachments.length ? { attachments: mail.attachments } : {}),
    }),
  });

  if (!res.ok) {
    console.error("Resend a refusé l'envoi", res.status, (await res.text()).slice(0, 300));
    return json(
      { ok: false, error: "Votre demande n'a pas pu être transmise. Écrivez-nous à contact@sinaetprestige.fr." },
      502,
      h
    );
  }
  return json({ ok: true }, 200, h);
};

export const config = {
  path: "/formulaire",
  // Limite anti-abus par IP : 10 envois par minute
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
