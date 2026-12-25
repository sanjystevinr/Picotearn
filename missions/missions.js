
const SUPABASE_URL = "https://rmhzkdnoxqnmfqridjhv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_taxagg_7BOYazYoKezutUw_QexhPd3F";

const msg = document.getElementById("authmsg");
const authview = document.getElementById("authview");
const dashboard = document.getElementById("dashboard");
const memberemail = document.getElementById("memberemail");
const pagecontent = document.getElementById("pagecontent");

let client = null;
let openingOfferwall = false;
let currentUser = null;

const formatUSDT = value =>
  Number(value || 0).toFixed(8).replace(/0+$/, "").replace(/\.$/, "") || "0";

function showLogin() {
  if (authview) {
    authview.classList.remove("hidden");
    authview.style.display = "block";
  }
  if (dashboard) {
    dashboard.classList.add("hidden");
    dashboard.style.display = "none";
  }
}

function showDashboard(email) {
  if (authview) {
    authview.classList.add("hidden");
    authview.style.display = "none";
  }
  if (dashboard) {
    dashboard.classList.remove("hidden");
    dashboard.style.display = "block";
  }
  if (memberemail) memberemail.textContent = email || "";
  displayPage("home");
}

async function loadBalance() {
  const { data, error } = await client
    .from("ledger")
    .select("amount_usdt")
    .eq("user_id", currentUser.id);

  if (error) throw error;

  return (data || []).reduce(
    (total, row) => total + Number(row.amount_usdt || 0), 0
  );
}

