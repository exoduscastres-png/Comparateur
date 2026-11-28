"use strict";

// ===== Persistance =====
const CLE = "capodd_data_v1";

const THEMES = [
  { id: "economie", label: "Économie & Travail" },
  { id: "sante", label: "Santé" },
  { id: "education", label: "Éducation" },
  { id: "ecologie", label: "Écologie & Énergie" },
  { id: "securite", label: "Sécurité & Justice" },
  { id: "societe", label: "Société & Migrations" },
  { id: "institutions", label: "Institutions & Démocratie" },
  { id: "international", label: "International & Défense" }
];

const MOTIFS_RETRAIT = [
  "N'a pas obtenu les 500 signatures d'élus",
  "Se désiste au profit d'un autre candidat",
  "Retire sa candidature (raison personnelle)",
  "Candidature invalidée (Conseil constitutionnel)",
  "Renonce : ne souhaite plus se présenter",
  "Autre (préciser)"
];

function graine() {
  return {
    candidats: CANDIDATS_INITIAUX.map(function (c, i) {
      return {
        id: i + 1, nom: c.nom, parti: c.parti, note: c.note || "",
        statut: "actif", motifRetrait: null, precisionRetrait: "", dateRetrait: null
      };
    }),
    propositions: [],
    liens: []
  };
}

function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) {
      const d = JSON.parse(brut);
      if (d && Array.isArray(d.candidats)) return d;
    }
  } catch (e) { /* stockage illisible : repart de la graine */ }
  const g = graine();
  try { localStorage.setItem(CLE, JSON.stringify(g)); } catch (e) {}
  return g;
}

function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); }
  catch (e) { alert("Impossible d'enregistrer (stockage navigateur indisponible)."); }
}

let etat = charger();
let vue = { vue: "candidats", candidatId: null, oddId: null };

// ===== Petits utilitaires =====
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function uid(liste) {
  return liste.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1;
}
function fmtDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleDateString("fr-FR");
}
function candidat(id) {
  for (let i = 0; i < etat.candidats.length; i++) {
    if (etat.candidats[i].id === id) return etat.candidats[i];
  }
  return null;
}
function proposition(id) {
  for (let i = 0; i < etat.propositions.length; i++) {
    if (etat.propositions[i].id === id) return etat.propositions[i];
  }
  return null;
}
function objectif(id) {
  for (let i = 0; i < GRILLE_ODD.odd.length; i++) {
    if (GRILLE_ODD.odd[i].id === id) return GRILLE_ODD.odd[i];
  }
  return null;
}
function themeLabel(t) {
  for (let i = 0; i < THEMES.length; i++) if (THEMES[i].id === t) return THEMES[i].label;
  return t || "";
}
function badge(c) {
  if (c === "favorable") return '<span class="badge badge-f">Favorable</span>';
  if (c === "neutre") return '<span class="badge badge-n">Neutre</span>';
  return '<span class="badge badge-o">Opposée</span>';
}

