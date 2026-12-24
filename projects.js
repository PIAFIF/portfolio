// Contenu des projets. Modifier ici suffit : la page se construit à partir de cette liste.
// kind : "wide" (écran d'ordinateur) ou "phone" (écran de téléphone), pour les images 1, 2 et 3.
const PROJECTS = [
  { id: "interteck", name: "Interteck", kind: ["wide", "wide", "wide"],
    lead: "Un ERP pour les PME marocaines et leurs cabinets comptables.",
    text: "Les factures arrivent par photo ou PDF, l'OCR et l'IA les lisent, puis la TVA sort au format attendu par l'administration. Achats, ventes, paie, stocks et trésorerie partagent les mêmes données.",
    facts: [["44 000", "lignes de code"], ["161", "mises à jour du code"]],
    link: ["Voir le site", "https://interteck3.netlify.app"] },
  { id: "republiquiz", name: "Republiquiz", kind: ["wide", "wide", "phone"],
    lead: "La préparation en ligne à l'examen civique français.",
    text: "Des examens blancs au format officiel, une explication à chaque question et une progression suivie. Comptes, paiement Stripe et back-office compris.",
    facts: [["769", "questions en banque"], ["3", "parcours, du séjour à la naturalisation"]],
    link: ["Essayer un quiz", "https://republiquiz.netlify.app"] },
  { id: "swipe", name: "Swipe emploi", kind: ["phone", "phone", "phone"],
    lead: "Les offres d'emploi se trient d'un geste, la candidature suit.",
    text: "Un robot collecte les offres, Claude les note selon le parcours et prépare CV et lettre. Une règle stricte : ne rien écrire que le parcours n'affirme pas, et signaler les chiffres douteux.",
    facts: [["0 à 100", "une note expliquée par offre"], ["1 $", "plafond d'IA par jour"]],
    note: "Accès privé" },
  { id: "bms", name: "BMS Cosmetics", kind: ["wide", "wide", "phone"],
    lead: "Le site d'un organisme de formation en Île-de-France.",
    text: "Deux univers, beauté et entrepreneuriat, avec une fiche complète par formation : objectifs, programme, prérequis, financement et contact.",
    facts: [["2", "pôles de formation"], ["1", "site sur son propre domaine"]],
    link: ["Voir le site", "https://bms-cosmetics.com"] },
  { id: "bots", name: "Alertes logement", kind: ["phone", "phone", "phone"],
    lead: "Deux robots qui repèrent les loyers sous 800 €.",
    text: "Ils surveillent In'li dans toute l'Île-de-France et trois sites d'agences à Paris. Une nouvelle annonce dans le budget déclenche une notification sur le téléphone.",
    facts: [["5 min", "entre deux passages prévus"], ["1 400+", "annonces déjà passées en revue"]],
    note: "Usage personnel" },
  { id: "trot", name: "Trot", kind: ["phone", "phone", "phone"],
    lead: "Une appli Android qui pilote une trottinette en Bluetooth.",
    text: "Elle remplace l'appli du fabricant : vitesse et batterie en direct, verrouillage, mode de démarrage, régulateur. Un code d'accès protège l'ensemble.",
    facts: [["Bluetooth", "protocole décodé trame par trame"], ["Android", "appli installable"]],
    note: "Usage personnel" },
];
{
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  document.getElementById("index").innerHTML = PROJECTS.map((p, i) => `<li><a href="#${p.id}" data-i="${i}"><span class="arrow">→</span>${esc(p.name)}</a></li>`).join("");
  document.getElementById("cases").innerHTML = PROJECTS.map((p, i) => `
  <section class="case" id="${p.id}" data-scene="${i}">
    <div class="pin">
      <figure class="${p.kind[0]}"><img src="img/${p.id}-1.webp" alt="Écran de ${esc(p.name)}" loading="lazy"></figure>
      <article>
        <h2>${esc(p.name)}</h2>
        <p class="lead">${esc(p.lead)}</p>
        <p>${esc(p.text)}</p>
        <ul class="facts">${p.facts.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join("")}</ul>
        ${p.link ? `<a class="pill" href="${p.link[1]}" target="_blank" rel="noopener">${esc(p.link[0])} →</a>` : `<span class="ghost">${esc(p.note)}</span>`}
      </article>
    </div>
  </section>`).join("");
}