async function loadProfile() {
  const { data, error } = await client
    .from("profiles")
    .select("full_name, points_balance")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function loadWithdrawals() {
  const { data, error } = await client
    .from("withdrawal_requests")
    .select("id, amount_usdt, network, status, txid, admin_note, created_at")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

function isAdmin() {
  return currentUser?.app_metadata?.picotearn_admin === true ||
    currentUser?.app_metadata?.picotearn_admin === "true";
}

async function showAdminWithdrawals() {
  if (!isAdmin()) {
    pagecontent.innerHTML = "<h2>Accès refusé</h2><p>Cette page est réservée à l'administration.</p>";
    return;
  }

  pagecontent.innerHTML = "<p>Chargement des demandes de retrait...</p>";

  try {
    const { data, error } = await client
      .from("withdrawal_requests")
      .select("id, user_id, amount_usdt, wallet_address, network, status, txid, admin_note, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      pagecontent.innerHTML = "<h2>Administration — Retraits</h2><p>Aucune demande de retrait.</p>";
      return;
    }

    pagecontent.innerHTML = `
      <h2>Administration — Retraits</h2>
      <p>Vérifiez chaque demande. Effectuez le paiement manuellement sur Binance avant de choisir « payé ».</p>
      <div id="adminWithdrawalList"></div>
    `;

    const list = document.getElementById("adminWithdrawalList");

    list.innerHTML = data.map(row => `
      <article class="article" style="margin-bottom:16px">
        <p><strong>${formatUSDT(row.amount_usdt)} USDT</strong></p>
        <p>Utilisateur : <code>${escapeHTML(row.user_id)}</code></p>
        <p>Adresse : <code>${escapeHTML(row.wallet_address)}</code></p>
        <p>Réseau : ${escapeHTML(row.network)}</p>
        <p>Demandé le : ${new Date(row.created_at).toLocaleString("fr-FR")}</p>
        <label>Statut</label>
        <select data-status="${escapeHTML(row.id)}">
          <option value="pending" ${row.status === "pending" ? "selected" : ""}>En attente</option>
          <option value="approved" ${row.status === "approved" ? "selected" : ""}>Approuvé</option>
          <option value="rejected" ${row.status === "rejected" ? "selected" : ""}>Refusé</option>
          <option value="paid" ${row.status === "paid" ? "selected" : ""}>Payé</option>
        </select>
        <label>TXID de transaction (obligatoire si payé)</label>
        <input type="text" data-txid="${escapeHTML(row.id)}" value="${escapeHTML(row.txid || "")}" placeholder="Identifiant de transaction">
        <label>Note administrateur</label>
        <input type="text" data-note="${escapeHTML(row.id)}" value="${escapeHTML(row.admin_note || "")}" placeholder="Note (facultative)">
        <button class="btn primary" type="button" data-save-withdrawal="${escapeHTML(row.id)}">Enregistrer</button>
        <p class="muted">${row.txid ? "TXID actuel : " + escapeHTML(row.txid) : ""}</p>
      </article>
    `).join("");

    list.querySelectorAll("[data-save-withdrawal]").forEach(button => {
      button.addEventListener("click", () =>
        saveAdminWithdrawal(button.dataset.saveWithdrawal)
      );
    });

  } catch (error) {
    pagecontent.innerHTML = `<h2>Administration — Retraits</h2><p>Erreur : ${escapeHTML(error.message)}</p>`;
  }
}

async function saveAdminWithdrawal(id) {
  if (!isAdmin()) {
    alert("Accès refusé.");
    return;
  }

  const status = pagecontent.querySelector(`[data-status="${CSS.escape(id)}"]`)?.value;
  const txid = pagecontent.querySelector(`[data-txid="${CSS.escape(id)}"]`)?.value.trim() || "";
  const adminNote = pagecontent.querySelector(`[data-note="${CSS.escape(id)}"]`)?.value.trim() || "";

  if (status === "paid" && !txid) {
    alert("Ajoutez le TXID après avoir effectué le paiement.");
    return;
  }

  const { error } = await client
    .from("withdrawal_requests")
    .update({
      status,
      txid: txid || null,
      admin_note: adminNote || null,
      updated_at: new Date().toISOString()
    })
    .eq("id", id);

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  alert("Demande mise à jour.");
  await showAdminWithdrawals();
}

function displayPage(page) {
  if (!pagecontent) return;

  if (page === "withdrawals") {
    showWithdrawals();
    return;
  }

  if (page === "admin-withdrawals") {
    showAdminWithdrawals();
    return;
  }

  if (page === "home") {
    showHome();
    return;
  }

  if (page === "missions") {
    pagecontent.innerHTML = `
      <h2>Missions partenaires</h2>
      <p>Découvrez les missions proposées par nos partenaires.</p>
      <button class="btn primary" id="openOfferwall" type="button">
        Gagner des récompenses
      </button>
      <p id="offerwallMessage" class="muted"></p>
    `;

    document.getElementById("openOfferwall")
      .addEventListener("click", openOfferwall);
    return;
  }

  if (page === "submissions" || page === "rewards") {
    pagecontent.innerHTML = `
      <h2>${page === "rewards" ? "Mes récompenses" : "Mes participations"}</h2>
      <p>Consultez les missions et récompenses directement dans votre espace partenaire.</p>
      <button class="btn primary" id="goOffers">Ouvrir les missions</button>
    `;

    document.getElementById("goOffers")
      .addEventListener("click", () => displayPage("missions"));
    return;
  }

  if (page === "profile") {
    pagecontent.innerHTML = `
      <h2>Mon profil</h2>
      <p>${escapeHTML(currentUser.email || "")}</p>
      <button class="btn secondary" id="profileLogout">Déconnexion</button>
    `;

    document.getElementById("profileLogout")
      .addEventListener("click", logout);
  }
}

async function showHome() {
  pagecontent.innerHTML = "<p>Chargement du tableau de bord...</p>";

  try {
    const [balance, profile] = await Promise.all([
      loadBalance(), loadProfile()
    ]);

    const points = Number(profile?.points_balance || 0);

    const confirmedBalance = document.getElementById("confirmedBalance");
    const confirmedMessage = document.getElementById("confirmedMessage");

    if (confirmedBalance)
      confirmedBalance.textContent = formatUSDT(balance) + " USDT";

    if (confirmedMessage) {
      confirmedMessage.textContent = balance > 0
        ? "Vos gains confirmés sont enregistrés."
        : "Aucun gain confirmé pour le moment.";
    }

    pagecontent.innerHTML = `
      <h2>Tableau de bord</h2>
      <div class="grid">
        <article class="article">
          <p class="muted">Solde disponible</p>
          <h2>${formatUSDT(balance)} USDT</h2>
        </article>
        <article class="article">
          <p class="muted">Mes points</p>
          <h2>${formatUSDT(points)}</h2>
          <p class="muted">1 000 points = 1 USDT</p>
        </article>
      </div>
      <p>Seuil minimum de retrait : <strong>10 USDT</strong></p>
      <button class="btn primary" id="homeWithdraw">Demander un retrait</button>
      <button class="btn secondary" id="homeMissions">Voir les missions</button>
      ${isAdmin() ? '<button class="btn primary" id="homeAdmin">Administration — Retraits</button>' : ""}
    `;

    document.getElementById("homeWithdraw")
      .addEventListener("click", () => displayPage("withdrawals"));

    document.getElementById("homeMissions")
      .addEventListener("click", () => displayPage("missions"));

    document.getElementById("homeAdmin")
      ?.addEventListener("click", () => displayPage("admin-withdrawals"));

  } catch (error) {
    pagecontent.innerHTML = `
      <h2>Tableau de bord</h2>
      <p>Impossible de charger le solde : ${escapeHTML(error.message)}</p>
    `;

    const confirmedBalance = document.getElementById("confirmedBalance");
    const confirmedMessage = document.getElementById("confirmedMessage");

    if (confirmedBalance) confirmedBalance.textContent = "Indisponible";
    if (confirmedMessage) confirmedMessage.textContent = "Erreur de chargement du solde.";
  }
}

async function showWithdrawals() {
  pagecontent.innerHTML = "<p>Chargement du solde et des retraits...</p>";

  try {
    const [balance, withdrawals] = await Promise.all([
      loadBalance(), loadWithdrawals()
    ]);

    pagecontent.innerHTML = `
      <h2>Retrait Binance USDT</h2>
      <article class="article">
        <p class="muted">Solde disponible</p>
        <h2>${formatUSDT(balance)} USDT</h2>
        <p class="muted">Minimum : 10 USDT</p>
      </article>

      <form id="withdrawForm" class="panel">
        <label for="withdrawAmount">Montant à retirer (USDT)</label>
        <input id="withdrawAmount" type="number" min="10" step="0.01" required placeholder="10.00">

        <label for="walletAddress">Adresse Binance USDT</label>
        <input id="walletAddress" type="text" minlength="15" required placeholder="Votre adresse de portefeuille">

        <label for="network">Réseau</label>
        <select id="network" required>
          <option value="TRC20">TRC20</option>
          <option value="BEP20">BEP20 (BSC)</option>
          <option value="ERC20">ERC20</option>
        </select>

        <p class="muted">Vérifiez que le réseau choisi correspond exactement à celui de votre portefeuille Binance.</p>
        <button class="btn primary" type="submit">Envoyer ma demande</button>
        <p id="withdrawMessage" class="muted"></p>
      </form>

      <h2>Historique de mes retraits</h2>
      <div id="withdrawHistory"></div>
    `;

    renderWithdrawalHistory(withdrawals);

    document.getElementById("withdrawForm")
      .addEventListener("submit", submitWithdrawal);

  } catch (error) {
    pagecontent.innerHTML = `
      <h2>Retraits</h2>
      <p>Erreur : ${escapeHTML(error.message)}</p>
    `;
  }
}

function withdrawalStatusLabel(status) {
  const labels = {
    pending: "En attente",
    approved: "Approuvé",
    rejected: "Refusé",
    paid: "Payé"
  };
  return labels[status] || status || "Inconnu";
}

function renderWithdrawalHistory(rows) {
  const container = document.getElementById("withdrawHistory");

  if (!rows.length) {
    container.innerHTML = "<p>Aucune demande de retrait pour le moment.</p>";
    return;
  }

  container.innerHTML = rows.map(row => `
    <article class="article">
      <p><strong>${formatUSDT(row.amount_usdt)} USDT</strong></p>
      <p>Réseau : ${escapeHTML(row.network)}</p>
      <p>Statut : <strong>${escapeHTML(withdrawalStatusLabel(row.status))}</strong></p>
      <p class="muted">${new Date(row.created_at).toLocaleString("fr-FR")}</p>
      ${row.status === "rejected" && row.admin_note
        ? `<p><strong>Motif du refus :</strong> ${escapeHTML(row.admin_note)}</p>` : ""}
      ${row.txid ? `<p>Transaction : ${escapeHTML(row.txid)}</p>` : ""}
    </article>
  `).join("");
}

async function submitWithdrawal(event) {
  event.preventDefault();

  const message = document.getElementById("withdrawMessage");
  const button = event.target.querySelector('button[type="submit"]');

  const amount = Number(document.getElementById("withdrawAmount").value);
  const wallet = document.getElementById("walletAddress").value.trim();
  const network = document.getElementById("network").value;

  if (!Number.isFinite(amount) || amount < 10 ||
      !/^\d+(\.\d{1,2})?$/.test(String(amount))) {
    message.textContent = "Le montant minimum est de 10 USDT avec deux décimales maximum.";
    return;
  }

  if (wallet.length < 15) {
    message.textContent = "Adresse de portefeuille invalide.";
    return;
  }

  button.disabled = true;
  message.textContent = "Envoi de la demande...";

  try {
    const { data, error } = await client.rpc("request_withdrawal", {
      p_amount: amount,
      p_wallet_address: wallet,
      p_network: network
    });

    if (error) throw error;

    message.textContent = "Demande enregistrée avec succès. Identifiant : " + data;
    await showWithdrawals();

  } catch (error) {
    message.textContent = "Erreur : " + error.message;
    button.disabled = false;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function logout() {
  if (!client) return;

  const { error } = await client.auth.signOut();

  if (error) {
    if (msg) msg.textContent = error.message;
    return;
  }

  currentUser = null;
  showLogin();

  if (msg) msg.textContent = "Vous êtes déconnecté.";
}

async function openOfferwall() {
  if (!client || openingOfferwall) return;

  const message = document.getElementById("offerwallMessage");
  const button = document.getElementById("openOfferwall");
  const newTab = window.open("about:blank", "_blank");

  if (!newTab) {
    if (message) message.textContent = "Autorisez les fenêtres pop-up pour PICOTEARN.";
    return;
  }

  openingOfferwall = true;

  if (button) button.disabled = true;
  if (message) message.textContent = "Chargement des missions...";

  try {
    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();

    if (sessionError || !sessionData.session) {
      throw new Error("Votre session a expiré. Reconnectez-vous.");
    }

    const { data, error } = await client.functions.invoke(
      "offerwall-user-signature", { body: {} }
    );

    if (error) throw new Error("Erreur Offerwall : " + error.message);
    if (!data || !data.url) throw new Error("Adresse Offerwall non reçue.");

    newTab.location.href = data.url;

    if (message) message.textContent = "Missions chargées.";

  } catch (error) {
    newTab.close();
    if (message) message.textContent = error.message || "Une erreur est survenue.";

  } finally {
    openingOfferwall = false;
    if (button) button.disabled = false;
  }
}

async function auth(mode) {
  if (!client) {
    if (msg) msg.textContent = "Supabase ne se charge pas.";
    return;
  }

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || password.length < 8) {
    if (msg) msg.textContent = "Entrez un e-mail valide et un mot de passe d'au moins 8 caractères.";
    return;
  }

  if (msg) msg.textContent = "Connexion en cours...";

  try {
    const result = mode === "signup"
      ? await client.auth.signUp({ email, password })
      : await client.auth.signInWithPassword({ email, password });

    if (result.error) throw result.error;

    if (mode === "signup" && !result.data.session) {
      msg.textContent = "Inscription réussie. Vérifiez votre e-mail.";
      return;
    }

    if (result.data.session) {
      currentUser = result.data.session.user;
      showDashboard(currentUser.email);
      if (msg) msg.textContent = "";
    }

  } catch (error) {
    if (msg) msg.textContent = "Erreur : " + error.message;
  }
}

try {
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
  } else if (msg) {
    msg.textContent = "La bibliothèque Supabase ne se charge pas.";
  }

} catch (error) {
  if (msg) msg.textContent = "Erreur de configuration : " + error.message;
}

document.getElementById("signup")?.addEventListener("click", () => auth("signup"));
document.getElementById("login")?.addEventListener("click", () => auth("login"));
document.getElementById("logout")?.addEventListener("click", logout);

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => displayPage(button.dataset.page));
});

if (client) {
  client.auth.getSession().then(({ data, error }) => {
    if (!error && data.session) {
      currentUser = data.session.user;
      showDashboard(currentUser.email);
    } else {
      currentUser = null;
      showLogin();
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user || null;

    if (currentUser) {
      showDashboard(currentUser.email);
    } else {
      showLogin();
    }
  });
}
