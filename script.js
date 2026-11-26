// Le script unique du site, chargé sur toutes les pages avec defer.
// Chaque partie vérifie d'abord que son élément existe sur la page.

// La langue de la page choisit les textes affichés par le script.
const anglais = document.documentElement.lang === "en";

// ---------------------------------------------------------------- 1. Mode sombre (toutes les pages)

const boutonTheme = document.querySelector("#bouton-theme");

function appliquerTheme(sombre) {
  document.body.classList.toggle("sombre", sombre);
  boutonTheme.setAttribute("aria-pressed", String(sombre));
  if (sombre) {
    boutonTheme.textContent = anglais ? "Light mode" : "Mode clair";
  } else {
    boutonTheme.textContent = anglais ? "Dark mode" : "Mode sombre";
  }
}

// Le choix est gardé en mémoire d'une page à l'autre.
let themeMemorise = null;
try {
  themeMemorise = localStorage.getItem("theme");
} catch (erreur) {
  // mémoire bloquée par le navigateur : tant pis
}
appliquerTheme(themeMemorise === "sombre");

boutonTheme.addEventListener("click", function () {
  const sombre = !document.body.classList.contains("sombre");
  appliquerTheme(sombre);
  try {
    localStorage.setItem("theme", sombre ? "sombre" : "clair");
  } catch (erreur) {
    // tant pis
  }
});

// ---------------------------------------------------------------- 2. Exercice de capture (page Règles)

// Chaque problème : les pierres posées et l'intersection qui capture.
// Les positions sont [colonne, ligne], en partant de 0 en haut à gauche.
const problemes = [
  { noires: [[1, 2], [3, 2], [2, 1]], blanches: [[2, 2]], reponse: [2, 3] },
  { noires: [[0, 0], [3, 0], [1, 1]], blanches: [[1, 0], [2, 0]], reponse: [2, 1] },
  { noires: [[4, 1], [3, 2], [3, 3]], blanches: [[4, 2], [4, 3]], reponse: [4, 4] },
];

const plateau = document.querySelector("#plateau");
const consigne = document.querySelector("#consigne-exercice");
const message = document.querySelector("#message-exercice");
const boutonSuivant = document.querySelector("#probleme-suivant");
let numero = 0;

function contient(liste, x, y) {
  for (const position of liste) {
    if (position[0] === x && position[1] === y) return true;
  }
  return false;
}

function poserPierre(bouton, couleur) {
  const pierre = document.createElement("span");
  pierre.className = "pierre " + couleur;
  bouton.append(pierre);
}

function afficherProbleme() {
  const probleme = problemes[numero];
  plateau.textContent = "";
  message.textContent = "";
  boutonSuivant.hidden = true;
  consigne.textContent = anglais
    ? `Problem ${numero + 1} of ${problemes.length}: where should Black play to capture?`
    : `Problème ${numero + 1} sur ${problemes.length} : où Noir doit-il jouer pour capturer ?`;

  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "intersection";
      if (x === 0) bouton.classList.add("bord-gauche");
      if (x === 4) bouton.classList.add("bord-droit");
      if (y === 0) bouton.classList.add("bord-haut");
      if (y === 4) bouton.classList.add("bord-bas");

      if (contient(probleme.noires, x, y)) {
        poserPierre(bouton, "noire");
        bouton.disabled = true;
        bouton.setAttribute("aria-label", anglais ? "Black stone" : "Pierre noire");
      } else if (contient(probleme.blanches, x, y)) {
        poserPierre(bouton, "blanche");
        bouton.disabled = true;
        bouton.setAttribute("aria-label", anglais ? "White stone" : "Pierre blanche");
      } else {
        bouton.setAttribute("aria-label", anglais
          ? `Play column ${x + 1}, row ${y + 1}`
          : `Jouer colonne ${x + 1}, ligne ${y + 1}`);
        bouton.addEventListener("click", function () {
          jouer(bouton, x, y);
        });
      }
      plateau.append(bouton);
    }
  }
}

function jouer(bouton, x, y) {
  const probleme = problemes[numero];
  if (x === probleme.reponse[0] && y === probleme.reponse[1]) {
    poserPierre(bouton, "noire");
    // Les pierres blanches capturées disparaissent du plateau.
    for (const pierre of plateau.querySelectorAll(".blanche")) {
      pierre.remove();
    }
    for (const intersection of plateau.querySelectorAll("button")) {
      intersection.disabled = true;
    }
    if (numero < problemes.length - 1) {
      message.textContent = anglais ? "Captured! The white stones had no liberty left." : "Capturé ! Les pierres blanches n'avaient plus aucune liberté.";
      boutonSuivant.hidden = false;
    } else {
      message.textContent = anglais ? "Well done, you solved all three problems!" : "Bravo, vous avez résolu les trois problèmes !";
    }
  } else {
    message.textContent = anglais
      ? "Not there: count the empty points next to the white stones."
      : "Pas ici : comptez les intersections vides qui touchent les pierres blanches.";
  }
}

if (plateau) {
  afficherProbleme();
  boutonSuivant.addEventListener("click", function () {
    numero++;
    afficherProbleme();
  });
}

// ---------------------------------------------------------------- 3. Quiz vrai ou faux (page Des échecs au go)

const questions = document.querySelectorAll(".question");
const score = document.querySelector("#score");
let repondues = 0;
let justes = 0;

for (const question of questions) {
  const boutons = question.querySelectorAll("button");
  for (const bouton of boutons) {
    bouton.addEventListener("click", function () {
      const bonneReponse = question.dataset.reponse;
      for (const autre of boutons) {
        autre.disabled = true;
        if (autre.dataset.choix === bonneReponse) autre.classList.add("juste");
      }
      if (bouton.dataset.choix === bonneReponse) {
        justes++;
      } else {
        bouton.classList.add("faux");
      }
      question.querySelector(".explication").hidden = false;
      repondues++;
      if (repondues === questions.length) {
        score.textContent = anglais
          ? `Your score: ${justes} out of ${questions.length}.`
          : `Votre score : ${justes} sur ${questions.length}.`;
      }
    });
  }
}

// ---------------------------------------------------------------- 4. Le dark pattern volontaire (accueil)
// Fausse preuve sociale : ce nombre est inventé, tiré au hasard. Explication sur la page Crédits.

const preuve = document.querySelector("#preuve");

function inventerVisiteurs() {
  const nombre = 14 + Math.floor(Math.random() * 25);
  preuve.textContent = anglais
    ? `${nombre} chess players are discovering go right now`
    : `${nombre} joueurs d'échecs découvrent le go en ce moment`;
}

if (preuve) {
  inventerVisiteurs();
  preuve.hidden = false;
  setInterval(inventerVisiteurs, 7000);
}
