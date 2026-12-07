// =========================================================
// ILCAPO WEBB – FUNKTIONER (samma fil för engelska och svenska)
// 1. Mobilmeny  2. Sidhuvud vid scroll  3. Aktiv menylänk
// 4. Paketknappar fyller i formuläret  5. Kontaktformulär  6. Årtal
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
  opening: "Ditt e-postprogram öppnas med meddelandet ifyllt. Tryck Skicka där. Öppnades inget? Mejla direkt till " + EMAIL + ".",
  subject: "Ny förfrågan från hemsidan",
  labels: ["Namn", "E-post", "Företag/webbplats", "Paket", "Meddelande"]
} : {
  name: "Please enter your name.",
  email: "Please enter an email address, e.g. name@company.com.",
  msg: "Tell me a little about the project (at least 10 characters).",
  fix: "Please check the highlighted fields.",
  opening: "Your email app is opening with the message filled in. Press Send there. Nothing opened? Email me directly at " + EMAIL + ".",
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
   Sidan har ingen server, så formuläret öppnar besökarens e-postprogram med allt ifyllt (mailto).
   Vill du hellre ta emot meddelanden direkt: koppla formuläret till t.ex. Formspree. */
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
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const status = $("#form-status");
  const bad = required.filter((el) => !check(el));
  if (bad.length) { status.className = "st bad"; status.textContent = T.fix; bad[0].focus(); return; }
  const v = (n) => form.elements[n].value.trim();
  const body = [
    `${T.labels[0]}: ${v("name")}`,
    `${T.labels[1]}: ${v("email")}`,
    `${T.labels[2]}: ${v("company") || "–"}`,
    `${T.labels[3]}: ${v("package")}`,
    "",
    v("message")
  ].join("\n");
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(T.subject + (v("company") ? " – " + v("company") : ""))}&body=${encodeURIComponent(body)}`;
  status.className = "st good";
  status.textContent = T.opening;
});

/* 6. ÅRTAL */
$$(".y").forEach((e) => (e.textContent = new Date().getFullYear()));
