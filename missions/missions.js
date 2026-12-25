
const SUPABASE_URL = "https://rmhzkdnoxqnmfqridjhv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_taxagg_7BOYazYoKezutUw_QexhPd3F";

const msg = document.getElementById("authmsg");
const authview = document.getElementById("authview");
const dashboard = document.getElementById("dashboard");
const memberemail = document.getElementById("memberemail");
const pagecontent = document.getElementById("pagecontent");

let client = null;
let openingOfferwall = false;

function showLogin() {
  if (authview) authview.style.display = "block";
  if (dashboard) dashboard.style.display = "none";
}

function showDashboard(email) {
  if (authview) authview.style.display = "none";
  if (dashboard) dashboard.style.display = "block";
  if (memberemail) memberemail.textContent = email || "";

  displayPage("missions");
}

function displayPage(page) {
  if (!pagecontent) return;

  pagecontent.innerHTML = `
    <h2>Bienvenue sur PICOTEARN Missions</h2>
    <p>Votre espace membre est connecté.</p>
    <p>Accédez aux missions proposées par nos partenaires.</p>
    <button id="openOfferwall" type="button">
      Gagner des récompenses
    </button>
    <p id="offerwallMessage"></p>
  `;

  const button = document.getElementById("openOfferwall");

  if (button) {
    button.addEventListener("click", openOfferwall);
  }
}

async function openOfferwall() {
  if (!client || openingOfferwall) return;

  const message = document.getElementById("offerwallMessage");
  const button = document.getElementById("openOfferwall");

  // Ouvrir l'onglet immédiatement pour éviter le blocage des pop-ups.
  const newTab = window.open("about:blank", "_blank");

  if (!newTab) {
    if (message) {
      message.textContent =
        "Autorisez les fenêtres pop-up pour PICOTEARN.";
    }
    return;
  }

  openingOfferwall = true;

  if (button) button.disabled = true;
  if (message) message.textContent = "Chargement de vos missions...";

  try {
    // Vérifier que l'utilisateur possède une session active.
    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();

    if (sessionError || !sessionData.session) {
      throw new Error("Veuillez vous reconnecter à PICOTEARN.");
    }

    // Demander une URL signée pour l'utilisateur connecté.
    const { data, error } = await client.functions.invoke(
      "offerwall-user-signature",
      { body: {} }
    );

    if (error) {
      throw new Error("Erreur de connexion à Offerwall.me : " + error.message);
    }

    if (!data || !data.url) {
      throw new Error("Impossible de charger les missions.");
    }

    newTab.location.href = data.url;

    if (message) message.textContent = "Missions chargées.";

  } catch (error) {
    newTab.close();

    if (message) {
      message.textContent = error.message || "Une erreur est survenue.";
    }

  } finally {
    openingOfferwall = false;
    if (button) button.disabled = false;
  }
}

async function auth(mode) {
  if (!client) {
    if (msg) {
      msg.textContent =
        "Erreur : Supabase ne se charge pas. Vérifiez votre connexion Internet.";
    }
    return;
  }

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  if (!emailInput || !passwordInput) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || password.length < 8) {
    if (msg) {
      msg.textContent =
        "Entrez un e-mail valide et un mot de passe d'au moins 8 caractères.";
    }
    return;
  }

  if (msg) msg.textContent = "Connexion en cours...";

  try {
    const result = mode === "signup"
      ? await client.auth.signUp({ email, password })
      : await client.auth.signInWithPassword({ email, password });

    if (result.error) {
      if (msg) msg.textContent = result.error.message;
      return;
    }

    if (mode === "signup" && !result.data.session) {
      if (msg) {
        msg.textContent =
          "Inscription réussie. Vérifiez votre e-mail pour confirmer votre compte.";
      }
      return;
    }

    if (result.data.session) {
      showDashboard(result.data.session.user.email);
    }

  } catch (error) {
    if (msg) msg.textContent = "Erreur : " + error.message;
  }
}

// Initialisation de Supabase.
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
  if (msg) {
    msg.textContent = "Erreur de configuration : " + error.message;
  }
}

// Boutons d'inscription et de connexion.
const signupButton = document.getElementById("signup");
const loginButton = document.getElementById("login");

if (signupButton) {
  signupButton.addEventListener("click", () => auth("signup"));
}

if (loginButton) {
  loginButton.addEventListener("click", () => auth("login"));
}

// Restaurer la session et suivre les changements de connexion.
if (client) {
  client.auth.getSession().then(({ data, error }) => {
    if (!error && data.session) {
      showDashboard(data.session.user.email);
    } else {
      showLogin();
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    if (session) {
      showDashboard(session.user.email);
    } else {
      showLogin();
    }
  });
}
