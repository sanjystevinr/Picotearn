/* =====================================================
   PICOTEARN — ESPACE MEMBRE
   Version premium — Tableau de bord
   ===================================================== */

const SUPABASE_URL = "https://rmhzkdnoxqnmfqridjhv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_taxagg_7BOYazYoKezutUw_QexhPd3F";

// Éléments HTML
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
  showMessage("Erreur : Supabase ne se charge pas. Vérifie ta connexion Internet.", true);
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
  updateAdminMenu();

  if (authview) authview.classList.remove("hidden");
  if (dashboard) dashboard.classList.add("hidden");
  if (memberemail) memberemail.textContent = "";

  showMessage("");
}

function updateAdminMenu() {
  const adminButton = document.getElementById("adminMenuButton");
  if (adminButton) {
    adminButton.style.display = isAdmin() ? "inline-flex" : "none";
  }
}

async function showDashboard(user) {
  if (!user) return;

  currentUser = user;
  updateAdminMenu();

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
  } else if (page === "referrals") {
    await showReferrals();
  } else if (page === "admin-withdrawals" && isAdmin()) {
    await showAdminWithdrawals();
  } else {
    showPageMessage("Cette page n'est pas disponible.");
  }
}
/* =====================================================
   PICOTEARN — ESPACE MEMBRE
   Version premium — Tableau de bord
   ===================================================== */

const SUPABASE_URL = "https://rmhzkdnoxqnmfqridjhv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_taxagg_7BOYazYoKezutUw_QexhPd3F";

// Éléments HTML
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
  showMessage("Erreur : Supabase ne se charge pas. Vérifie ta connexion Internet.", true);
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
  updateAdminMenu();

  if (authview) authview.classList.remove("hidden");
  if (dashboard) dashboard.classList.add("hidden");
  if (memberemail) memberemail.textContent = "";

  showMessage("");
}

function updateAdminMenu() {
  const adminButton = document.getElementById("adminMenuButton");
  if (adminButton) {
    adminButton.style.display = isAdmin() ? "inline-flex" : "none";
  }
}

async function showDashboard(user) {
  if (!user) return;

  currentUser = user;
  updateAdminMenu();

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
  } else if (page === "referrals") {
    await showReferrals();
  } else if (page === "admin-withdrawals" && isAdmin()) {
    await showAdminWithdrawals();
  } else {
    showPageMessage("Cette page n'est pas disponible.");
  }
}
/* =====================================================
   ACCUEIL — TABLEAU DE BORD PREMIUM
   ===================================================== */

