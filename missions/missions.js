
/* =====================================================
   PICOTEARN — ESPACE MEMBRE
   Connexion, tableau de bord, missions et retraits
   ===================================================== */

const SUPABASE_URL = "https://rmhzkdnoxqnmfqridjhv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_taxagg_7BOYazYoKezutUw_QexhPd3F";

// Vérification des éléments HTML
const msg = document.getElementById("authmsg");
const authview = document.getElementById("authview");
const dashboard = document.getElementById("dashboard");
const memberemail = document.getElementById("memberemail");
const pagecontent = document.getElementById("pagecontent");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

let client = null;
let currentUser = null;
let openingOfferwall = false;
let busy = false;

/* =====================================================
   INITIALISATION SUPABASE
   ===================================================== */

if (!window.supabase) {
  showMessage("Erreur : Supabase ne se charge pas. Vérifie ta connexion Internet.");
} else {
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
}

/* =====================================================
   OUTILS
   ===================================================== */

function formatUSDT(value) {
  const number = Number(value || 0);

  return number.toLocaleString("en-US", {
    minimumFractionDigits: 6,
    maximumFractionDigits: 6
  }) + " USDT";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (character) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[character];
  });
}

function showMessage(message, isError = false) {
  if (!msg) return;

  msg.textContent = message;
  msg.style.color = isError ? "#ff8585" : "#45d5ff";
}

function showPageMessage(message) {
  if (pagecontent) {
    pagecontent.innerHTML =
      `<p>${escapeHTML(message)}</p>`;
  }
}

function requireClient() {
  if (!client) {
    showMessage("Supabase n'est pas disponible.", true);
    return false;
  }

  return true;
}

/* =====================================================
   AFFICHAGE CONNEXION / TABLEAU DE BORD
   ===================================================== */

function showLogin() {
  currentUser = null;

  if (authview) authview.classList.remove("hidden");
  if (dashboard) dashboard.classList.add("hidden");
  if (memberemail) memberemail.textContent = "";

  showMessage("");
}

async function showDashboard(user) {
  if (!user) return;

  currentUser = user;

  if (authview) authview.classList.add("hidden");
  if (dashboard) dashboard.classList.remove("hidden");
  if (memberemail) memberemail.textContent = user.email || "";

  await displayPage("home");
}

/* =====================================================
   SOLDE CONFIRMÉ
   ===================================================== */

async function loadBalance() {
  if (!currentUser) return 0;

  const balanceElement =
    document.getElementById("confirmedBalance");

  const messageElement =
    document.getElementById("confirmedMessage");

  try {
    const { data, error } = await client
      .from("ledger")
      .select("amount_usdt")
      .eq("user_id", currentUser.id);

    if (error) throw error;

    const total = (data || []).reduce(function (sum, item) {
      return sum + Number(item.amount_usdt || 0);
    }, 0);

    if (balanceElement) {
      balanceElement.textContent = formatUSDT(total);
    }

    if (messageElement) {
      messageElement.textContent = "Tes gains confirmés";
    }

    return total;

  } catch (error) {
    console.error("Erreur solde :", error);

    if (messageElement) {
      messageElement.textContent = "Impossible de charger le solde.";
    }

    return 0;
  }
}

/* =====================================================
   PROFIL
   ===================================================== */

async function loadProfile() {
  if (!currentUser) return null;

  const { data, error } = await client
    .from("profiles")
    .select("full_name, points_balance")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) {
    console.error("Erreur profil :", error);
    return null;
  }

  return data;
}

/* =====================================================
   VÉRIFICATION ADMINISTRATEUR
   ===================================================== */

function isAdmin() {
  return Boolean(
    currentUser &&
    currentUser.app_metadata &&
    currentUser.app_metadata.picotearn_admin === true
  );
}

/* =====================================================
   NAVIGATION
   ===================================================== */

