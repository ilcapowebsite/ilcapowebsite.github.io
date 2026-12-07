// =========================================================
// ILCAPO WEBB – FUNKTIONER (samma fil för engelska och svenska)
// 1. Mobilmeny  2. Sidhuvud vid scroll  3. Aktiv menylänk
// 4. Paketknappar fyller i formuläret  5. Kontaktformulär (skickas via FormSubmit)  6. Årtal
// =========================================================

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const SV = document.documentElement.lang === "sv";
const EMAIL = "ilcapoportugal@gmail.com";

/* Texter på båda språken */
const T = SV ? {
  name: "Skriv ditt namn.",
  email: "Skriv en e-postadress, till exempel namn@foretag.se.",
  msg: "Berätta lite om projektet (minst 10 tecken).",
  fix: "Kontrollera de markerade fälten.",
  sending: "Skickar …",
  thanks: "Tack! Ditt meddelande är skickat. Jag svarar oftast inom en dag.",
  failed: "Det gick inte att skicka just nu. Försök igen om en liten stund.",
  subject: "Ny förfrågan från hemsidan",
  labels: ["Namn", "E-post", "Företag/webbplats", "Paket", "Meddelande"]
} : {
  name: "Please enter your name.",
  email: "Please enter an email address, e.g. name@company.com.",
  msg: "Tell me a little about the project (at least 10 characters).",
  fix: "Please check the highlighted fields.",
  sending: "Sending …",
  thanks: "Thank you! Your message has been sent. I usually reply within a day.",
  failed: "The message could not be sent right now. Please try again in a moment.",
  subject: "New enquiry from the website",
  labels: ["Name", "Email", "Company/website", "Package", "Message"]
};

/* 1. MOBILMENY */
const header = $("header.site"), tg = $(".tg"), menu = $("#menu");
function setMenu(open) { menu.classList.toggle("open", open); tg.setAttribute("aria-expanded", open); }
tg.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); tg.focus(); } });
document.addEventListener("click", (e) => { if (menu.classList.contains("open") && !header.contains(e.target)) setMenu(false); });
window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

/* 2. SIDHUVUD VID SCROLL */
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* 3. AKTIV MENYLÄNK */
const navLinks = $$("#menu a");
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = entry.target.id ? "#" + entry.target.id : null;
    navLinks.forEach((link) => {
      const on = link.getAttribute("href") === target;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section").forEach((s) => io.observe(s));

/* 4. PAKETKNAPPAR: väljer paketet i formuläret */
$$("[data-plan]").forEach((a) => a.addEventListener("click", () => { $("#package").value = a.dataset.plan; }));

/* 5. KONTAKTFORMULÄR
   Sidan har ingen egen server, så meddelandet skickas via tjänsten FormSubmit (formsubmit.co)
   som mejlar det vidare till EMAIL. Första gången måste adressen aktiveras: FormSubmit
   skickar ett mejl med en aktiveringslänk som man klickar på en gång.
   Mejladressen visas inte på sidan, den används bara här för att skicka formuläret. */
const ENDPOINT = "https://formsubmit.co/ajax/" + EMAIL;
const form = $("#contact-form");
const rules = {
  name: (el) => el.value.trim().length >= 2 ? "" : T.name,
  email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) ? "" : T.email,
  message: (el) => el.value.trim().length >= 10 ? "" : T.msg
};
function check(el) {
  const msg = rules[el.name](el);
  el.closest(".f").querySelector(".err").textContent = msg;
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  return !msg;
}
const required = Object.keys(rules).map((n) => form.elements[n]);
required.forEach((el) => {
  el.addEventListener("blur", () => check(el));
  el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); });
});
const status = $("#form-status");
const sendBtn = form.querySelector('button[type="submit"]');

function showFailed() {
  status.className = "st bad";
  status.textContent = T.failed;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = required.filter((el) => !check(el));
  if (bad.length) { status.className = "st bad"; status.textContent = T.fix; bad[0].focus(); return; }

  const v = (n) => form.elements[n].value.trim();
  // Fältnamnen blir rubriker i mejlet du får. "email" blir svarsadress automatiskt.
  const data = {
    [T.labels[0]]: v("name"),
    email: v("email"),
    [T.labels[2]]: v("company") || "–",
    [T.labels[3]]: v("package"),
    [T.labels[4]]: v("message"),
    _subject: T.subject + (v("company") ? " – " + v("company") : ""),
    _template: "table",
    _honey: form.elements._honey.value // dolt fält: fylls bara i av spambottar
  };

  sendBtn.disabled = true;
  status.className = "st";
  status.textContent = T.sending;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || String(json.success) !== "true") throw new Error(json.message || res.status);
    form.reset();
    required.forEach((el) => el.removeAttribute("aria-invalid"));
    status.className = "st good";
    status.textContent = T.thanks;
  } catch (err) {
    showFailed();
  } finally {
    sendBtn.disabled = false;
  }
});

/* 6. ÅRTAL */
$$(".y").forEach((e) => (e.textContent = new Date().getFullYear()));