async function showHome() {
  showPageMessage("Chargement de ton tableau de bord...");

  const balance = await loadBalance();
  const email = currentUser.email || "Membre PICOTEARN";

  pagecontent.innerHTML = `
    <section style="width:100%;">

      <div style="
        padding:28px;
        margin-bottom:24px;
        border:1px solid rgba(69,170,255,.22);
        border-radius:20px;
        background:linear-gradient(120deg,#102b49,#0b192c);
        box-shadow:0 12px 35px rgba(0,0,0,.18);
      ">

        <div style="
          color:#45c8ff;
          font-size:13px;
          font-weight:700;
          letter-spacing:1.5px;
          margin-bottom:12px;
        ">
          <i data-lucide="sparkles"
             style="width:16px;height:16px;vertical-align:middle;"></i>
          ESPACE MEMBRE
        </div>

        <h2 style="
          font-size:28px;
          margin:0 0 12px;
          color:#fff;
        ">
          Bienvenue sur PICOTEARN !
        </h2>

        <p style="color:#a9bed3;margin:0;font-size:15px;">
          Bonjour
          <strong style="color:#fff;">${escapeHTML(email)}</strong>,
          heureux de te retrouver.
        </p>

      </div>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(210px,1fr));
        gap:16px;
        margin-bottom:28px;
      ">

        <div style="
          padding:24px;
          border-radius:18px;
          background:linear-gradient(135deg,#123b59,#10263e);
          border:1px solid rgba(69,213,255,.3);
        ">

          <div style="
            display:flex;
            align-items:center;
            gap:10px;
            color:#a9c6dc;
            font-size:14px;
            margin-bottom:18px;
          ">
            <i data-lucide="wallet" style="color:#45d5ff;"></i>
            Solde confirmé
          </div>

          <div style="
            font-size:25px;
            font-weight:800;
            color:#fff;
            overflow-wrap:anywhere;
          ">
            ${escapeHTML(formatUSDT(balance))}
          </div>

          <p style="
            font-size:12px;
            color:#8eabc2;
            margin:12px 0 0;
          ">
            Tes gains confirmés
          </p>

        </div>

        <div style="
          padding:24px;
          border-radius:18px;
          background:#102238;
          border:1px solid rgba(69,170,255,.18);
        ">

          <div style="
            display:flex;
            align-items:center;
            gap:10px;
            color:#a9c6dc;
            font-size:14px;
            margin-bottom:18px;
          ">
            <i data-lucide="arrow-down-to-line" style="color:#45d5ff;"></i>
            Retrait minimum
          </div>

          <div style="
            font-size:25px;
            font-weight:800;
            color:#fff;
          ">
            10 USDT
          </div>

          <p style="
            font-size:12px;
            color:#8eabc2;
            margin:12px 0 0;
          ">
            Seuil minimum de retrait
          </p>

        </div>

        <div style="
          padding:24px;
          border-radius:18px;
          background:#102238;
          border:1px solid rgba(69,170,255,.18);
        ">

          <div style="
            display:flex;
            align-items:center;
            gap:10px;
            color:#a9c6dc;
            font-size:14px;
            margin-bottom:18px;
          ">
            <i data-lucide="shield-check" style="color:#36d69a;"></i>
            État du compte
          </div>

          <div style="
            font-size:25px;
            font-weight:800;
            color:#36d69a;
          ">
            Connecté
          </div>

          <p style="
            font-size:12px;
            color:#8eabc2;
            margin:12px 0 0;
          ">
            Session active
          </p>

        </div>

      </div>

      <div style="margin-bottom:18px;">

        <h3 style="
          font-size:21px;
          color:#fff;
          margin-bottom:8px;
        ">
          Que souhaites-tu faire ?
        </h3>

        <p style="color:#9aafc4;font-size:14px;">
          Continue ton expérience et découvre les opportunités PICOTEARN.
        </p>

      </div>

      <div style="
        display:flex;
        gap:14px;
        flex-wrap:wrap;
      ">

        <button type="button" id="homeMissions"
          style="
            display:flex;
            align-items:center;
            justify-content:center;
            gap:10px;
            padding:15px 22px;
            border:0;
            border-radius:12px;
            background:linear-gradient(135deg,#087fbd,#16b8e5);
            color:white;
            font-weight:700;
            cursor:pointer;
          ">
          <i data-lucide="rocket"></i>
          Découvrir les missions
        </button>

        <button type="button" id="homeWithdraw"
          style="
            display:flex;
            align-items:center;
            justify-content:center;
            gap:10px;
            padding:15px 22px;
            border:1px solid rgba(69,170,255,.35);
            border-radius:12px;
            background:#142943;
            color:#fff;
            font-weight:700;
            cursor:pointer;
          ">
          <i data-lucide="wallet-cards"></i>
          Demander un retrait
        </button>

      </div>

    </section>
  `;

  if (window.lucide) {
    window.lucide.createIcons();
  }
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
      .select("id, title, description, category, reward_usdt, estimated_minutes, is_active")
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
              <strong>${escapeHTML(formatUSDT(mission.reward_usdt))}</strong>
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
  showPageMessage("Chargement du profil...");

  try {
    const profile = await loadProfile();

    pagecontent.innerHTML = `
      <h2>Mon profil</h2>

      <div class="quick-item">
        <p><strong>Adresse e-mail</strong></p>
        <p>${escapeHTML(currentUser.email || "")}</p>

        <p><strong>Nom complet</strong></p>
        <p>${escapeHTML(profile?.full_name || "Non renseigné")}</p>

        <p><strong>Points</strong></p>
        <p>${escapeHTML(profile?.points_balance || 0)}</p>
      </div>
    `;

  } catch (error) {
    console.error("Erreur profil :", error);
    showPageMessage("Impossible de charger ton profil.");
  }
}

/* =====================================================
   PARRAINAGE — INVITER UN AMI
   ===================================================== */

