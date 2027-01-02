
/* =====================================================
   PICOTEARN — ESPACE MEMBRE
   Version corrigée
   ===================================================== */

const SUPABASE_URL = "https://rmhzkdnoxqnmfqridjhv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_taxagg_7BOYazYoKezutUw_QexhPd3F";

const msg = document.getElementById("authmsg");
const authview = document.getElementById("authview");
const dashboard = document.getElementById("dashboard");
const memberemail = document.getElementById("memberemail");
const pagecontent = document.getElementById("pagecontent");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

let client = null;
let currentUser = null;
let busy = false;

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    displayPage(button.dataset.page);
  });
});

function showMessage(message, error = false) {
  if (!msg) return;
  msg.textContent = message;
  msg.style.color = error ? "#ff8585" : "#45d5ff";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatUSDT(value) {
  return Number(value || 0).toFixed(6) + " USDT";
}

function showLogin() {
  currentUser = null;
  authview?.classList.remove("hidden");
  dashboard?.classList.add("hidden");
  if (memberemail) memberemail.textContent = "";
  showMessage("");
}

function showPageMessage(message) {
  if (pagecontent) {
    pagecontent.textContent = message;
  }
}

function requireClient() {
  if (!client) {
    showMessage("Supabase n'est pas disponible.", true);
    return false;
  }
  return true;
}

/* INITIALISATION SUPABASE */

if (window.supabase) {
  client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );
} else {
  showMessage("Impossible de charger Supabase.", true);
}

/* CONNEXION ET INSCRIPTION */

async function auth(mode) {
  if (!requireClient() || busy) return;

  const email = emailInput?.value.trim();
  const password = passwordInput?.value;

  if (!email || !password) {
    showMessage("Entre ton e-mail et ton mot de passe.", true);
    return;
  }

  busy = true;
  const loginButton = document.getElementById("login");
  const signupButton = document.getElementById("signup");

  if (loginButton) loginButton.disabled = true;
  if (signupButton) signupButton.disabled = true;

  showMessage("Connexion en cours...");

  try {
    let result;

    if (mode === "login") {
      result = await client.auth.signInWithPassword({
        email,
        password
      });
    } else {
      const params = new URLSearchParams(location.search);
      const referralCode = params.get("ref");

      result = await client.auth.signUp({
  email,
  password,
  options: {
    emailRedirectTo: "https://sanjystevinr.github.io/Picotearn/espace-membre.html",
    data: referralCode
      ? { referral_code: referralCode }
      : {}
  }
});
}
    if (result.error) throw result.error;

    if (mode === "signup" && !result.data.session) {
      showMessage("Compte créé. Vérifie ton e-mail pour confirmer ton inscription.");
    } else if (result.data.user) {
      await showDashboard(result.data.user);
    }

  } catch (error) {
    console.error("Erreur connexion :", error);
    showMessage(error.message || "Erreur de connexion.", true);
  } finally {
    busy = false;
    if (loginButton) loginButton.disabled = false;
    if (signupButton) signupButton.disabled = false;
  }
}

/* TABLEAU DE BORD */

async function showDashboard(user) {
  if (!user) return;

  currentUser = user;
  authview?.classList.add("hidden");
  dashboard?.classList.remove("hidden");

  if (memberemail) memberemail.textContent = user.email || "";

  await displayPage("home");
  await updateConfirmedBalance();
}

/* SOLDE */

async function loadBalance() {
  if (!currentUser) return 0;

  try {
    const { data, error } = await client
      .from("ledger")
      .select("amount_usdt")
      .eq("user_id", currentUser.id);

    if (error) throw error;

    return (data || []).reduce(
      (total, item) => total + Number(item.amount_usdt || 0),
      0
    );
  } catch (error) {
    console.error("Erreur solde :", error);
    return 0;
  }
}

/* NAVIGATION */

function showAdmin() {
  window.location.href = "../admin.html";
}
async function displayPage(page) {
  if (!currentUser || !pagecontent) return;

  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  if (page === "home") return showHome();
  if (page === "missions") return showMissions();
  if (page === "marketplace") return showMarketplace();
  if (page === "profile") return showProfile();
  if (page === "rewards") return showRewards();
  if (page === "submissions") return showSubmissions();
  if (page === "withdrawals") return showWithdrawals();
  if (page === "referrals") return showReferrals();
  if (page === "admin") {
  window.location.href = "../admin.html";
  return;
}

  showPageMessage("Cette page n'est pas disponible.");
}

