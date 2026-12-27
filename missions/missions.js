/* =====================================================
   PICOTEARN — ESPACE MEMBRE
   Version premium — Tableau de bord
   ===================================================== */
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PICOTEARN — Code missions.js</title>
<style>
body{font-family:Arial,sans-serif;background:#071426;color:#edf5ff;margin:0;padding:22px}
main{max-width:1100px;margin:auto}h1{color:#43c7ff}p{line-height:1.5;color:#c1d1e2}
textarea{width:100%;height:70vh;box-sizing:border-box;background:#0c1d32;color:#d9f3ff;border:1px solid #31506d;border-radius:10px;padding:16px;font:13px/1.5 Consolas,monospace;white-space:pre}
button{background:#12a879;color:white;border:0;border-radius:8px;padding:12px 18px;font-weight:bold;cursor:pointer;margin:10px 0}
.note{background:#142943;padding:14px;border-radius:9px;margin:15px 0}
</style>
</head>
<body><main>
<h1>PICOTEARN — Code missions.js</h1>
<div class="note"><strong>Important :</strong> Copie ce JavaScript dans le fichier <code>missions.js</code> de GitHub. Ne remplace pas <code>espace-membre.html</code>.</div>
<p>Clique sur « Copier tout le code », puis ouvre <code>missions.js</code> dans GitHub et remplace son ancien contenu.</p>
<button type="button" id="copy">Copier tout le code</button>
<span id="status" aria-live="polite"></span>
<textarea id="code" spellcheck="false">
/* =====================================================
   PICOTEARN — ESPACE MEMBRE
   Version premium — Tableau de bord
   ===================================================== */

const SUPABASE_URL = &quot;https://rmhzkdnoxqnmfqridjhv.supabase.co&quot;;

const SUPABASE_PUBLISHABLE_KEY =
  &quot;sb_publishable_taxagg_7BOYazYoKezutUw_QexhPd3F&quot;;

// Éléments HTML
const msg = document.getElementById(&quot;authmsg&quot;);
const authview = document.getElementById(&quot;authview&quot;);
const dashboard = document.getElementById(&quot;dashboard&quot;);
const memberemail = document.getElementById(&quot;memberemail&quot;);
const pagecontent = document.getElementById(&quot;pagecontent&quot;);

const emailInput = document.getElementById(&quot;email&quot;);
const passwordInput = document.getElementById(&quot;password&quot;);

let client = null;
let currentUser = null;
let openingOfferwall = false;
let busy = false;

/* =====================================================
   INITIALISATION SUPABASE
   ===================================================== */

if (!window.supabase) {
  showMessage(&quot;Erreur : Supabase ne se charge pas. Vérifie ta connexion Internet.&quot;, true);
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

  return number.toLocaleString(&quot;en-US&quot;, {
    minimumFractionDigits: 6,
    maximumFractionDigits: 6
  }) + &quot; USDT&quot;;
}

function escapeHTML(value) {
  return String(value ?? &quot;&quot;).replace(/[&amp;&lt;&gt;&quot;&#x27;]/g, function (character) {
    return {
      &quot;&amp;&quot;: &quot;&amp;amp;&quot;,
      &quot;&lt;&quot;: &quot;&amp;lt;&quot;,
      &quot;&gt;&quot;: &quot;&amp;gt;&quot;,
      &#x27;&quot;&#x27;: &quot;&amp;quot;&quot;,
      &quot;&#x27;&quot;: &quot;&amp;#039;&quot;
    }[character];
  });
}

function showMessage(message, isError = false) {
  if (!msg) return;

  msg.textContent = message;
  msg.style.color = isError ? &quot;#ff8585&quot; : &quot;#45d5ff&quot;;
}

function showPageMessage(message) {
  if (pagecontent) {
    pagecontent.innerHTML =
      `&lt;p&gt;${escapeHTML(message)}&lt;/p&gt;`;
  }
}

function requireClient() {
  if (!client) {
    showMessage(&quot;Supabase n&#x27;est pas disponible.&quot;, true);
    return false;
  }

  return true;
}

/* =====================================================
   AFFICHAGE CONNEXION / TABLEAU DE BORD
   ===================================================== */

function showLogin() {
  currentUser = null;

  if (authview) authview.classList.remove(&quot;hidden&quot;);
  if (dashboard) dashboard.classList.add(&quot;hidden&quot;);
  if (memberemail) memberemail.textContent = &quot;&quot;;

  showMessage(&quot;&quot;);
}

async function showDashboard(user) {
  if (!user) return;

  currentUser = user;

  if (authview) authview.classList.add(&quot;hidden&quot;);
  if (dashboard) dashboard.classList.remove(&quot;hidden&quot;);
  if (memberemail) memberemail.textContent = user.email || &quot;&quot;;

  await displayPage(&quot;home&quot;);
}

/* =====================================================
   SOLDE CONFIRMÉ
   ===================================================== */

async function loadBalance() {
  if (!currentUser) return 0;

  const balanceElement =
    document.getElementById(&quot;confirmedBalance&quot;);

  const messageElement =
    document.getElementById(&quot;confirmedMessage&quot;);

  try {
    const { data, error } = await client
      .from(&quot;ledger&quot;)
      .select(&quot;amount_usdt&quot;)
      .eq(&quot;user_id&quot;, currentUser.id);

    if (error) throw error;

    const total = (data || []).reduce(function (sum, item) {
      return sum + Number(item.amount_usdt || 0);
    }, 0);

    if (balanceElement) {
      balanceElement.textContent = formatUSDT(total);
    }

    if (messageElement) {
      messageElement.textContent = &quot;Tes gains confirmés&quot;;
    }

    return total;

  } catch (error) {
    console.error(&quot;Erreur solde :&quot;, error);

    if (messageElement) {
      messageElement.textContent = &quot;Impossible de charger le solde.&quot;;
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
    .from(&quot;profiles&quot;)
    .select(&quot;full_name, points_balance&quot;)
    .eq(&quot;id&quot;, currentUser.id)
    .maybeSingle();

  if (error) {
    console.error(&quot;Erreur profil :&quot;, error);
    return null;
  }

  return data;
}

/* =====================================================
   VÉRIFICATION ADMINISTRATEUR
   ===================================================== */

function isAdmin() {
  return Boolean(
    currentUser &amp;&amp;
    currentUser.app_metadata &amp;&amp;
    currentUser.app_metadata.picotearn_admin === true
  );
}

/* =====================================================
   NAVIGATION
   ===================================================== */

async function displayPage(page) {
  if (!currentUser || !pagecontent) return;

  document.querySelectorAll(&quot;[data-page]&quot;).forEach(function (button) {
    button.classList.toggle(
      &quot;active&quot;,
      button.dataset.page === page
    );
  });

  if (page === &quot;home&quot;) {
    await showHome();
  } else if (page === &quot;missions&quot;) {
    await showMissions();
  } else if (page === &quot;submissions&quot;) {
    await showSubmissions();
  } else if (page === &quot;rewards&quot;) {
    await showRewards();
  } else if (page === &quot;withdrawals&quot;) {
    await showWithdrawals();
  } else if (page === &quot;profile&quot;) {
    await showProfile();
  } else if (page === &quot;referrals&quot;) {
    await showReferrals();
  } else if (page === &quot;admin-withdrawals&quot; &amp;&amp; isAdmin()) {
    await showAdminWithdrawals();
  } else {
    showPageMessage(&quot;Cette page n&#x27;est pas disponible.&quot;);
  }
}

/* =====================================================
   ACCUEIL — TABLEAU DE BORD PREMIUM
   ===================================================== */

async function showHome() {
  showPageMessage(&quot;Chargement de ton tableau de bord...&quot;);

  const balance = await loadBalance();
  const email = currentUser.email || &quot;Membre PICOTEARN&quot;;

  pagecontent.innerHTML = `
    &lt;section style=&quot;width:100%;&quot;&gt;

      &lt;div style=&quot;
        padding:28px;
        margin-bottom:24px;
        border:1px solid rgba(69,170,255,.22);
        border-radius:20px;
        background:linear-gradient(120deg,#102b49,#0b192c);
        box-shadow:0 12px 35px rgba(0,0,0,.18);
      &quot;&gt;

        &lt;div style=&quot;
          color:#45c8ff;
          font-size:13px;
          font-weight:700;
          letter-spacing:1.5px;
          margin-bottom:12px;
        &quot;&gt;
          &lt;i data-lucide=&quot;sparkles&quot;
             style=&quot;width:16px;height:16px;vertical-align:middle;&quot;&gt;&lt;/i&gt;
          ESPACE MEMBRE
        &lt;/div&gt;

        &lt;h2 style=&quot;
          font-size:28px;
          margin:0 0 12px;
          color:#fff;
        &quot;&gt;
          Bienvenue sur PICOTEARN !
        &lt;/h2&gt;

        &lt;p style=&quot;color:#a9bed3;margin:0;font-size:15px;&quot;&gt;
          Bonjour
          &lt;strong style=&quot;color:#fff;&quot;&gt;${escapeHTML(email)}&lt;/strong&gt;,
          heureux de te retrouver.
        &lt;/p&gt;

      &lt;/div&gt;

      &lt;div style=&quot;
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(210px,1fr));
        gap:16px;
        margin-bottom:28px;
      &quot;&gt;

        &lt;div style=&quot;
          padding:24px;
          border-radius:18px;
          background:linear-gradient(135deg,#123b59,#10263e);
          border:1px solid rgba(69,213,255,.3);
        &quot;&gt;

          &lt;div style=&quot;
            display:flex;
            align-items:center;
            gap:10px;
            color:#a9c6dc;
            font-size:14px;
            margin-bottom:18px;
          &quot;&gt;
            &lt;i data-lucide=&quot;wallet&quot; style=&quot;color:#45d5ff;&quot;&gt;&lt;/i&gt;
            Solde confirmé
          &lt;/div&gt;

          &lt;div style=&quot;
            font-size:25px;
            font-weight:800;
            color:#fff;
            overflow-wrap:anywhere;
          &quot;&gt;
            ${escapeHTML(formatUSDT(balance))}
          &lt;/div&gt;

          &lt;p style=&quot;
            font-size:12px;
            color:#8eabc2;
            margin:12px 0 0;
          &quot;&gt;
            Tes gains confirmés
          &lt;/p&gt;

        &lt;/div&gt;

        &lt;div style=&quot;
          padding:24px;
          border-radius:18px;
          background:#102238;
          border:1px solid rgba(69,170,255,.18);
        &quot;&gt;

          &lt;div style=&quot;
            display:flex;
            align-items:center;
            gap:10px;
            color:#a9c6dc;
            font-size:14px;
            margin-bottom:18px;
          &quot;&gt;
            &lt;i data-lucide=&quot;arrow-down-to-line&quot; style=&quot;color:#45d5ff;&quot;&gt;&lt;/i&gt;
            Retrait minimum
          &lt;/div&gt;

          &lt;div style=&quot;
            font-size:25px;
            font-weight:800;
            color:#fff;
          &quot;&gt;
            10 USDT
          &lt;/div&gt;

          &lt;p style=&quot;
            font-size:12px;
            color:#8eabc2;
            margin:12px 0 0;
          &quot;&gt;
            Seuil minimum de retrait
          &lt;/p&gt;

        &lt;/div&gt;

        &lt;div style=&quot;
          padding:24px;
          border-radius:18px;
          background:#102238;
          border:1px solid rgba(69,170,255,.18);
        &quot;&gt;

          &lt;div style=&quot;
            display:flex;
            align-items:center;
            gap:10px;
            color:#a9c6dc;
            font-size:14px;
            margin-bottom:18px;
          &quot;&gt;
            &lt;i data-lucide=&quot;shield-check&quot; style=&quot;color:#36d69a;&quot;&gt;&lt;/i&gt;
            État du compte
          &lt;/div&gt;

          &lt;div style=&quot;
            font-size:25px;
            font-weight:800;
            color:#36d69a;
          &quot;&gt;
            Connecté
          &lt;/div&gt;

          &lt;p style=&quot;
            font-size:12px;
            color:#8eabc2;
            margin:12px 0 0;
          &quot;&gt;
            Session active
          &lt;/p&gt;

        &lt;/div&gt;

      &lt;/div&gt;

      &lt;div style=&quot;margin-bottom:18px;&quot;&gt;

        &lt;h3 style=&quot;
          font-size:21px;
          color:#fff;
          margin-bottom:8px;
        &quot;&gt;
          Que souhaites-tu faire ?
        &lt;/h3&gt;

        &lt;p style=&quot;color:#9aafc4;font-size:14px;&quot;&gt;
          Continue ton expérience et découvre les opportunités PICOTEARN.
        &lt;/p&gt;

      &lt;/div&gt;

      &lt;div style=&quot;
        display:flex;
        gap:14px;
        flex-wrap:wrap;
      &quot;&gt;

        &lt;button type=&quot;button&quot; id=&quot;homeMissions&quot;
          style=&quot;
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
          &quot;&gt;
          &lt;i data-lucide=&quot;rocket&quot;&gt;&lt;/i&gt;
          Découvrir les missions
        &lt;/button&gt;

        &lt;button type=&quot;button&quot; id=&quot;homeWithdraw&quot;
          style=&quot;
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
          &quot;&gt;
          &lt;i data-lucide=&quot;wallet-cards&quot;&gt;&lt;/i&gt;
          Demander un retrait
        &lt;/button&gt;

      &lt;/div&gt;

    &lt;/section&gt;
  `;

  if (window.lucide) {
    window.lucide.createIcons();
  }

  document.getElementById(&quot;homeMissions&quot;)
    ?.addEventListener(&quot;click&quot;, function () {
      displayPage(&quot;missions&quot;);
    });

  document.getElementById(&quot;homeWithdraw&quot;)
    ?.addEventListener(&quot;click&quot;, function () {
      displayPage(&quot;withdrawals&quot;);
    });
}

/* =====================================================
   MISSIONS
   ===================================================== */

async function showMissions() {
  showPageMessage(&quot;Chargement des missions...&quot;);

  try {
    const { data, error } = await client
      .from(&quot;missions&quot;)
      .select(&quot;id, title, description, category, reward_usdt, estimated_minutes, is_active&quot;)
      .eq(&quot;is_active&quot;, true)
      .order(&quot;created_at&quot;, { ascending: false });

    if (error) throw error;

    let html = `
      &lt;h2&gt;Missions disponibles&lt;/h2&gt;
      &lt;p&gt;Découvre les missions proposées sur PICOTEARN.&lt;/p&gt;
    `;

    if (!data || data.length === 0) {
      html += `
        &lt;p&gt;Aucune mission n&#x27;est disponible pour le moment.&lt;/p&gt;
      `;
    } else {
      data.forEach(function (mission) {
        html += `
          &lt;div class=&quot;quick-item&quot; style=&quot;margin-top:12px&quot;&gt;
            &lt;strong&gt;${escapeHTML(mission.title)}&lt;/strong&gt;

            &lt;p&gt;${escapeHTML(mission.description || &quot;&quot;)}&lt;/p&gt;

            &lt;span&gt;
              Catégorie : ${escapeHTML(mission.category || &quot;Générale&quot;)}
            &lt;/span&gt;

            &lt;p&gt;
              Récompense :
              &lt;strong&gt;${escapeHTML(formatUSDT(mission.reward_usdt))}&lt;/strong&gt;
            &lt;/p&gt;

            &lt;p&gt;
              Durée estimée :
              ${escapeHTML(mission.estimated_minutes || 0)} minutes
            &lt;/p&gt;
          &lt;/div&gt;
        `;
      });
    }

    html += `
      &lt;div class=&quot;notice&quot;&gt;
        Les missions partenaires sont soumises aux règles de validation
        de chaque plateforme.
      &lt;/div&gt;

      &lt;button type=&quot;button&quot; id=&quot;openPartnerOffers&quot; style=&quot;margin-top:18px&quot;&gt;
        Ouvrir les missions partenaires
      &lt;/button&gt;
    `;

    pagecontent.innerHTML = html;

    document.getElementById(&quot;openPartnerOffers&quot;)
      ?.addEventListener(&quot;click&quot;, openOfferwall);

  } catch (error) {
    console.error(&quot;Erreur missions :&quot;, error);
    showPageMessage(&quot;Impossible de charger les missions. Vérifie la configuration Supabase.&quot;);
  }
}

/* =====================================================
   OUVERTURE OFFRES PARTENAIRES
   ===================================================== */

async function openOfferwall() {
  if (!currentUser || openingOfferwall) return;

  openingOfferwall = true;

  const button = document.getElementById(&quot;openPartnerOffers&quot;);

  if (button) {
    button.disabled = true;
    button.textContent = &quot;Ouverture...&quot;;
  }

  try {
    const { data, error } = await client.functions.invoke(
      &quot;offerwall-user-signature&quot;,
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
      throw new Error(&quot;Le lien de la plateforme partenaire est absent de la réponse.&quot;);
    }

    const safeUrl = new URL(offerUrl);

    if (safeUrl.protocol !== &quot;https:&quot;) {
      throw new Error(&quot;Le lien partenaire n&#x27;est pas sécurisé.&quot;);
    }

    window.open(safeUrl.href, &quot;_blank&quot;, &quot;noopener,noreferrer&quot;);

  } catch (error) {
    console.error(&quot;Erreur plateforme partenaire :&quot;, error);
    alert(&quot;Impossible d&#x27;ouvrir les missions partenaires : &quot; + error.message);

  } finally {
    openingOfferwall = false;

    if (button) {
      button.disabled = false;
      button.textContent = &quot;Ouvrir les missions partenaires&quot;;
    }
  }
}

/* =====================================================
   MES PREUVES
   ===================================================== */

async function showSubmissions() {
  showPageMessage(&quot;Chargement de tes preuves...&quot;);

  try {
    const { data, error } = await client
      .from(&quot;submissions&quot;)
      .select(&quot;id, mission_id, proof_text, status, admin_note, created_at&quot;)
      .eq(&quot;user_id&quot;, currentUser.id)
      .order(&quot;created_at&quot;, { ascending: false });

    if (error) throw error;

    let html = `
      &lt;h2&gt;Mes preuves&lt;/h2&gt;
      &lt;p&gt;Consulte le statut de tes participations.&lt;/p&gt;
    `;

    if (!data || data.length === 0) {
      html += &quot;&lt;p&gt;Tu n&#x27;as pas encore envoyé de preuve.&lt;/p&gt;&quot;;
    } else {
      html += `
        &lt;div style=&quot;overflow-x:auto&quot;&gt;
          &lt;table&gt;
            &lt;thead&gt;
              &lt;tr&gt;
                &lt;th&gt;Date&lt;/th&gt;
                &lt;th&gt;Preuve&lt;/th&gt;
                &lt;th&gt;Statut&lt;/th&gt;
                &lt;th&gt;Note&lt;/th&gt;
              &lt;/tr&gt;
            &lt;/thead&gt;
            &lt;tbody&gt;
      `;

      data.forEach(function (item) {
        html += `
          &lt;tr&gt;
            &lt;td&gt;${escapeHTML(new Date(item.created_at).toLocaleDateString(&quot;fr-FR&quot;))}&lt;/td&gt;
            &lt;td&gt;${escapeHTML(item.proof_text || &quot;&quot;)}&lt;/td&gt;
            &lt;td&gt;${escapeHTML(item.status || &quot;En attente&quot;)}&lt;/td&gt;
            &lt;td&gt;${escapeHTML(item.admin_note || &quot;&quot;)}&lt;/td&gt;
          &lt;/tr&gt;
        `;
      });

      html += &quot;&lt;/tbody&gt;&lt;/table&gt;&lt;/div&gt;&quot;;
    }

    pagecontent.innerHTML = html;

  } catch (error) {
    console.error(&quot;Erreur preuves :&quot;, error);
    showPageMessage(&quot;Impossible de charger tes preuves.&quot;);
  }
}

/* =====================================================
   RÉCOMPENSES
   ===================================================== */

async function showRewards() {
  showPageMessage(&quot;Chargement de tes récompenses...&quot;);

  try {
    const { data, error } = await client
      .from(&quot;ledger&quot;)
      .select(&quot;amount_usdt&quot;)
      .eq(&quot;user_id&quot;, currentUser.id);

    if (error) throw error;

    const total = (data || []).reduce(function (sum, item) {
      return sum + Number(item.amount_usdt || 0);
    }, 0);

    pagecontent.innerHTML = `
      &lt;h2&gt;Mes récompenses&lt;/h2&gt;

      &lt;div class=&quot;quick-item&quot;&gt;
        &lt;strong&gt;Total des gains confirmés&lt;/strong&gt;
        &lt;span&gt;${escapeHTML(formatUSDT(total))}&lt;/span&gt;
      &lt;/div&gt;

      &lt;p style=&quot;margin-top:18px&quot;&gt;
        Les récompenses sont ajoutées après validation des missions.
      &lt;/p&gt;
    `;

  } catch (error) {
    console.error(&quot;Erreur récompenses :&quot;, error);
    showPageMessage(&quot;Impossible de charger tes récompenses.&quot;);
  }
}

/* =====================================================
   RETRAITS
   ===================================================== */

async function loadWithdrawals() {
  const { data, error } = await client
    .from(&quot;withdrawal_requests&quot;)
    .select(&quot;*&quot;)
    .eq(&quot;user_id&quot;, currentUser.id)
    .order(&quot;created_at&quot;, { ascending: false });

  if (error) throw error;

  return data || [];
}

async function showWithdrawals() {
  showPageMessage(&quot;Chargement de tes retraits...&quot;);

  try {
    const balance = await loadBalance();
    const withdrawals = await loadWithdrawals();

    let html = `
      &lt;h2&gt;Mes retraits&lt;/h2&gt;

      &lt;div class=&quot;quick-item&quot;&gt;
        &lt;strong&gt;Solde confirmé&lt;/strong&gt;
        &lt;span&gt;${escapeHTML(formatUSDT(balance))}&lt;/span&gt;
      &lt;/div&gt;

      &lt;h3 style=&quot;margin-top:24px&quot;&gt;Nouvelle demande&lt;/h3&gt;

      &lt;p&gt;Montant minimum : 10 USDT&lt;/p&gt;

      &lt;form id=&quot;withdrawForm&quot;&gt;
        &lt;p&gt;
          &lt;label for=&quot;withdrawAmount&quot;&gt;Montant en USDT&lt;/label&gt;&lt;br&gt;
          &lt;input id=&quot;withdrawAmount&quot; type=&quot;number&quot;
            min=&quot;10&quot; step=&quot;0.000001&quot; required&gt;
        &lt;/p&gt;

        &lt;p&gt;
          &lt;label for=&quot;walletAddress&quot;&gt;Adresse Binance&lt;/label&gt;&lt;br&gt;
          &lt;input id=&quot;walletAddress&quot; type=&quot;text&quot;
            placeholder=&quot;Ton adresse de réception&quot; required&gt;
        &lt;/p&gt;

        &lt;p&gt;
          &lt;label for=&quot;withdrawNetwork&quot;&gt;Réseau&lt;/label&gt;&lt;br&gt;
          &lt;select id=&quot;withdrawNetwork&quot; required&gt;
            &lt;option value=&quot;&quot;&gt;Choisir un réseau&lt;/option&gt;
            &lt;option value=&quot;TRC20&quot;&gt;TRC20&lt;/option&gt;
            &lt;option value=&quot;BEP20&quot;&gt;BEP20&lt;/option&gt;
            &lt;option value=&quot;ERC20&quot;&gt;ERC20&lt;/option&gt;
          &lt;/select&gt;
        &lt;/p&gt;

        &lt;button type=&quot;submit&quot;&gt;Envoyer ma demande&lt;/button&gt;
        &lt;p id=&quot;withdrawMessage&quot;&gt;&lt;/p&gt;
      &lt;/form&gt;

      &lt;h3 style=&quot;margin-top:30px&quot;&gt;Historique des retraits&lt;/h3&gt;
    `;

    if (withdrawals.length === 0) {
      html += &quot;&lt;p&gt;Aucune demande de retrait pour le moment.&lt;/p&gt;&quot;;
    } else {
      html += `
        &lt;div style=&quot;overflow-x:auto&quot;&gt;
          &lt;table&gt;
            &lt;thead&gt;
              &lt;tr&gt;
                &lt;th&gt;Date&lt;/th&gt;
                &lt;th&gt;Montant&lt;/th&gt;
                &lt;th&gt;Statut&lt;/th&gt;
              &lt;/tr&gt;
            &lt;/thead&gt;
            &lt;tbody&gt;
      `;

      withdrawals.forEach(function (item) {
        html += `
          &lt;tr&gt;
            &lt;td&gt;${escapeHTML(new Date(item.created_at).toLocaleDateString(&quot;fr-FR&quot;))}&lt;/td&gt;
            &lt;td&gt;${escapeHTML(formatUSDT(item.amount_usdt))}&lt;/td&gt;
            &lt;td&gt;${escapeHTML(item.status || &quot;En attente&quot;)}&lt;/td&gt;
          &lt;/tr&gt;
        `;
      });

      html += &quot;&lt;/tbody&gt;&lt;/table&gt;&lt;/div&gt;&quot;;
    }

    pagecontent.innerHTML = html;

    document.getElementById(&quot;withdrawForm&quot;)
      ?.addEventListener(&quot;submit&quot;, submitWithdrawal);

  } catch (error) {
    console.error(&quot;Erreur retraits :&quot;, error);
    showPageMessage(&quot;Impossible de charger tes retraits.&quot;);
  }
}

async function submitWithdrawal(event) {
  event.preventDefault();

  const amount = Number(
    document.getElementById(&quot;withdrawAmount&quot;).value
  );

  const wallet = document.getElementById(&quot;walletAddress&quot;).value.trim();
  const network = document.getElementById(&quot;withdrawNetwork&quot;).value;
  const message = document.getElementById(&quot;withdrawMessage&quot;);

  if (!Number.isFinite(amount) || amount &lt; 10) {
    message.textContent = &quot;Le montant minimum est de 10 USDT.&quot;;
    return;
  }

  if (!wallet || !network) {
    message.textContent = &quot;Remplis tous les champs.&quot;;
    return;
  }

  const button = event.target.querySelector(&quot;button[type=&#x27;submit&#x27;]&quot;);
  button.disabled = true;
  button.textContent = &quot;Envoi...&quot;;

  try {
    const { error } = await client.rpc(&quot;request_withdrawal&quot;, {
      p_amount: amount,
      p_wallet_address: wallet,
      p_network: network
    });

    if (error) throw error;

    message.textContent = &quot;Ta demande a été envoyée.&quot;;
    await showWithdrawals();

  } catch (error) {
    console.error(&quot;Erreur demande retrait :&quot;, error);
    message.textContent = error.message || &quot;Impossible d&#x27;envoyer la demande.&quot;;

    button.disabled = false;
    button.textContent = &quot;Envoyer ma demande&quot;;
  }
}

/* =====================================================
   PARRAINAGE — LIEN PERSONNEL ET SUIVI
   ===================================================== */

async function showReferrals() {
  showPageMessage(&quot;Chargement de ton espace de parrainage...&quot;);

  try {
    const { data: profile, error: profileError } = await client
      .from(&quot;profiles&quot;)
      .select(&quot;referral_code&quot;)
      .eq(&quot;id&quot;, currentUser.id)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile || !profile.referral_code) {
      throw new Error(&quot;Ton code de parrainage n&#x27;est pas encore disponible. Vérifie que la colonne referral_code existe dans profiles.&quot;);
    }

    const referralUrl = new URL(window.location.href);
    referralUrl.search = &quot;&quot;;
    referralUrl.hash = &quot;&quot;;
    referralUrl.searchParams.set(&quot;ref&quot;, profile.referral_code);

    const { data: referrals, error: referralsError } = await client
      .from(&quot;referrals&quot;)
      .select(&quot;id, reward_usdt, reward_paid, created_at&quot;)
      .eq(&quot;referrer_id&quot;, currentUser.id)
      .order(&quot;created_at&quot;, { ascending: false });

    if (referralsError) throw referralsError;

    const rows = referrals || [];
    const paid = rows.filter(item =&gt; item.reward_paid === true);
    const pending = rows.filter(item =&gt; item.reward_paid !== true);
    const totalPaid = paid.reduce((sum, item) =&gt; sum + Number(item.reward_usdt || 0), 0);

    let table = &quot;&quot;;
    if (rows.length) {
      table = `
        &lt;div style=&quot;overflow-x:auto;margin-top:20px&quot;&gt;
          &lt;table&gt;
            &lt;thead&gt;&lt;tr&gt;&lt;th&gt;Date&lt;/th&gt;&lt;th&gt;Récompense&lt;/th&gt;&lt;th&gt;Statut&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
            &lt;tbody&gt;
              ${rows.map(item =&gt; `
                &lt;tr&gt;
                  &lt;td&gt;${escapeHTML(new Date(item.created_at).toLocaleDateString(&quot;fr-FR&quot;))}&lt;/td&gt;
                  &lt;td&gt;${escapeHTML(formatUSDT(item.reward_usdt))}&lt;/td&gt;
                  &lt;td&gt;${item.reward_paid === true ? &quot;Payée&quot; : &quot;En attente de validation&quot;}&lt;/td&gt;
                &lt;/tr&gt;
              `).join(&quot;&quot;)}
            &lt;/tbody&gt;
          &lt;/table&gt;
        &lt;/div&gt;`;
    } else {
      table = &quot;&lt;p&gt;Tu n&#x27;as pas encore de filleul enregistré.&lt;/p&gt;&quot;;
    }

    pagecontent.innerHTML = `
      &lt;h2&gt;Parrainer un ami&lt;/h2&gt;
      &lt;p&gt;Partage ton lien personnel. Ton ami doit s&#x27;inscrire avec ce lien et réaliser une mission partenaire validée.&lt;/p&gt;
      &lt;div class=&quot;quick-item&quot; style=&quot;margin-top:18px&quot;&gt;
        &lt;strong&gt;Ta récompense potentielle&lt;/strong&gt;
        &lt;span&gt;0,20 USDT par filleul admissible&lt;/span&gt;
        &lt;p style=&quot;font-size:12px;margin-bottom:0&quot;&gt;La récompense n&#x27;est due qu&#x27;après validation de l&#x27;activité et confirmation du revenu partenaire. Les clics et les inscriptions seuls ne sont pas rémunérés.&lt;/p&gt;
      &lt;/div&gt;
      &lt;label for=&quot;myReferralLink&quot; style=&quot;display:block;margin:20px 0 8px&quot;&gt;Ton lien de parrainage&lt;/label&gt;
      &lt;div style=&quot;display:flex;gap:10px;flex-wrap:wrap&quot;&gt;
        &lt;input id=&quot;myReferralLink&quot; type=&quot;text&quot; readonly value=&quot;${escapeHTML(referralUrl.href)}&quot; style=&quot;flex:1;min-width:220px&quot;&gt;
        &lt;button type=&quot;button&quot; id=&quot;copyReferralLink&quot; class=&quot;btn primary&quot;&gt;Copier le lien&lt;/button&gt;
      &lt;/div&gt;
      &lt;p id=&quot;referralMessage&quot; class=&quot;muted&quot; aria-live=&quot;polite&quot;&gt;&lt;/p&gt;
      &lt;div class=&quot;stats-grid&quot; style=&quot;margin-top:22px&quot;&gt;
        &lt;article class=&quot;article&quot;&gt;&lt;p class=&quot;muted&quot;&gt;Filleuls enregistrés&lt;/p&gt;&lt;h2&gt;${rows.length}&lt;/h2&gt;&lt;/article&gt;
        &lt;article class=&quot;article&quot;&gt;&lt;p class=&quot;muted&quot;&gt;Récompenses en attente&lt;/p&gt;&lt;h2&gt;${pending.length}&lt;/h2&gt;&lt;/article&gt;
        &lt;article class=&quot;article&quot;&gt;&lt;p class=&quot;muted&quot;&gt;Récompenses payées&lt;/p&gt;&lt;h2&gt;${escapeHTML(formatUSDT(totalPaid))}&lt;/h2&gt;&lt;/article&gt;
      &lt;/div&gt;
      &lt;h3&gt;Historique du parrainage&lt;/h3&gt;
      ${table}
    `;

    document.getElementById(&quot;copyReferralLink&quot;)?.addEventListener(&quot;click&quot;, async function () {
      const field = document.getElementById(&quot;myReferralLink&quot;);
      const status = document.getElementById(&quot;referralMessage&quot;);
      try {
        await navigator.clipboard.writeText(field.value);
        status.textContent = &quot;Lien copié. Tu peux le partager à tes amis.&quot;;
      } catch (_) {
        field.focus();
        field.select();
        status.textContent = &quot;Sélectionne le lien puis copie-le avec Ctrl+C.&quot;;
      }
    });

    if (window.lucide) window.lucide.createIcons();
  } catch (error) {
    console.error(&quot;Erreur parrainage :&quot;, error);
    showPageMessage(&quot;Impossible de charger le parrainage : &quot; + (error.message || &quot;erreur inconnue&quot;));
  }
}

/* =====================================================
   PROFIL
   ===================================================== */

async function showProfile() {
  showPageMessage(&quot;Chargement de ton profil...&quot;);

  try {
    const profile = await loadProfile();

    pagecontent.innerHTML = `
      &lt;h2&gt;Mon profil&lt;/h2&gt;

      &lt;div class=&quot;quick-item&quot;&gt;
        &lt;strong&gt;Adresse e-mail&lt;/strong&gt;
        &lt;span&gt;${escapeHTML(currentUser.email)}&lt;/span&gt;
      &lt;/div&gt;

      &lt;div class=&quot;quick-item&quot; style=&quot;margin-top:12px&quot;&gt;
        &lt;strong&gt;Nom complet&lt;/strong&gt;
        &lt;span&gt;${escapeHTML(profile?.full_name || &quot;Non renseigné&quot;)}&lt;/span&gt;
      &lt;/div&gt;

      &lt;div class=&quot;quick-item&quot; style=&quot;margin-top:12px&quot;&gt;
        &lt;strong&gt;Points&lt;/strong&gt;
        &lt;span&gt;${escapeHTML(profile?.points_balance ?? 0)}&lt;/span&gt;
      &lt;/div&gt;

      &lt;p style=&quot;margin-top:20px&quot;&gt;
        Ton compte PICOTEARN est personnel.
        Ne partage jamais ton mot de passe.
      &lt;/p&gt;
    `;

  } catch (error) {
    console.error(&quot;Erreur profil :&quot;, error);
    showPageMessage(&quot;Impossible de charger ton profil.&quot;);
  }
}

/* =====================================================
   ADMINISTRATEUR — RETRAITS
   ===================================================== */

async function showAdminWithdrawals() {
  if (!isAdmin()) {
    showPageMessage(&quot;Accès réservé à l&#x27;administrateur.&quot;);
    return;
  }

  showPageMessage(&quot;Chargement des demandes...&quot;);

  try {
    const { data, error } = await client
      .from(&quot;withdrawal_requests&quot;)
      .select(&quot;*&quot;)
      .order(&quot;created_at&quot;, { ascending: false });

    if (error) throw error;

    let html = `
      &lt;h2&gt;Administration des retraits&lt;/h2&gt;
    `;

    if (!data || data.length === 0) {
      html += &quot;&lt;p&gt;Aucune demande.&lt;/p&gt;&quot;;
    } else {
      data.forEach(function (item) {
        html += `
          &lt;div class=&quot;quick-item&quot; style=&quot;margin-top:12px&quot;&gt;
            &lt;strong&gt;${escapeHTML(item.amount_usdt)} USDT&lt;/strong&gt;
            &lt;p&gt;Utilisateur : ${escapeHTML(item.user_id)}&lt;/p&gt;
            &lt;p&gt;Adresse : ${escapeHTML(item.wallet_address || &quot;&quot;)}&lt;/p&gt;
            &lt;p&gt;Réseau : ${escapeHTML(item.network || &quot;&quot;)}&lt;/p&gt;
            &lt;p&gt;Statut : ${escapeHTML(item.status || &quot;&quot;)}&lt;/p&gt;

            &lt;select id=&quot;status-${escapeHTML(item.id)}&quot;&gt;
              &lt;option value=&quot;pending&quot;&gt;En attente&lt;/option&gt;
              &lt;option value=&quot;approved&quot;&gt;Approuvé&lt;/option&gt;
              &lt;option value=&quot;rejected&quot;&gt;Refusé&lt;/option&gt;
            &lt;/select&gt;

            &lt;button type=&quot;button&quot;
              data-save-withdrawal=&quot;${escapeHTML(item.id)}&quot;&gt;
              Enregistrer
            &lt;/button&gt;
          &lt;/div&gt;
        `;
      });
    }

    pagecontent.innerHTML = html;

    document.querySelectorAll(&quot;[data-save-withdrawal]&quot;)
      .forEach(function (button) {
        button.addEventListener(&quot;click&quot;, function () {
          saveAdminWithdrawal(button.dataset.saveWithdrawal);
        });
      });

  } catch (error) {
    console.error(&quot;Erreur administration :&quot;, error);
    showPageMessage(&quot;Impossible de charger les demandes.&quot;);
  }
}

async function saveAdminWithdrawal(id) {
  if (!isAdmin()) return;

  const select = document.getElementById(&quot;status-&quot; + id);

  if (!select) return;

  const { error } = await client
    .from(&quot;withdrawal_requests&quot;)
    .update({ status: select.value })
    .eq(&quot;id&quot;, id);

  if (error) {
    alert(&quot;Erreur : &quot; + error.message);
    return;
  }

  alert(&quot;Statut mis à jour.&quot;);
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
    showMessage(&quot;Entre ton adresse e-mail et ton mot de passe.&quot;, true);
    return;
  }

  busy = true;

  const loginButton = document.getElementById(&quot;login&quot;);
  const signupButton = document.getElementById(&quot;signup&quot;);

  if (loginButton) loginButton.disabled = true;
  if (signupButton) signupButton.disabled = true;

  showMessage(
    mode === &quot;login&quot;
      ? &quot;Connexion en cours...&quot;
      : &quot;Création du compte en cours...&quot;
  );

  try {
    let result;

    if (mode === &quot;login&quot;) {
      result = await client.auth.signInWithPassword({
        email: email,
        password: password
      });
    } else {
      const params = new URLSearchParams(window.location.search);
      const referralCode = (params.get(&quot;ref&quot;) || &quot;&quot;).trim().toLowerCase();
      const signUpOptions = referralCode
        ? { data: { referral_code: referralCode } }
        : {};

      result = await client.auth.signUp({
        email: email,
        password: password,
        options: signUpOptions
      });
    }

    if (result.error) throw result.error;

    if (mode === &quot;signup&quot; &amp;&amp; !result.data.session) {
      showMessage(
        &quot;Compte créé. Vérifie ta boîte e-mail pour confirmer ton inscription.&quot;
      );
    } else if (result.data.user) {
      showMessage(&quot;Connexion réussie.&quot;);
      await showDashboard(result.data.user);
    }

  } catch (error) {
    console.error(&quot;Erreur authentification :&quot;, error);
    showMessage(error.message || &quot;Une erreur est survenue.&quot;, true);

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
    console.error(&quot;Erreur déconnexion :&quot;, error);
    alert(&quot;Impossible de se déconnecter : &quot; + error.message);
    return;
  }

  showLogin();
}

/* =====================================================
   ÉVÉNEMENTS
   ===================================================== */

document.getElementById(&quot;login&quot;)
  ?.addEventListener(&quot;click&quot;, function () {
    auth(&quot;login&quot;);
  });

document.getElementById(&quot;signup&quot;)
  ?.addEventListener(&quot;click&quot;, function () {
    auth(&quot;signup&quot;);
  });

document.getElementById(&quot;logout&quot;)
  ?.addEventListener(&quot;click&quot;, logout);

document.querySelectorAll(&quot;[data-page]&quot;)
  .forEach(function (button) {
    button.addEventListener(&quot;click&quot;, function () {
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

    if (data.session &amp;&amp; data.session.user) {
      await showDashboard(data.session.user);
    } else {
      showLogin();
    }

  } catch (error) {
    console.error(&quot;Erreur session :&quot;, error);
    showLogin();
    showMessage(&quot;Impossible de vérifier la session : &quot; + error.message, true);
  }
}

if (client) {
  client.auth.onAuthStateChange(function (event, session) {
    if (event === &quot;SIGNED_OUT&quot;) {
      showLogin();
    } else if (event === &quot;SIGNED_IN&quot; &amp;&amp; session?.user) {
      showDashboard(session.user);
    }
  });

  initializeApp();
}
</textarea>
<script>
document.getElementById('copy').addEventListener('click', async function(){
 const area=document.getElementById('code');
 try {
   await navigator.clipboard.writeText(area.value);
   document.getElementById('status').textContent=' Code copié !';
 } catch(e) {
   area.focus(); area.select();
   const ok=document.execCommand('copy');
   document.getElementById('status').textContent=ok?' Code copié !':' Sélectionne le code puis fais Ctrl+C.';
 }
});
</script>
</main></body></html>