async function showReferrals() {
  showPageMessage("Chargement du parrainage...");

  try {
    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("referral_code")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (profileError) throw profileError;

    const referralCode = profile?.referral_code || "";

    const referralLink = referralCode
      ? `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(referralCode)}`
      : "";

    const { data: referrals, error: referralsError } = await client
      .from("referrals")
      .select("id, reward_usdt, reward_paid, created_at")
      .eq("referrer_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (referralsError) {
      console.warn("Historique parrainage :", referralsError);
    }

    const list = referrals || [];
    const paidCount = list.filter(item => item.reward_paid).length;
    const pendingCount = list.length - paidCount;

    pagecontent.innerHTML = `
      <h2>Parrainer un ami</h2>

      <p>
        Invite tes amis à découvrir PICOTEARN.
      </p>

      <div class="quick-item" style="margin-top:18px">
        <h3>Ta récompense</h3>
        <strong style="font-size:25px;color:#36d69a">
          0,20 USDT
        </strong>

        <p>
          La récompense est prévue après inscription de ton ami,
          réalisation d'au moins une mission partenaire et confirmation
          de cette mission par la plateforme.
        </p>
      </div>

      <div class="quick-item" style="margin-top:18px">
        <h3>Ton lien personnel</h3>

        ${
          referralLink
            ? `
              <input
                id="referralLink"
                type="text"
                readonly
                value="${escapeHTML(referralLink)}"
                style="width:100%;"
              >

              <button type="button" id="copyReferralLink">
                Copier mon lien
              </button>
            `
            : `
              <p>Ton code de parrainage n'est pas encore disponible.</p>
            `
        }
      </div>

      <div class="quick-item" style="margin-top:18px">
        <h3>Statistiques</h3>
        <p>Amis parrainés : <strong>${list.length}</strong></p>
        <p>Récompenses confirmées : <strong>${paidCount}</strong></p>
        <p>En attente : <strong>${pendingCount}</strong></p>
      </div>
    `;

    document.getElementById("copyReferralLink")
      ?.addEventListener("click", async function () {
        const input = document.getElementById("referralLink");

        try {
          await navigator.clipboard.writeText(input.value);
          alert("Lien de parrainage copié !");
        } catch (error) {
          input.select();
          document.execCommand("copy");
          alert("Lien de parrainage copié !");
        }
      });

  } catch (error) {
    console.error("Erreur parrainage :", error);
    showPageMessage("Impossible de charger le parrainage.");
  }
}

/* =====================================================
/* =====================================================
   ADMIN — DEMANDES DE RETRAIT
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
      .select("id, user_id, amount_usdt, wallet_address, network, status, txid, admin_note, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    let html = `<h2>Administration des retraits</h2>`;

    if (!data || data.length === 0) {
      html += `<p>Aucune demande de retrait pour le moment.</p>`;
    } else {
      data.forEach(function (item) {
        const currentStatus = item.status || "pending";
        const isPaid = currentStatus === "paid";

        html += `
          <div class="quick-item" style="margin-top:14px;padding:18px;">
            <p><strong>Utilisateur :</strong> ${escapeHTML(item.user_id)}</p>
            <p><strong>Montant :</strong> ${escapeHTML(formatUSDT(item.amount_usdt))}</p>
            <p><strong>Adresse :</strong> ${escapeHTML(item.wallet_address || "")}</p>
            <p><strong>Réseau :</strong> ${escapeHTML(item.network || "")}</p>
            <p><strong>Date :</strong> ${escapeHTML(item.created_at ? new Date(item.created_at).toLocaleString("fr-FR") : "")}</p>
            <p><strong>Statut actuel :</strong> ${escapeHTML(currentStatus)}</p>
            <p><strong>TXID enregistré :</strong> ${escapeHTML(item.txid || "Aucun")}</p>

            <label for="status-${escapeHTML(item.id)}">Nouveau statut</label>
            <select id="status-${escapeHTML(item.id)}" ${isPaid ? "disabled" : ""}>
              <option value="pending" ${currentStatus === "pending" ? "selected" : ""}>En attente</option>
              <option value="approved" ${currentStatus === "approved" ? "selected" : ""}>Approuvé</option>
              <option value="rejected" ${currentStatus === "rejected" ? "selected" : ""}>Refusé</option>
              <option value="paid" ${isPaid ? "selected" : ""}>Payé</option>
            </select>

            <p style="margin-top:10px;">
              <label for="txid-${escapeHTML(item.id)}">TXID de transaction (obligatoire pour « Payé »)</label>
              <input id="txid-${escapeHTML(item.id)}" type="text"
                value="${escapeHTML(item.txid || "")}" placeholder="Colle le TXID Binance ici"
                ${isPaid ? "disabled" : ""} style="width:100%;box-sizing:border-box;">
            </p>

            <p>
              <label for="admin-note-${escapeHTML(item.id)}">Note administrateur (facultatif)</label>
              <textarea id="admin-note-${escapeHTML(item.id)}" rows="2"
                ${isPaid ? "disabled" : ""} style="width:100%;box-sizing:border-box;">${escapeHTML(item.admin_note || "")}</textarea>
            </p>

            ${isPaid
              ? `<p style="color:#36d69a;"><strong>Retrait marqué comme payé. Statut verrouillé.</strong></p>`
              : `<button type="button" data-withdrawal-id="${escapeHTML(item.id)}" class="saveWithdrawalStatus">Enregistrer</button>`}
          </div>
        `;
      });
    }

    pagecontent.innerHTML = html;

    document.querySelectorAll(".saveWithdrawalStatus").forEach(function (button) {
      button.addEventListener("click", function () {
        saveAdminWithdrawal(this.dataset.withdrawalId);
      });
    });

  } catch (error) {
    console.error("Erreur administration :", error);
    showPageMessage("Impossible de charger les demandes. Vérifie les autorisations Supabase.");
  }
}

async function saveAdminWithdrawal(id) {
  if (!isAdmin()) {
    alert("Accès réservé à l'administrateur.");
    return;
  }

  const select = document.getElementById("status-" + id);
  const txidInput = document.getElementById("txid-" + id);
  const noteInput = document.getElementById("admin-note-" + id);

  if (!select || !txidInput) return;

  const status = select.value;
  const txid = txidInput.value.trim();
  const adminNote = noteInput ? noteInput.value.trim() : "";

  if (status === "paid" && txid.length < 8) {
    alert("Ajoute le TXID réel de la transaction avant de marquer le retrait comme payé.");
    txidInput.focus();
    return;
  }

  if (
    status === "paid" &&
    !confirm("Confirmer que le transfert USDT a réellement été envoyé et que ce TXID correspond à ce paiement ?")
  ) {
    return;
  }

  try {
    const { error } = await client
      .from("withdrawal_requests")
      .update({
        status: status,
        txid: txid || null,
        admin_note: adminNote || null,
        updated_at: new Date().toISOString()
      })
      .eq("id", id);

    if (error) throw error;

    alert("Demande mise à jour.");
    await showAdminWithdrawals();

  } catch (error) {
    console.error("Erreur mise à jour retrait :", error);
    alert("Erreur : " + (error.message || "mise à jour impossible"));
  }
}

/* =====================================================
   CONNEXION ET INSCRIPTION
   ===================================================== */