async function checkAdminAccess() {
  const adminButton = document.getElementById("adminMenuButton");

  console.log("TEST ADMIN : début");

  if (!adminButton) {
    console.error("Bouton admin introuvable dans HTML");
    return;
  }

  const { data: sessionData } = await client.auth.getSession();

  console.log("SESSION ACTIVE :", Boolean(sessionData.session));

  const { data, error } = await client.rpc("is_picotearn_admin");

  console.log("RÉSULTAT ADMIN :", data);
  console.log("ERREUR ADMIN :", error);

  if (!error && data === true) {
    adminButton.style.display = "inline-flex";
    console.log("ADMIN AUTORISÉ");
  } else {
    console.log("ADMIN NON AUTORISÉ");
  }
}


/* FORMULAIRE DE PUBLICATION ET PAIEMENT MARKETPLACE */

window.showPublishMissionForm = function() {
  pagecontent.innerHTML = `
    <div class="page-header">
      <h2>Publier une mission</h2>
      <p>Décris le travail que tu souhaites confier à un membre.</p>
    </div>

    <div class="card" style="padding:20px;">
      <form id="marketplaceMissionForm">
        <label>Titre de la mission</label>
        <input type="text" id="missionTitle"
          placeholder="Ex : Traduction français-anglais" required>

        <label>Description</label>
        <textarea id="missionDescription"
          placeholder="Décris précisément le travail demandé..."
          required></textarea>

        <label>Catégorie</label>
        <select id="missionCategory" required>
          <option value="">Choisir une catégorie</option>
          <option value="Traduction">Traduction</option>
          <option value="Rédaction">Rédaction</option>
          <option value="Création visuelle">Création visuelle</option>
          <option value="Saisie de données">Saisie de données</option>
          <option value="Autre">Autre</option>
        </select>

        <label>Budget total (USDT)</label>
        <input type="number" id="missionBudget"
          min="1" step="0.01" placeholder="Ex : 10" required>

        <label>Délai estimé (jours)</label>
        <input type="number" id="missionDays"
          min="1" value="3" required>

        <button type="submit" class="btn primary">
          Continuer
        </button>

        <p id="missionFormMessage"></p>
      </form>
    </div>
  `;

  document.getElementById("marketplaceMissionForm")
    .addEventListener("submit", async function(event) {
      event.preventDefault();

      const title = document.getElementById("missionTitle").value.trim();
      const description = document.getElementById("missionDescription").value.trim();
      const category = document.getElementById("missionCategory").value;
      const budget = Number(document.getElementById("missionBudget").value);
      const days = Number(document.getElementById("missionDays").value);

      const message = document.getElementById("missionFormMessage");
      const submitButton = this.querySelector("button[type='submit']");

      if (!title || !description || !category ||
          !Number.isFinite(budget) || budget < 1 ||
          !Number.isInteger(days) || days < 1) {
        message.textContent = "Vérifie les informations saisies.";
        return;
      }

      submitButton.disabled = true;
      message.textContent = "Création de la mission...";

      try {
        const { data, error } = await client.rpc(
          "create_marketplace_order",
          {
            p_title: title,
            p_description: description,
            p_category: category,
            p_budget: budget,
            p_days: days
          }
        );

        if (error) throw error;

        const created = Array.isArray(data) ? data[0] : data;
        const paymentId = created?.payment_id;

        if (!paymentId) {
          throw new Error(
            "La mission a été créée, mais son identifiant de paiement est introuvable."
          );
        }

        await showMarketplacePaymentInstructions(paymentId);

      } catch (error) {
        console.error("Erreur création mission :", error);
        message.textContent = "Erreur : " + error.message;
        submitButton.disabled = false;
      }
    });
};


/* AFFICHAGE SÉCURISÉ DES INSTRUCTIONS DE PAIEMENT */