// ===== Actions =====
const App = {

  aller: function (v) {
    vue = { vue: v, candidatId: null, oddId: null };
    rendre();
  },

  ouvrirCandidat: function (id) {
    vue = { vue: "candidat", candidatId: id, oddId: null };
    rendre();
  },

  ouvrirOdd: function (id) {
    vue = { vue: "oddDetail", candidatId: null, oddId: id };
    rendre();
  },

  ajouterCandidat: function () {
    const nom = document.getElementById("nc-nom").value.trim();
    const parti = document.getElementById("nc-parti").value.trim();
    const note = document.getElementById("nc-note").value.trim();
    if (!nom) { alert("Le nom est obligatoire."); return; }
    etat.candidats.push({
      id: uid(etat.candidats), nom: nom, parti: parti, note: note,
      statut: "actif", motifRetrait: null, precisionRetrait: "", dateRetrait: null
    });
    sauver(); rendre();
  },

  retirerCandidat: function (id) {
    const c = candidat(id);
    if (!c) return;
    let options = "";
    for (let i = 0; i < MOTIFS_RETRAIT.length; i++) {
      options += '<option value="' + esc(MOTIFS_RETRAIT[i]) + '">' + esc(MOTIFS_RETRAIT[i]) + "</option>";
    }
    document.getElementById("boite-titre").textContent = "Retirer " + c.nom + " ?";
    document.getElementById("boite-contenu").innerHTML =
      "<p class='meta'>La candidature sera déplacée dans la liste « Retirés », avec son motif et la date. " +
      "Ses propositions et notations ODD sont conservées.</p>" +
      '<label class="champ-libelle">Motif du retrait (obligatoire)</label>' +
      '<select id="motif-retrait" class="champ"><option value="">— Choisir un motif —</option>' + options + "</select>" +
      '<label class="champ-libelle">Précision (optionnel)</label>' +
      '<input id="precision-retrait" class="champ" placeholder="Ex. au profit de ...">' +
      '<div class="ligne" style="margin-top:12px">' +
      '<button class="btn" onclick="App.validerRetrait(' + id + ')">Valider le retrait</button>' +
      '<button class="btn-secondary" onclick="App.fermerVoile()">Annuler</button></div>';
    document.getElementById("voile").hidden = false;
  },

  validerRetrait: function (id) {
    const motif = document.getElementById("motif-retrait").value;
    const precision = document.getElementById("precision-retrait").value.trim();
    if (!motif) { alert("Le motif du retrait est obligatoire."); return; }
    const c = candidat(id);
    if (!c) return;
    c.statut = "retire";
    c.motifRetrait = motif;
    c.precisionRetrait = precision;
    c.dateRetrait = Date.now();
    sauver(); App.fermerVoile(); rendre();
  },

  retablir: function (id) {
    const c = candidat(id);
    if (!c) return;
    c.statut = "actif";
    c.motifRetrait = null;
    c.precisionRetrait = "";
    c.dateRetrait = null;
    sauver(); rendre();
  },

  fermerVoile: function () {
    document.getElementById("voile").hidden = true;
  },

  ajouterProposition: function (candidatId) {
    const titre = document.getElementById("np-titre").value.trim();
    const theme = document.getElementById("np-theme").value;
    const detail = document.getElementById("np-detail").value.trim();
    if (!titre) { alert("Le titre de la proposition est obligatoire."); return; }
    etat.propositions.push({
      id: uid(etat.propositions), candidatId: candidatId,
      theme: theme, titre: titre, detail: detail
    });
    sauver(); rendre();
  },

  supprimerProposition: function (id) {
    if (!confirm("Supprimer cette proposition et ses rattachements ODD ?")) return;
    etat.propositions = etat.propositions.filter(function (p) { return p.id !== id; });
    etat.liens = etat.liens.filter(function (l) { return l.propositionId !== id; });
    sauver(); rendre();
  },

  basculerNotation: function (propId) {
    const zone = document.getElementById("notation-" + propId);
    if (!zone) return;
    if (zone.innerHTML === "") {
      let opts = "";
      for (let i = 0; i < GRILLE_ODD.odd.length; i++) {
        const o = GRILLE_ODD.odd[i];
        opts += '<option value="' + o.id + '">ODD ' + o.id + " — " + esc(o.nom) + "</option>";
      }
      zone.innerHTML =
        '<label class="champ-libelle">Objectif ODD</label>' +
        '<select id="odd-sel-' + propId + '" class="champ" onchange="App.changerOdd(' + propId + ')">' + opts + "</select>" +
        '<div id="zone-cible-' + propId + '"></div>' +
        '<label class="champ-libelle">Contribution à la cible</label>' +
        '<select id="contrib-sel-' + propId + '" class="champ">' +
        '<option value="favorable">Favorable</option>' +
        '<option value="neutre">Neutre</option>' +
        '<option value="opposee">Opposée</option></select>' +
        '<label class="champ-libelle">Justification (obligatoire, une phrase factuelle)</label>' +
        '<textarea id="justif-' + propId + '" class="champ" rows="2"></textarea>' +
        '<label class="champ-libelle">URL de source (optionnel)</label>' +
        '<input id="source-' + propId + '" class="champ" placeholder="https://...">' +
        '<div style="margin-top:10px"><button class="btn" onclick="App.enregistrerLien(' + propId + ')">Enregistrer le rattachement</button></div>';
      App.changerOdd(propId);
    } else {
      zone.innerHTML = "";
    }
  },

  changerOdd: function (propId) {
    const sel = document.getElementById("odd-sel-" + propId);
    const zone = document.getElementById("zone-cible-" + propId);
    const o = objectif(parseInt(sel.value, 10));
    if (!o) { zone.innerHTML = ""; return; }
    let opts = "";
    for (let j = 0; j < o.cibles.length; j++) {
      const c = o.cibles[j];
      opts += '<option value="' + esc(c.code) + '">' + esc(c.code) + " — " + esc(c.libelle) + "</option>";
    }
    zone.innerHTML =
      '<label class="champ-libelle">Cible (ODD ' + o.id + ")</label>" +
      '<select id="cible-sel-' + propId + '" class="champ">' + opts + "</select>";
  },

  enregistrerLien: function (propId) {
    const p = proposition(propId);
    if (!p) return;
    const oddId = parseInt(document.getElementById("odd-sel-" + propId).value, 10);
    const cible = document.getElementById("cible-sel-" + propId).value;
    const contribution = document.getElementById("contrib-sel-" + propId).value;
    const justification = document.getElementById("justif-" + propId).value.trim();
    const sourceUrl = document.getElementById("source-" + propId).value.trim();
    if (!justification) { alert("La justification est obligatoire (méthodologie Cap ODD)."); return; }
    etat.liens.push({
      id: uid(etat.liens), propositionId: p.id, candidatId: p.candidatId,
      propositionTitre: p.titre, odd: oddId, cible: cible,
      contribution: contribution, justification: justification,
      sourceUrl: sourceUrl || null, updatedAt: Date.now()
    });
    sauver(); rendre();
  },

  supprimerLien: function (id) {
    etat.liens = etat.liens.filter(function (l) { return l.id !== id; });
    sauver(); rendre();
  },

  exporter: function () {
    const blob = new Blob([JSON.stringify(etat, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cap-odd-donnees.json";
    a.click();
    URL.revokeObjectURL(a.href);
  },

  importer: function (ev) {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const lecteur = new FileReader();
    lecteur.onload = function () {
      try {
        const d = JSON.parse(lecteur.result);
        if (!d || !Array.isArray(d.candidats)) throw new Error("format");
        if (confirm("Remplacer toutes les données actuelles par le fichier importé ?")) {
          etat = d;
          sauver();
          vue = { vue: "candidats", candidatId: null, oddId: null };
          rendre();
        }
      } catch (e) {
        alert("Fichier illisible : le format attendu est un export JSON de l'application.");
      }
    };
    lecteur.readAsText(f);
    ev.target.value = "";
  }
};

// ===== Rendu =====
function navOnglet(v) {
  const boutons = document.querySelectorAll("#onglets button");
  for (let i = 0; i < boutons.length; i++) {
    const actif = (boutons[i].getAttribute("data-vue") === v);
    boutons[i].classList.toggle("actif", actif);
  }
}

function carteCandidat(c) {
  const props = etat.propositions.filter(function (p) { return p.candidatId === c.id; });
  const liens = etat.liens.filter(function (l) { return l.candidatId === c.id; });
  let html = '<div class="carte carte-cliquable" onclick="App.ouvrirCandidat(' + c.id + ')">' +
    '<div class="ligne"><div class="pousse">' +
    '<span class="titre">' + esc(c.nom) + "</span>" +
    (c.parti ? ' <span class="meta">— ' + esc(c.parti) + "</span>" : "") +
    "</div>";
  if (c.statut === "retire") {
    html += '<span class="badge badge-o">Retiré</span>';
  } else {
    html += '<button class="btn-danger" onclick="event.stopPropagation();App.retirerCandidat(' + c.id + ')">Retirer</button>';
  }
  html += "</div>";
  if (c.note) html += '<div class="meta">' + esc(c.note) + "</div>";
  if (c.statut === "retire") {
    html += '<div class="meta">Motif : ' + esc(c.motifRetrait) +
      (c.precisionRetrait ? " — " + esc(c.precisionRetrait) : "") +
      " · " + fmtDate(c.dateRetrait) +
      ' · <button class="btn-danger" onclick="event.stopPropagation();App.retablir(' + c.id + ')">Rétablir</button></div>';
  }
  html += '<div class="decompte">' + props.length + " proposition(s) · " + liens.length + " rattachement(s) ODD</div></div>";
  return html;
}

function vueCandidats() {
  const actifs = etat.candidats.filter(function (c) { return c.statut === "actif"; });
  const retires = etat.candidats.filter(function (c) { return c.statut === "retire"; });
  let html = "<h2>Candidats en lice (" + actifs.length + ")</h2>";
  if (actifs.length === 0) html += '<p class="meta">Aucun candidat actif.</p>';
  for (let i = 0; i < actifs.length; i++) html += carteCandidat(actifs[i]);

  html += '<div class="carte formulaire"><strong>Ajouter un candidat</strong>' +
    '<label class="champ-libelle">Nom</label><input id="nc-nom" class="champ">' +
    '<label class="champ-libelle">Parti</label><input id="nc-parti" class="champ">' +
    '<label class="champ-libelle">Précision de statut (optionnel)</label><input id="nc-note" class="champ">' +
    '<div style="margin-top:10px"><button class="btn" onclick="App.ajouterCandidat()">Ajouter</button></div></div>';

  if (retires.length > 0) {
    html += "<h2>Candidats retirés (" + retires.length + ")</h2>";
    for (let i = 0; i < retires.length; i++) html += carteCandidat(retires[i]);
  }
  return html;
}

function vueCandidat(id) {
  const c = candidat(id);
  if (!c) return vueCandidats();
  const props = etat.propositions.filter(function (p) { return p.candidatId === id; });
  let html = '<button class="btn-secondary" onclick="App.aller(\'candidats\')">← Tous les candidats</button>' +
    "<h2>" + esc(c.nom) + (c.parti ? ' <span class="meta">— ' + esc(c.parti) + "</span>" : "") + "</h2>";
  if (c.note) html += '<div class="meta">' + esc(c.note) + "</div>";

  html += "<h3>Programme (" + props.length + " proposition" + (props.length > 1 ? "s" : "") + ")</h3>";
  if (props.length === 0) html += '<p class="meta">Aucune proposition saisie pour l\'instant.</p>';
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    const liens = etat.liens.filter(function (l) { return l.propositionId === p.id; });
    html += '<div class="carte repli"><details>' +
      "<summary>" + esc(p.titre) + ' <span class="meta">(' + esc(themeLabel(p.theme)) + ")</span></summary>" +
      (p.detail ? "<p>" + esc(p.detail) + "</p>" : "") + "</details>";
    html += '<div class="ligne"><button class="btn-secondary" onclick="App.basculerNotation(' + p.id + ')">Rattacher à un ODD</button>' +
      '<button class="btn-danger" onclick="App.supprimerProposition(' + p.id + ')">Supprimer</button></div>';
    if (liens.length > 0) {
      for (let j = 0; j < liens.length; j++) {
        const l = liens[j];
        html += '<div class="ligne" style="margin-top:8px">' +
          '<span class="meta">ODD ' + l.odd + " · cible " + esc(l.cible) + "</span>" + badge(l.contribution) +
          '<div class="pousse"></div>' +
          '<button class="btn-danger" onclick="App.supprimerLien(' + l.id + ')">Suppr.</button></div>' +
          '<div class="meta" style="margin:2px 0 0">' + esc(l.justification) + "</div>" +
          (l.sourceUrl ? '<div class="note-source">Source : <a class="lien" href="' + esc(l.sourceUrl) + '" target="_blank" rel="noopener">' + esc(l.sourceUrl) + "</a></div>" : "");
      }
    }
    html += '<div id="notation-' + p.id + '"></div></div>';
  }

  let optsThemes = "";
  for (let i = 0; i < THEMES.length; i++) {
    optsThemes += '<option value="' + THEMES[i].id + '">' + esc(THEMES[i].label) + "</option>";
  }
  html += '<div class="carte formulaire"><strong>Ajouter une proposition</strong>' +
    '<label class="champ-libelle">Titre</label><input id="np-titre" class="champ">' +
    '<label class="champ-libelle">Thème</label><select id="np-theme" class="champ">' + optsThemes + "</select>" +
    '<label class="champ-libelle">Détail (optionnel)</label><textarea id="np-detail" class="champ" rows="2"></textarea>' +
    '<div style="margin-top:10px"><button class="btn" onclick="App.ajouterProposition(' + id + ')">Ajouter la proposition</button></div></div>';
  return html;
}

function vueOdd() {
  let html = "<h2>Les 17 Objectifs de développement durable</h2>" +
    '<p class="meta">Décompte des notations de tous les candidats actifs, toutes propositions confondues. Cliquez sur un objectif pour le détail.</p>';
  for (let i = 0; i < GRILLE_ODD.odd.length; i++) {
    const o = GRILLE_ODD.odd[i];
    const actifs = etat.candidats.filter(function (c) { return c.statut === "actif"; })
      .map(function (c) { return c.id; });
    const l = etat.liens.filter(function (x) {
      return x.odd === o.id && actifs.indexOf(x.candidatId) !== -1;
    });
    const f = l.filter(function (x) { return x.contribution === "favorable"; }).length;
    const n = l.filter(function (x) { return x.contribution === "neutre"; }).length;
    const op = l.filter(function (x) { return x.contribution === "opposee"; }).length;
    html += '<div class="carte carte-cliquable" onclick="App.ouvrirOdd(' + o.id + ')">' +
      '<div class="ligne">' +
      '<span class="pastille" style="background:' + o.couleur + '"></span>' +
      '<div class="pousse"><span class="titre">ODD ' + o.id + " — " + esc(o.nom) + "</span>" +
      '<div class="decompte">' + o.cibles.length + " cible(s) France · " +
      (l.length === 0 ? "aucune proposition rattachée"
        : l.length + " rattachement(s) : " + f + " favorable(s), " + n + " neutre(s), " + op + " opposée(s)") +
      "</div></div></div></div>";
  }
  return html;
}

function vueOddDetail(oddId) {
  const o = objectif(oddId);
  if (!o) return vueOdd();
  const liens = etat.liens.filter(function (l) { return l.odd === oddId; })
    .sort(function (a, b) { return b.updatedAt - a.updatedAt; });
  let html = '<button class="btn-secondary" onclick="App.aller(\'odd\')">← Tous les ODD</button>' +
    '<h2><span class="pastille" style="background:' + o.couleur + ';display:inline-block;vertical-align:middle"></span> ' +
    "ODD " + o.id + " — " + esc(o.nom) + "</h2>" +
    '<p class="meta">Cibles France : ';
  for (let i = 0; i < o.cibles.length; i++) {
    html += (i > 0 ? " · " : "") + esc(o.cibles[i].code);
  }
  html += "</p>";
  if (liens.length === 0) {
    html += '<p class="meta">Aucune proposition rattachée à cet objectif. Ouvrez un candidat pour noter ses propositions.</p>';
  }
  for (let i = 0; i < liens.length; i++) {
    const l = liens[i];
    const c = candidat(l.candidatId);
    html += '<div class="carte' + (c && c.statut === "retire" ? " retrait" : "") + '">' +
      '<span class="titre">' + esc(l.propositionTitre) + "</span> " + badge(l.contribution) +
      '<div class="meta">' + esc(c ? c.nom : "Candidat supprimé") + " · cible " + esc(l.cible) +
      (c && c.statut === "retire" ? " · candidat retiré" : "") + "</div>" +
      '<div class="meta" style="margin-top:4px">' + esc(l.justification) + "</div>" +
      (l.sourceUrl ? '<div class="note-source">Source : <a class="lien" href="' + esc(l.sourceUrl) + '" target="_blank" rel="noopener">' + esc(l.sourceUrl) + "</a></div>" : "") +
      "</div>";
  }
  return html;
}

function vueMethodo() {
  return "<h2>Méthodologie Cap ODD</h2>" +
    '<div class="carte">' +
    "<p><strong>1. Un rattachement, une cible.</strong> Chaque mesure d'un programme est rattachée à un couple ODD + cible France (grille de " + GRILLE_ODD.version + ", cadre ONU / Agenda 2030).</p>" +
    "<p><strong>2. Trois contributions possibles.</strong> Une mesure est notée <span class=\"badge badge-f\">Favorable</span>, <span class=\"badge badge-n\">Neutre</span> ou <span class=\"badge badge-o\">Opposée</span> à la cible.</p>" +
    "<p><strong>3. Justification obligatoire.</strong> Une phrase factuelle, vérifiable, avec si possible une URL de source (programme, déclaration, vote parlementaire).</p>" +
    "<p><strong>4. Pas de score global.</strong> Aucune note pondérée : la neutralité impose une lecture objectif par objectif, candidat par candidat.</p>" +
    "<p><strong>5. Suivi des candidatures.</strong> Un retrait est toujours motivé (500 signatures, désistement...) et réversible ; l'historique est conservé.</p>" +
    "</div>" +
    '<div class="carte"><strong>Sources</strong><ul class="meta">' +
    '<li><a class="lien" href="https://unstats.un.org/sdgs/report/2026/" target="_blank" rel="noopener">ONU — Objectifs de développement durable</a></li>' +
    '<li><a class="lien" href="https://www.insee.fr/fr/statistiques/2654944" target="_blank" rel="noopener">Insee — Indicateurs pour le suivi national des ODD (Cnis 2018, 98 indicateurs)</a></li>' +
    '<li><a class="lien" href="https://www.statistiques.developpement-durable.gouv.fr/indicateurs-nationaux-de-developpement-durable" target="_blank" rel="noopener">CGDD/SDES — Indicateurs nationaux de développement durable</a></li>' +
    "</ul>" +
    '<p class="meta">Méthodologie complète : dépôt GitHub <strong>ComparateurProgrammes</strong>, fichier <code>docs/odd/cap-odd-methodologie.md</code>.</p></div>';
}

function rendre() {
  navOnglet(vue.vue === "candidat" ? "candidats" : (vue.vue === "oddDetail" ? "odd" : vue.vue));
  const zone = document.getElementById("app");
  if (vue.vue === "candidats") zone.innerHTML = vueCandidats();
  else if (vue.vue === "candidat") zone.innerHTML = vueCandidat(vue.candidatId);
  else if (vue.vue === "odd") zone.innerHTML = vueOdd();
  else if (vue.vue === "oddDetail") zone.innerHTML = vueOddDetail(vue.oddId);
  else if (vue.vue === "methodo") zone.innerHTML = vueMethodo();
  window.scrollTo(0, 0);
}

document.addEventListener("DOMContentLoaded", function () {
  const boutons = document.querySelectorAll("#onglets button");
  for (let i = 0; i < boutons.length; i++) {
    boutons[i].addEventListener("click", function () {
      App.aller(boutons[i].getAttribute("data-vue"));
    });
  }
  rendre();
});
