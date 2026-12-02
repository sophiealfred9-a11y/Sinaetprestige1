// Auto-test du relais : node relais-formulaires/test.mts
import assert from "node:assert/strict";
import handler, { escapeHtml, oneLine } from "./netlify/functions/formulaire.mts";

process.env.RESEND_API_KEY = "re_test";
const sent: any[] = [];
let resendStatus = 200;
globalThis.fetch = (async (_url: string, init: any) => {
  sent.push(JSON.parse(init.body));
  return new Response("{}", { status: resendStatus });
}) as any;

const post = (fd: FormData, origin = "https://sinaetprestige.fr") =>
  handler(new Request("https://relais.test/formulaire", { method: "POST", body: fd, headers: { origin } }));

const base = () => {
  const fd = new FormData();
  fd.set("nom", "Dupont");
  fd.set("prenom", "Eve");
  fd.set("email", "eve@example.com");
  fd.set("message", "<script>alert(1)</script>");
  fd.set("_subject", "CONTACT | Devis\r\nBcc: x@evil.com");
  return fd;
};

// envoi nominal : destinataire, reply-to, sujet sur une ligne, HTML échappé
let r = await post(base());
assert.equal(r.status, 200);
assert.equal(r.headers.get("access-control-allow-origin"), "https://sinaetprestige.fr");
assert.deepEqual(sent[0].to, ["contact@sinaetprestige.fr"]);
assert.equal(sent[0].reply_to, "eve@example.com");
assert.ok(!sent[0].subject.includes("\n"));
assert.ok(!sent[0].html.includes("<script>"));
// accusé de réception : envoyé au visiteur, sans rien de ce qu'il a saisi
assert.deepEqual(sent[1].to, ["eve@example.com"]);
assert.ok(!sent[1].html.includes("script") && !sent[1].html.includes("Eve"));

// origine étrangère refusée
r = await post(base(), "https://evil.example");
assert.equal(r.status, 403);

// pot de miel : réponse ok, aucun envoi
const n = sent.length;
const bot = base(); bot.set("_gotcha", "spam");
assert.equal((await post(bot)).status, 200);
assert.equal(sent.length, n);

// pièce jointe PDF transmise, .exe refusé
const cv = base(); cv.set("cv", new File([new Uint8Array([37, 80, 68, 70])], "cv.pdf"));
assert.equal((await post(cv)).status, 200);
assert.equal(sent.at(-2).attachments[0].filename, "cv.pdf");
const exe = base(); exe.set("cv", new File([new Uint8Array([1])], "virus.exe"));
assert.equal((await post(exe)).status, 400);

// échec Resend signalé au visiteur
resendStatus = 500;
assert.equal((await post(base())).status, 502);

assert.equal(escapeHtml(`a"b'c`), "a&quot;b&#39;c");
assert.equal(oneLine("a\r\nb"), "a b");
console.log("relais OK");