async function auth(action) {
  if (!requireClient() || busy) return;

  const email = emailInput?.value.trim();
  const password = passwordInput?.value;

  if (!email || !password) {
    showMessage("Entre ton adresse e-mail et ton mot de passe.", true);
    return;
  }

  if (password.length < 6) {
    showMessage("Le mot de passe doit contenir au moins 6 caractères.", true);
    return;
  }

  busy = true;
  showMessage("Connexion en cours...");

  try {
    if (action === "signup") {
      const referralCode =
        new URLSearchParams(window.location.search).get("ref");

      const { data, error } = await client.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            referral_code: referralCode || null
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        await showDashboard(data.session.user);
      } else {
        showMessage(
          "Inscription réussie. Vérifie ta boîte e-mail pour confirmer ton compte."
        );
      }

    } else {
      const { data, error } = await client.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (error) throw error;

      await showDashboard(data.user);
    }

  } catch (error) {
    console.error("Erreur authentification :", error);
    showMessage(error.message || "Une erreur est survenue.", true);

  } finally {
    busy = false;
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
    alert("Impossible de se déconnecter.");
    return;
  }

  showLogin();
}

/* =====================================================
   INITIALISATION DE L'APPLICATION
   ===================================================== */

async function initializeApp() {
  if (!requireClient()) return;

  const { data, error } = await client.auth.getSession();

  if (error) {
    console.error("Erreur session :", error);
    showLogin();
    return;
  }

  if (data.session?.user) {
    await showDashboard(data.session.user);
  } else {
    showLogin();
  }

  client.auth.onAuthStateChange(function (event, session) {
    if (event === "SIGNED_OUT") {
      showLogin();
    }
  });
}

/* =====================================================
   ÉVÉNEMENTS DE NAVIGATION
   ===================================================== */

document.querySelectorAll("[data-page]").forEach(function (button) {
  button.addEventListener("click", function () {
    displayPage(this.dataset.page);
  });
});

document.getElementById("login")?.addEventListener("click", function () {
  auth("login");
});

document.getElementById("signup")?.addEventListener("click", function () {
  auth("signup");
});

document.getElementById("logout")?.addEventListener("click", logout);

/* =====================================================
   DÉMARRAGE
   ===================================================== */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}