async function showMarketplacePaymentInstructions(paymentId) {
  showPageMessage("Chargement des instructions de paiement...");

  try {
    const { data, error } = await client.functions.invoke(
      "get-marketplace-payment-instructions",
      {
        body: { payment_id: paymentId }
      }
    );

    if (error) throw error;
    if (!data?.success || !data?.payment?.deposit_address) {
      throw new Error(data?.error || "Instructions de paiement indisponibles.");
    }

    const payment = data.payment;

    pagecontent.innerHTML = `
      <div class="page-header">
        <h2>Finaliser le paiement</h2>
        <p>Ta mission attend la confirmation de ton paiement.</p>
      </div>

      <div class="card" style="padding:20px;">
        <h3>${escapeHTML(payment.title)}</h3>

        <p>Montant à payer :</p>
        <h2>${escapeHTML(formatUSDT(payment.amount_usdt))}</h2>

        <p><strong>Réseau obligatoire :</strong> TRC20</p>
        <p><strong>Cryptomonnaie :</strong> USDT</p>

        <label>Adresse de dépôt PICOTEARN</label>
        <input
          id="marketplaceDepositAddress"
          type="text"
          readonly
          value="${escapeHTML(payment.deposit_address)}"
        >

        <button type="button" id="copyMarketplaceAddress"
          class="btn secondary">
          Copier l'adresse
        </button>

        <hr>

        <p style="color:#ffb45c;">
          Attention : envoie exactement le montant demandé
          sur le réseau TRC20. Vérifie l'adresse avant de confirmer.
        </p>

        <form id="marketplaceTxidForm">
          <label>TXID de ta transaction Binance</label>
          <input
            type="text"
            id="marketplaceTxid"
            minlength="64"
            maxlength="64"
            placeholder="Colle ici ton TXID"
            required
          >

          <button type="submit" class="btn primary">
            Envoyer et vérifier mon paiement
          </button>

          <p id="marketplacePaymentMessage"></p>
        </form>
      </div>
    `;

    document.getElementById("copyMarketplaceAddress")
      .addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(payment.deposit_address);
          document.getElementById("marketplacePaymentMessage").textContent =
            "Adresse copiée.";
        } catch {
          document.getElementById("marketplaceDepositAddress").select();
          document.getElementById("marketplacePaymentMessage").textContent =
            "Adresse sélectionnée. Fais Ctrl+C pour copier.";
        }
      });

    document.getElementById("marketplaceTxidForm")
      .addEventListener("submit", async function(event) {
        event.preventDefault();

        const txid = document.getElementById("marketplaceTxid")
          .value.trim().toLowerCase();

        const message = document.getElementById("marketplacePaymentMessage");
        const button = this.querySelector("button[type='submit']");

        if (!/^[a-f0-9]{64}$/.test(txid)) {
          message.textContent = "Le TXID doit contenir 64 caractères hexadécimaux.";
          return;
        }

        button.disabled = true;
        message.textContent = "Enregistrement du TXID...";

        try {
        console.log("LONGUEUR TXID :", txid.length);
        console.log("TXID HEX VALIDE :", /^[a-f0-9]+$/.test(txid));
        console.log("TXID 64 CARACTÈRES :", txid.length === 64);
          const { error: submitError } = await client.rpc(
            "submit_marketplace_payment_txid",
            {
              p_payment_id: paymentId,
              p_transaction_id: txid
            }
          );

          if (submitError) throw submitError;

          message.textContent = "TXID enregistré. Vérification sur la blockchain...";

          const { data: verification, error: verifyError } =
  await client.functions.invoke(
    "verify-marketplace-payment",
    {
      body: { payment_id: paymentId }
    }
  );

console.log("RÉPONSE VÉRIFICATION :", verification);
console.log("ERREUR VÉRIFICATION :", verifyError);

if (verifyError) {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/verify-marketplace-payment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${(await client.auth.getSession()).data.session.access_token}`,
          "apikey": SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({ payment_id: paymentId })
      }
    );

    const details = await response.json();
    message.textContent = "Vérification : " + (details.error || details.message || "Erreur inconnue.");
  } catch (e) {
    message.textContent = "Erreur de communication avec le serveur.";
  }
}

          if (verifyError) {
  let details = "";

  try {
    if (verifyError.context) {
      const response = await verifyError.context.json();
      details = response.error || response.message || "";
    }
  } catch (e) {
    console.log("Impossible de lire le détail de l'erreur.");
  }

  message.textContent =
    "Vérification : " +
    (details || verifyError.message || "Erreur inconnue.");

} else if (verification?.success) {

  message.textContent =
    verification.message ||
    "Paiement vérifié. En attente de confirmation PICOTEARN.";

} else {

  message.textContent =
    verification?.error ||
    "La vérification n'a pas abouti. Réessaie ultérieurement.";
}
        } catch (error) {
          console.error("Erreur paiement Marketplace :", error);
          message.textContent = "Information : " + error.message;
        } finally {
          button.disabled = false;
        }
      });

  } catch (error) {
    console.error("Erreur instructions paiement :", error);
    showPageMessage("Impossible de charger les instructions : " + error.message);
  }
}

/* MARKETPLACE PICOTEARN */

async function showMarketplace() {
  showPageMessage("Chargement de la Marketplace...");

  try {
    const { data, error } = await client
      .from("marketplace_orders")
      .select("id,title,description,category,budget_usdt,estimated_days,created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false });

    if (error) throw error;

    let html = `
      <div class="page-header">
        <h2>Marketplace PICOTEARN</h2>
        <p>Découvre les missions proposées par les clients.</p>
      </div>

      <div class="card" style="padding:20px;">
        <h3>Tu as un travail à proposer ?</h3>
        <p>Les particuliers et les entreprises peuvent publier leurs missions.</p>
        <button type="button" id="publishMarketplaceMission"
                class="btn primary">
          + Publier une mission
        </button>
      </div>

      <h3>Missions financées disponibles</h3>
    `;

    if (!data || data.length === 0) {
      html += `
        <div class="card" style="padding:20px;">
          <p>Aucune mission financée n'est disponible pour le moment.</p>
          <p>Reviens bientôt découvrir les nouvelles missions !</p>
        </div>
      `;
    } else {
      data.forEach(mission => {
        html += `
          <div class="quick-item">
            <h3>${escapeHTML(mission.title)}</h3>
            <p>${escapeHTML(mission.description || "")}</p>
            <p>Catégorie : ${escapeHTML(mission.category || "Autre")}</p>
            <p>Budget : ${escapeHTML(formatUSDT(mission.budget_usdt))}</p>
            <p>Délai : ${escapeHTML(mission.estimated_days || 0)} jours</p>
          </div>
        `;
      });
    }

    pagecontent.innerHTML = html;

    document.getElementById("publishMarketplaceMission")
      ?.addEventListener("click", window.showPublishMissionForm);

  } catch (error) {
    console.error("Erreur Marketplace :", error);
    showPageMessage("Impossible de charger la Marketplace : " + error.message);
  }
}

/* ACCUEIL */

async function showHome() {
  showPageMessage("Chargement du tableau de bord...");

  const balance = await loadBalance();

  pagecontent.innerHTML = `
    <section class="pt-dashboard">

      <div class="pt-welcome">
        <span class="pt-eyebrow">✦ ESPACE MEMBRE</span>
        <h2>Bienvenue sur PICOTEARN ! 👋</h2>
        <p>Bonjour ${escapeHTML(currentUser.email)}</p>
      </div>

      <div class="pt-balance">
        <div class="pt-card-label">
          <span>💰</span>
          <span>SOLDE CONFIRMÉ</span>
        </div>
        <h1>${escapeHTML(formatUSDT(balance))}</h1>
        <p>Votre solde disponible</p>
        <span class="pt-status">✓ Solde actualisé</span>
      </div>

      <div class="pt-stats">
        <div class="pt-stat-card">
          <span>🎯</span>
          <p>Retrait minimum</p>
          <h3>10 USDT</h3>
        </div>

        <div class="pt-stat-card">
          <span>🚀</span>
          <p>Votre espace</p>
          <h3>Missions</h3>
        </div>
      </div>

      <div class="pt-action-card">
        <h3>Prêt à gagner des récompenses ?</h3>
        <p>Découvrez les missions disponibles et augmentez votre solde.</p>

        <button type="button" id="homeMissions" class="pt-btn-primary">
          🎯 Découvrir les missions
        </button>

        <button type="button" id="homeWithdraw" class="pt-btn-secondary">
          💳 Demander un retrait
        </button>
      </div>

      <div class="pt-footer">
        PICOTEARN · Votre espace de récompenses
      </div>

    </section>
  `;

  document.getElementById("homeMissions")
    ?.addEventListener("click", () => displayPage("missions"));

  document.getElementById("homeWithdraw")
    ?.addEventListener("click", () => displayPage("withdrawals"));
}

/* MISSIONS */


async function showMissions() {
  showPageMessage("Chargement des missions...");

  try {
    const { data, error } = await client
      .from("missions")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    
let html = `
  <h2>Missions disponibles</h2>

  <div class="partner-offers-card">
    <div class="partner-offers-heading">
      <div class="partner-heading-icon">✦</div>
      <div>
        <h3>Offres partenaires</h3>
        <p>Découvre des opportunités et gagne des récompenses.</p>
      </div>
    </div>

    <div class="partner-offer-item">
      <div class="partner-offer-info">
        <div class="partner-offer-icon">🌐</div>
        <div>
          <h4>Offerwall.me</h4>
          <p>Offres, enquêtes et missions partenaires</p>
        </div>
      </div>
      <button type="button" id="openPartnerOffers"
        class="partner-offer-btn offerwall-me-btn">
        Découvrir Offerwall.me <span>→</span>
      </button>
    </div>

    <div class="partner-offer-item">
      <div class="partner-offer-info">
        <div class="partner-offer-icon">🎁</div>
        <div>
          <h4>Offerwall.GG</h4>
          <p>Découvre d'autres opportunités de récompenses</p>
        </div>
      </div>
      <button type="button" id="openOfferwallGG"
        class="partner-offer-btn offerwall-gg-btn">
        Découvrir Offerwall.GG <span>→</span>
      </button>
    </div>

    <p id="offerwallMessage"></p>
  </div>

  <div id="offerwallContainer"></div>

  <h2>Autres missions</h2>
`;

    if (!data || data.length === 0) {
      html += "<p>Aucune mission disponible pour le moment.</p>";
    } else {
      data.forEach(mission => {
       const reward = mission.reward_usdt ?? mission.rewards_usdt ?? 0;

let destinationLink = "";

if (mission.destination_url) {
  try {
    const url = new URL(mission.destination_url);

    if (url.protocol === "https:" || url.protocol === "http:") {
      destinationLink = `
        <p>
          <a
            href="${escapeHTML(url.href)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visiter la page partenaire
          </a>
        </p>
      `;
    }
  } catch (error) {
    console.error("Lien de mission invalide :", error);
  }
}

html += `
  <div class="quick-item">
    <h3>${escapeHTML(mission.title)}</h3>

    <p>${escapeHTML(mission.description || "")}</p>

    <p>Récompense : ${escapeHTML(formatUSDT(reward))}</p>

    <p>Durée : ${escapeHTML(mission.estimated_minutes || 0)} minutes</p>

    ${destinationLink}

    <form class="mission-proof-form"
          data-mission-id="${escapeHTML(mission.id)}">

      <label>Ta preuve de réalisation</label>

      <textarea
        name="proof_text"
        minlength="10"
        maxlength="1500"
        required
        placeholder="Décris le travail réellement effectué..."
        style="width:100%;min-height:100px;padding:12px;">
      </textarea>

      <button type="submit">Envoyer ma preuve</button>

      <p class="mission-proof-message"></p>
    </form>
  </div>
`;
      });
    }

    pagecontent.innerHTML = html;

   pagecontent.querySelectorAll(".mission-proof-form")
  .forEach(form => {
    form.addEventListener("submit", submitMissionProof);
  });

    document.getElementById("openPartnerOffers")
      ?.addEventListener("click", async () => {
        const button = document.getElementById("openPartnerOffers");
        const message = document.getElementById("offerwallMessage");
        const container = document.getElementById("offerwallContainer");

        button.disabled = true;
        button.textContent = "Chargement des offres...";
        message.textContent = "Connexion sécurisée à Offerwall.me...";

        try {
          const { data, error } = await client.functions.invoke(
            "offerwall-user-signature",
            { body: {} }
          );

          if (error) throw error;
          if (!data || !data.url) {
            throw new Error(data?.error || "Lien Offerwall indisponible.");
          }

          const iframe = document.createElement("iframe");
          iframe.src = data.url;
          iframe.title = "Offres partenaires PICOTEARN";
          iframe.style.width = "100%";
          iframe.style.height = "800px";
          iframe.style.border = "0";
          iframe.style.borderRadius = "12px";
          iframe.setAttribute("allow", "clipboard-read; clipboard-write");

          container.replaceChildren(iframe);
          message.textContent = "Offres partenaires chargées.";

        } catch (error) {
          console.error("Erreur Offerwall :", error);
          message.textContent =
            "Impossible de charger les offres : " +
            (error.message || "Erreur serveur");
        } finally {
          button.disabled = false;
          button.textContent = "Ouvrir les offres partenaires";
         }
      });

    document.getElementById("openOfferwallGG")
      ?.addEventListener("click", openOfferwallGG);

  } catch (error) {
    console.error("Erreur missions :", error);
    showPageMessage(
      "Impossible de charger les missions : " + error.message
    );
  }
}

async function submitMissionProof(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const missionId = form.dataset.missionId;
  const proofField = form.querySelector('[name="proof_text"]');
  const message = form.querySelector(".mission-proof-message");
  const button = form.querySelector('button[type="submit"]');

  const proof = proofField.value.trim();

  if (!currentUser || !currentUser.id) {
    message.textContent = "Reconnecte-toi à ton compte.";
    return;
  }

  if (proof.length < 10 || proof.length > 1500) {
    message.textContent =
      "La preuve doit contenir entre 10 et 1500 caractères.";
    return;
  }

  button.disabled = true;
  message.textContent = "Envoi de la preuve...";

  try {
    const { data: existing, error: checkError } = await client
      .from("submissions")
      .select("id")
      .eq("user_id", currentUser.id)
      .eq("mission_id", missionId)
      .eq("status", "pending")
      .limit(1);

    if (checkError) throw checkError;

    if (existing && existing.length > 0) {
      message.textContent =
        "Tu as déjà une preuve en attente pour cette mission.";
      return;
    }

    const { error } = await client
      .from("submissions")
      .insert({
        mission_id: missionId,
        user_id: currentUser.id,
        proof_text: proof,
        status: "pending"
      });

    if (error) throw error;

    proofField.value = "";

    message.textContent =
      "Preuve envoyée avec succès ! En attente de validation.";

  } catch (error) {
    console.error("Erreur soumission :", error);
    message.textContent = "Erreur : " + error.message;
  } finally {
    button.disabled = false;
  }
}

/* RÉCOMPENSES */

async function showRewards() {
  const balance = await loadBalance();

  pagecontent.innerHTML = `
    <h2>Mes récompenses</h2>
    <div class="quick-item">
      <strong>Total des gains confirmés</strong>
      <h2>${escapeHTML(formatUSDT(balance))}</h2>
    </div>
  `;
}

/* PROFIL */

async function showProfile() {
  showPageMessage("Chargement du profil...");

  try {
    const { data, error } = await client
      .from("profiles")
      .select("full_name, points_balance")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (error) throw error;

    pagecontent.innerHTML = `
      <h2>Mon profil</h2>
      <p>E-mail : ${escapeHTML(currentUser.email)}</p>
      <p>Nom : ${escapeHTML(data?.full_name || "Non renseigné")}</p>
      <p>Points : ${escapeHTML(data?.points_balance ?? 0)}</p>
    `;
  } catch (error) {
    showPageMessage("Erreur profil : " + error.message);
  }
}

/* MES PREUVES */

async function showSubmissions() {
  showPageMessage("Chargement des preuves...");

  try {
    const { data, error } = await client
      .from("submissions")
      .select("proof_text, status, admin_note, created_at")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    let html = "<h2>Mes preuves</h2>";

    if (!data?.length) {
      html += "<p>Aucune preuve envoyée.</p>";
    } else {
      data.forEach(item => {
        html += `
          <div class="quick-item">
            <p>${escapeHTML(item.proof_text)}</p>
            <p>Statut : ${escapeHTML(item.status)}</p>
            <p>Note : ${escapeHTML(item.admin_note || "")}</p>
          </div>
        `;
      });
    }

    pagecontent.innerHTML = html;
  } catch (error) {
    showPageMessage("Erreur : " + error.message);
  }
}

/* RETRAITS */

async function showWithdrawals() {
  showPageMessage("Chargement des retraits...");

  try {
    const balance = await loadBalance();

    const { data, error } = await client
      .from("withdrawal_requests")
      .select("*")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    let html = `
      <h2>Mes retraits</h2>
      <p>Solde confirmé : ${escapeHTML(formatUSDT(balance))}</p>
      <p>Minimum : 10 USDT</p>

      <form id="withdrawForm">
        <p><input id="withdrawAmount" type="number" min="10"
          step="0.000001" placeholder="Montant USDT" required></p>
        <p><input id="walletAddress" type="text"
          placeholder="Adresse Binance" required></p>
        <p>
          <select id="withdrawNetwork" required>
            <option value="">Choisir le réseau</option>
            <option value="TRC20">TRC20</option>
            <option value="BEP20">BEP20</option>
            <option value="ERC20">ERC20</option>
          </select>
        </p>
        <button
  type="submit"
  class="withdraw-submit-btn"
>
  <i data-lucide="wallet"></i>
  Envoyer une demande de retrait
</button>
        <p id="withdrawMessage"></p>
      </form>
      <h3>Historique</h3>
    `;

    if (!data?.length) {
      html += "<p>Aucune demande de retrait.</p>";
    } else {
      data.forEach(item => {
        html += `
          <div class="quick-item">
            <p>${escapeHTML(formatUSDT(item.amount_usdt))}</p>
            <p>Statut : ${escapeHTML(item.status)}</p>
          </div>
        `;
      });
    }

    pagecontent.innerHTML = html;

    document.getElementById("withdrawForm")
      ?.addEventListener("submit", submitWithdrawal);

  } catch (error) {
    showPageMessage("Erreur retraits : " + error.message);
  }
}

async function submitWithdrawal(event) {
  event.preventDefault();

  const amount = Number(document.getElementById("withdrawAmount").value);
  const wallet = document.getElementById("walletAddress").value.trim();
  const network = document.getElementById("withdrawNetwork").value;
  const message = document.getElementById("withdrawMessage");

  if (amount < 10 || !wallet || !network) {
    message.textContent = "Vérifie les informations saisies.";
    return;
  }

  try {
    const { error } = await client.rpc("request_withdrawal", {
      p_amount: amount,
      p_wallet_address: wallet,
      p_network: network
    });

    if (error) throw error;

    message.textContent = "Demande envoyée.";
    await showWithdrawals();
  } catch (error) {
    message.textContent = "Erreur : " + error.message;
  }
}

/* PARRAINAGE */

async function showReferrals() {
  showPageMessage("Chargement du parrainage...");

  try {
    const { data, error } = await client
      .from("profiles")
      .select("referral_code")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (error) throw error;

    if (!data?.referral_code) {
      showPageMessage("Aucun code de parrainage disponible.");
      return;
    }

    const { data: rewards, error: rewardsError } = await client
      .from("referral_rewards")
      .select("referred_user_id, reward_usdt, status, created_at")
      .eq("referrer_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (rewardsError) throw rewardsError;

    const allRewards = rewards || [];

    const approvedRewards = allRewards.filter(
      item => item.status === "approved"
    );

    const totalRewards = approvedRewards.reduce(
      (total, item) => total + Number(item.reward_usdt || 0),
      0
    );

    const link = new URL(location.href);
    link.search = "";
    link.hash = "";
    link.searchParams.set("ref", data.referral_code);

    const historyHTML = allRewards.length
      ? allRewards.map(item => {
          const approved = item.status === "approved";
          const date = item.created_at
            ? new Date(item.created_at).toLocaleDateString("fr-FR")
            : "";

          return `
            <div style="padding:12px;margin:8px 0;
                        background:#142943;border-radius:10px;">
              <strong>${approved ? "✓ Prime confirmée" : "Annulée"}</strong>
              <p>${escapeHTML(formatUSDT(item.reward_usdt))}</p>
              <small>${escapeHTML(date)}</small>
            </div>
          `;
        }).join("")
      : "<p>Aucune prime de parrainage pour le moment.</p>";

    pagecontent.innerHTML = `
      <section>
        <h2>Parrainer un ami</h2>

        <p>Partage ton lien personnel :</p>

        <input
          id="referralLink"
          readonly
          value="${escapeHTML(link.href)}"
        >

       <button
  type="button"
  id="copyReferralLink"
  class="referral-copy-btn"
>
  <i data-lucide="copy"></i>
  Copier le lien
</button>

        <p id="referralMessage"></p>

        <hr>

        <h3>Mes récompenses de parrainage</h3>

        <h2>${escapeHTML(formatUSDT(totalRewards))}</h2>

        <p>Total des primes confirmées</p>

        <p>
          Nombre de primes actives :
          ${approvedRewards.length}
        </p>

        <h3>Historique des primes</h3>

        ${historyHTML}

        <p>
          Une prime correspond à 20 % de la part de PICOTEARN
          sur la première offre validée du filleul.
        </p>
      </section>
    `;

    document.getElementById("copyReferralLink")
      ?.addEventListener("click", async () => {
        const field = document.getElementById("referralLink");

        try {
          await navigator.clipboard.writeText(field.value);

          document.getElementById("referralMessage").textContent =
            "Lien copié.";
        } catch {
          field.select();

          document.getElementById("referralMessage").textContent =
            "Sélectionne le lien puis fais Ctrl+C.";
        }
      });

  } catch (error) {
    console.error("Erreur parrainage :", error);
    showPageMessage("Erreur parrainage : " + error.message);
  }
}

/* DÉCONNEXION */

async function logout() {
  if (!requireClient()) return;

  const { error } = await client.auth.signOut();

  if (error) {
    showMessage(error.message, true);
    return;
  }

  showLogin();
}

/* ÉVÉNEMENTS */

document.getElementById("login")
  ?.addEventListener("click", () => auth("login"));

document.getElementById("signup")
  ?.addEventListener("click", () => auth("signup"));

document.getElementById("forgotPassword")
  ?.addEventListener("click", async () => {

    if (!requireClient()) return;

    const email = emailInput?.value.trim();
    const button = document.getElementById("forgotPassword");

    if (!email) {
      showMessage("Entre ton adresse e-mail.", true);
      emailInput?.focus();
      return;
    }

    button.disabled = true;

    try {
      showMessage("Envoi du lien de récupération...");

      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo:
          "https://sanjystevinr.github.io/Picotearn/reset-password.html"
      });

      if (error) throw error;

      showMessage("Lien envoyé ! Vérifie ta boîte Gmail.");

    } catch (error) {
      console.error("Erreur récupération :", error);
      showMessage(error.message, true);

    } finally {
      button.disabled = false;
    }
  });

document.getElementById("logout")
  ?.addEventListener("click", logout);

/* SESSION */

async function initializeApp() {
  if (!requireClient()) return;

  try {
    const { data, error } = await client.auth.getSession();

    if (error) throw error;

    if (data.session?.user) {
      await showDashboard(data.session.user);
    } else {
      showLogin();
    }
  } catch (error) {
    console.error("Erreur session :", error);
    showLogin();
    showMessage(error.message, true);
  }
}

if (client) {
  client.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
      showLogin();
    }

    if (
      (event === "SIGNED_IN" || event === "INITIAL_SESSION") &&
      session
    ) {
      setTimeout(() => {
        checkAdminAccess();
      }, 500);
    }
  });
}

  initializeApp();

/* MISE À JOUR DU SOLDE EN HAUT DE PAGE */

async function updateConfirmedBalance() {
  const balanceElement = document.getElementById("confirmedBalance");
  const messageElement = document.getElementById("confirmedMessage");

  if (!balanceElement || !currentUser || !client) return;

  try {
    const balance = await loadBalance();

    balanceElement.textContent = formatUSDT(balance);

    if (messageElement) {
      messageElement.textContent = "Votre solde confirmé est à jour.";
    }
  } catch (error) {
    console.error("Erreur affichage solde :", error);

    balanceElement.textContent = "Indisponible";

    if (messageElement) {
      messageElement.textContent = "Erreur de récupération du solde.";
    }
  }
}

/* NAVIGATION DU MENU PICOTEARN */

document.addEventListener("click", function(event) {
  const button = event.target.closest("[data-page]");

  if (!button) return;

  const page = button.dataset.page;

  displayPage(page);
});

   /* OUVERTURE OFFERWALL.GG */

async function openOfferwallGG() {
  if (!currentUser || !currentUser.id) {
    alert("Connecte-toi pour ouvrir Offerwall.GG.");
    return;
  }

  const button = document.getElementById("openOfferwallGG");
  const message = document.getElementById("offerwallMessage");
  const container = document.getElementById("offerwallContainer");

  if (!container) {
    alert("Espace Offerwall introuvable.");
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Chargement...";
  }

  try {
    const { data, error } = await client.functions.invoke(
      "offerwall-gg-user-signature",
      { body: {} }
    );

    if (error) throw error;

    if (!data || !data.url) {
      throw new Error(data?.error || "Lien signé indisponible.");
    }

    container.innerHTML = `
      <div class="partner-iframe-wrapper">
        <iframe
          src="${data.url}"
          title="Offerwall.GG"
          width="100%"
          height="850"
          style="border:0; border-radius:14px;"
          allow="clipboard-read; clipboard-write"
        ></iframe>
      </div>
    `;

    container.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    if (message) {
      message.textContent = "Offerwall.GG est chargé.";
    }

  } catch (error) {
    console.error("Erreur Offerwall.GG :", error);

    if (message) {
      message.textContent = "Erreur : " + error.message;
    }
  } finally {
    if (button) {
      button.disabled = false;
      button.innerHTML = "Découvrir Offerwall.GG <span>→</span>";
    }
  }
}