async function displayPage(page) {
  if (!currentUser || !pagecontent) return;

  document.querySelectorAll("[data-page]").forEach(function (button) {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  if (page === "home") {
    await showHome();
  } else if (page === "missions") {
    await showMissions();
  } else if (page === "submissions") {
    await showSubmissions();
  } else if (page === "rewards") {
    await showRewards();
  } else if (page === "withdrawals") {
    await showWithdrawals();
  } else if (page === "profile") {
    await showProfile();
  } else if (page === "admin-withdrawals" && isAdmin()) {
    await showAdminWithdrawals();
  } else {
    showPageMessage("Cette page n'est pas disponible.");
  }
}

/* =====================================================
   ACCUEIL
   ===================================================== */

async function showHome() {
  showPageMessage("Chargement de ton tableau de bord...");

  const balance = await loadBalance();
  const profile = await loadProfile();

  const name = profile && profile.full_name
    ? profile.full_name
    : currentUser.email;

  pagecontent.innerHTML = `
    <h2>Bienvenue sur PICOTEARN !</h2>

    <p>
      Bonjour <strong>${escapeHTML(name)}</strong>,
      heureux de te retrouver.
    </p>

    <div class="quick-grid">
      <div class="quick-item">
        <strong>Solde confirmé</strong>
        <span>${escapeHTML(formatUSDT(balance))}</span>
      </div>

      <div class="quick-item">
        <strong>Retrait minimum</strong>
        <span>10 USDT</span>
      </div>

      <div class="quick-item">
        <strong>Compte</strong>
        <span>Connecté</span>
      </div>
    </div>

    <h3 style="margin-top:25px">Que souhaites-tu faire ?</h3>

    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button type="button" id="homeMissions">
        Découvrir les missions
      </button>

      <button type="button" id="homeWithdraw">
        Demander un retrait
      </button>
    </div>
  `;

  document.getElementById("homeMissions")
    ?.addEventListener("click", function () {
      displayPage("missions");
    });

  document.getElementById("homeWithdraw")
    ?.addEventListener("click", function () {
      displayPage("withdrawals");
    });
}

/* =====================================================
   MISSIONS
   ===================================================== */

async function showMissions() {
  showPageMessage("Chargement des missions...");

  try {
    const { data, error } = await client
      .from("missions")
      .select("id, title, description, category, rewards_usdt, estimated_minutes, is_active")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    let html = `
      <h2>Missions disponibles</h2>
      <p>Découvre les missions proposées sur PICOTEARN.</p>
    `;

    if (!data || data.length === 0) {
      html += `
        <p>Aucune mission n'est disponible pour le moment.</p>
      `;
    } else {
      data.forEach(function (mission) {
        html += `
          <div class="quick-item" style="margin-top:12px">
            <strong>${escapeHTML(mission.title)}</strong>

            <p>${escapeHTML(mission.description || "")}</p>

            <span>
              Catégorie : ${escapeHTML(mission.category || "Générale")}
            </span>

            <p>
              Récompense :
              <strong>${escapeHTML(formatUSDT(mission.rewards_usdt))}</strong>
            </p>

            <p>
              Durée estimée :
              ${escapeHTML(mission.estimated_minutes || 0)} minutes
            </p>
          </div>
        `;
      });
    }

    html += `
      <div class="notice">
        Les missions partenaires sont soumises aux règles de validation
        de chaque plateforme.
      </div>

      <button type="button" id="openPartnerOffers" style="margin-top:18px">
        Ouvrir les missions partenaires
      </button>
    `;

    pagecontent.innerHTML = html;

    document.getElementById("openPartnerOffers")
      ?.addEventListener("click", openOfferwall);

  } catch (error) {
    console.error("Erreur missions :", error);
    showPageMessage("Impossible de charger les missions. Vérifie la configuration Supabase.");
  }
}

/* =====================================================
   OUVERTURE OFFRES PARTENAIRES
   ===================================================== */

async function openOfferwall() {
  if (!currentUser || openingOfferwall) return;

  openingOfferwall = true;

  const button = document.getElementById("openPartnerOffers");

  if (button) {
    button.disabled = true;
    button.textContent = "Ouverture...";
  }

  try {
    const { data, error } = await client.functions.invoke(
      "offerwall-user-signature",
      {
        body: {}
      }
    );

    if (error) throw error;

    const offerUrl =
      data?.url ||
      data?.offerwall_url ||
      data?.link;

    if (!offerUrl) {
      throw new Error("Le lien de la plateforme partenaire est absent de la réponse.");
    }

    const safeUrl = new URL(offerUrl);

    if (safeUrl.protocol !== "https:") {
      throw new Error("Le lien partenaire n'est pas sécurisé.");
    }

    window.open(safeUrl.href, "_blank", "noopener,noreferrer");

  } catch (error) {
    console.error("Erreur plateforme partenaire :", error);
    alert("Impossible d'ouvrir les missions partenaires : " + error.message);

  } finally {
    openingOfferwall = false;

    if (button) {
      button.disabled = false;
      button.textContent = "Ouvrir les missions partenaires";
    }
  }
}

/* =====================================================
   MES PREUVES
   ===================================================== */

async function showSubmissions() {
  showPageMessage("Chargement de tes preuves...");

  try {
    const { data, error } = await client
      .from("submissions")
      .select("id, mission_id, proof_text, status, admin_note, created_at")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    let html = `
      <h2>Mes preuves</h2>
      <p>Consulte le statut de tes participations.</p>
    `;

    if (!data || data.length === 0) {
      html += "<p>Tu n'as pas encore envoyé de preuve.</p>";
    } else {
      html += `
        <div style="overflow-x:auto">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Preuve</th>
                <th>Statut</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
      `;

      data.forEach(function (item) {
        html += `
          <tr>
            <td>${escapeHTML(new Date(item.created_at).toLocaleDateString("fr-FR"))}</td>
            <td>${escapeHTML(item.proof_text || "")}</td>
            <td>${escapeHTML(item.status || "En attente")}</td>
            <td>${escapeHTML(item.admin_note || "")}</td>
          </tr>
        `;
      });

      html += "</tbody></table></div>";
    }

    pagecontent.innerHTML = html;

  } catch (error) {
    console.error("Erreur preuves :", error);
    showPageMessage("Impossible de charger tes preuves.");
  }
}

/* =====================================================
   RÉCOMPENSES
   ===================================================== */

async function showRewards() {
  showPageMessage("Chargement de tes récompenses...");

  try {
    const { data, error } = await client
      .from("ledger")
      .select("amount_usdt")
      .eq("user_id", currentUser.id);

    if (error) throw error;

    const total = (data || []).reduce(function (sum, item) {
      return sum + Number(item.amount_usdt || 0);
    }, 0);

    pagecontent.innerHTML = `
      <h2>Mes récompenses</h2>

      <div class="quick-item">
        <strong>Total des gains confirmés</strong>
        <span>${escapeHTML(formatUSDT(total))}</span>
      </div>

      <p style="margin-top:18px">
        Les récompenses sont ajoutées après validation des missions.
      </p>
    `;

  } catch (error) {
    console.error("Erreur récompenses :", error);
    showPageMessage("Impossible de charger tes récompenses.");
  }
}

/* =====================================================
   RETRAITS
   ===================================================== */

async function loadWithdrawals() {
  const { data, error } = await client
    .from("withdrawal_requests")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data || [];
}

async function showWithdrawals() {
  showPageMessage("Chargement de tes retraits...");

  try {
    const balance = await loadBalance();
    const withdrawals = await loadWithdrawals();

    let html = `
      <h2>Mes retraits</h2>

      <div class="quick-item">
        <strong>Solde confirmé</strong>
        <span>${escapeHTML(formatUSDT(balance))}</span>
      </div>

      <h3 style="margin-top:24px">Nouvelle demande</h3>

      <p>Montant minimum : 10 USDT</p>

      <form id="withdrawForm">
        <p>
          <label for="withdrawAmount">Montant en USDT</label><br>
          <input id="withdrawAmount" type="number"
            min="10" step="0.000001" required>
        </p>

        <p>
          <label for="walletAddress">Adresse Binance</label><br>
          <input id="walletAddress" type="text"
            placeholder="Ton adresse de réception" required>
        </p>

        <p>
          <label for="withdrawNetwork">Réseau</label><br>
          <select id="withdrawNetwork" required>
            <option value="">Choisir un réseau</option>
            <option value="TRC20">TRC20</option>
            <option value="BEP20">BEP20</option>
            <option value="ERC20">ERC20</option>
          </select>
        </p>

        <button type="submit">Envoyer ma demande</button>
        <p id="withdrawMessage"></p>
      </form>

      <h3 style="margin-top:30px">Historique des retraits</h3>
    `;

    if (withdrawals.length === 0) {
      html += "<p>Aucune demande de retrait pour le moment.</p>";
    } else {
      html += `
        <div style="overflow-x:auto">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Montant</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
      `;

      withdrawals.forEach(function (item) {
        html += `
          <tr>
            <td>${escapeHTML(new Date(item.created_at).toLocaleDateString("fr-FR"))}</td>
            <td>${escapeHTML(formatUSDT(item.amount_usdt))}</td>
            <td>${escapeHTML(item.status || "En attente")}</td>
          </tr>
        `;
      });

      html += "</tbody></table></div>";
    }

    pagecontent.innerHTML = html;

    document.getElementById("withdrawForm")
      ?.addEventListener("submit", submitWithdrawal);

  } catch (error) {
    console.error("Erreur retraits :", error);
    showPageMessage("Impossible de charger tes retraits.");
  }
}

async function submitWithdrawal(event) {
  event.preventDefault();

  const amount = Number(
    document.getElementById("withdrawAmount").value
  );

  const wallet = document.getElementById("walletAddress").value.trim();
  const network = document.getElementById("withdrawNetwork").value;
  const message = document.getElementById("withdrawMessage");

  if (!Number.isFinite(amount) || amount < 10) {
    message.textContent = "Le montant minimum est de 10 USDT.";
    return;
  }

  if (!wallet || !network) {
    message.textContent = "Remplis tous les champs.";
    return;
  }

  const button = event.target.querySelector("button[type='submit']");
  button.disabled = true;
  button.textContent = "Envoi...";

  try {
    const { error } = await client.rpc("request_withdrawal", {
      p_amount: amount,
      p_wallet_address: wallet,
      p_network: network
    });

    if (error) throw error;

    message.textContent = "Ta demande a été envoyée.";
    await showWithdrawals();

  } catch (error) {
    console.error("Erreur demande retrait :", error);
    message.textContent = error.message || "Impossible d'envoyer la demande.";

    button.disabled = false;
    button.textContent = "Envoyer ma demande";
  }
}

/* =====================================================
   PROFIL
   ===================================================== */

async function showProfile() {
  showPageMessage("Chargement de ton profil...");

  try {
    const profile = await loadProfile();

    pagecontent.innerHTML = `
      <h2>Mon profil</h2>

      <div class="quick-item">
        <strong>Adresse e-mail</strong>
        <span>${escapeHTML(currentUser.email)}</span>
      </div>

      <div class="quick-item" style="margin-top:12px">
        <strong>Nom complet</strong>
        <span>${escapeHTML(profile?.full_name || "Non renseigné")}</span>
      </div>

      <div class="quick-item" style="margin-top:12px">
        <strong>Points</strong>
        <span>${escapeHTML(profile?.points_balance ?? 0)}</span>
      </div>

      <p style="margin-top:20px">
        Ton compte PICOTEARN est personnel.
        Ne partage jamais ton mot de passe.
      </p>
    `;

  } catch (error) {
    console.error("Erreur profil :", error);
    showPageMessage("Impossible de charger ton profil.");
  }
}

/* =====================================================
   ADMINISTRATEUR — RETRAITS
   ===================================================== */

async function showAdminWithdrawals() {
  if (!isAdmin()) {
    showPageMessage("Accès réservé à l'administrateur.");
    return;
  }

  showPageMessage("Chargement des demandes...");

  try {
    const { data, error } = await client
      .from("withdrawal_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    let html = `
      <h2>Administration des retraits</h2>
    `;

    if (!data || data.length === 0) {
      html += "<p>Aucune demande.</p>";
    } else {
      data.forEach(function (item) {
        html += `
          <div class="quick-item" style="margin-top:12px">
            <strong>${escapeHTML(item.amount_usdt)} USDT</strong>
            <p>Utilisateur : ${escapeHTML(item.user_id)}</p>
            <p>Adresse : ${escapeHTML(item.wallet_address || "")}</p>
            <p>Réseau : ${escapeHTML(item.network || "")}</p>
            <p>Statut : ${escapeHTML(item.status || "")}</p>

            <select id="status-${escapeHTML(item.id)}">
              <option value="pending">En attente</option>
              <option value="approved">Approuvé</option>
              <option value="rejected">Refusé</option>
            </select>

            <button type="button"
              data-save-withdrawal="${escapeHTML(item.id)}">
              Enregistrer
            </button>
          </div>
        `;
      });
    }

    pagecontent.innerHTML = html;

    document.querySelectorAll("[data-save-withdrawal]")
      .forEach(function (button) {
        button.addEventListener("click", function () {
          saveAdminWithdrawal(button.dataset.saveWithdrawal);
        });
      });

  } catch (error) {
    console.error("Erreur administration :", error);
    showPageMessage("Impossible de charger les demandes.");
  }
}

async function saveAdminWithdrawal(id) {
  if (!isAdmin()) return;

  const select = document.getElementById("status-" + id);

  if (!select) return;

  const { error } = await client
    .from("withdrawal_requests")
    .update({ status: select.value })
    .eq("id", id);

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  alert("Statut mis à jour.");
  await showAdminWithdrawals();
}

/* =====================================================
   CONNEXION ET INSCRIPTION
   ===================================================== */

async function auth(mode) {
  if (!requireClient() || busy) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage("Entre ton adresse e-mail et ton mot de passe.", true);
    return;
  }

  busy = true;

  const loginButton = document.getElementById("login");
  const signupButton = document.getElementById("signup");

  if (loginButton) loginButton.disabled = true;
  if (signupButton) signupButton.disabled = true;

  showMessage(
    mode === "login"
      ? "Connexion en cours..."
      : "Création du compte en cours..."
  );

  try {
    let result;

    if (mode === "login") {
      result = await client.auth.signInWithPassword({
        email: email,
        password: password
      });
    } else {
      result = await client.auth.signUp({
        email: email,
        password: password
      });
    }

    if (result.error) throw result.error;

    if (mode === "signup" && !result.data.session) {
      showMessage(
        "Compte créé. Vérifie ta boîte e-mail pour confirmer ton inscription."
      );
    } else if (result.data.user) {
      showMessage("Connexion réussie.");
      await showDashboard(result.data.user);
    }

  } catch (error) {
    console.error("Erreur authentification :", error);
    showMessage(error.message || "Une erreur est survenue.", true);

  } finally {
    busy = false;

    if (loginButton) loginButton.disabled = false;
    if (signupButton) signupButton.disabled = false;
  }
}

/* =====================================================
   DÉCONNEXION
   ===================================================== */

async function logout() {
  if (!requireClient()) return;

  const { error } = await client.auth.signOut();

  if (error) {
    console.error("Erreur déconnexion :", error);
    alert("Impossible de se déconnecter : " + error.message);
    return;
  }

  showLogin();
}

/* =====================================================
   ÉVÉNEMENTS
   ===================================================== */

document.getElementById("login")
  ?.addEventListener("click", function () {
    auth("login");
  });

document.getElementById("signup")
  ?.addEventListener("click", function () {
    auth("signup");
  });

document.getElementById("logout")
  ?.addEventListener("click", logout);

document.querySelectorAll("[data-page]")
  .forEach(function (button) {
    button.addEventListener("click", function () {
      displayPage(button.dataset.page);
    });
  });

/* =====================================================
   SESSION EXISTANTE
   ===================================================== */

async function initializeApp() {
  if (!requireClient()) return;

  try {
    const { data, error } = await client.auth.getSession();

    if (error) throw error;

    if (data.session && data.session.user) {
      await showDashboard(data.session.user);
    } else {
      showLogin();
    }

  } catch (error) {
    console.error("Erreur session :", error);
    showLogin();
    showMessage("Impossible de vérifier la session : " + error.message, true);
  }
}

if (client) {
  client.auth.onAuthStateChange(function (event, session) {
    if (event === "SIGNED_OUT") {
      showLogin();
    } else if (event === "SIGNED_IN" && session?.user) {
      showDashboard(session.user);
    }
  });

  initializeApp();
}
