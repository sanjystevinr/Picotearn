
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

    <button id="logoutButton" type="button">
      Déconnexion
    </button>

    <p id="offerwallMessage"></p>
  `;

  document.getElementById("openOfferwall")
    .addEventListener("click", openOfferwall);

  document.getElementById("logoutButton")
    .addEventListener("click", logout);
}

async function logout() {
  if (!client) return;

  if (msg) msg.textContent = "Déconnexion en cours...";

  const { error } = await client.auth.signOut();

  if (error) {
    if (msg) msg.textContent = error.message;
    return;
  }

  showLogin();
  if (msg) msg.textContent = "Vous êtes déconnecté.";
}

async function openOfferwall() {
  if (!client || openingOfferwall) return;

  const message = document.getElementById("offerwallMessage");
  const button = document.getElementById("openOfferwall");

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
  if (message) message.textContent = "Chargement des missions...";

  try {
    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();

    if (sessionError || !sessionData.session) {
      throw new Error("Votre session a expiré. Reconnectez-vous.");
    }

    const { data, error } = await client.functions.invoke(
      "offerwall-user-signature",
      {
        body: {}
      }
    );

    if (error) {
      throw new Error(
        "Erreur Offerwall : " + error.message
      );
    }

    if (!data || !data.url) {
      throw new Error("L'adresse Offerwall n'a pas été reçue.");
    }

    newTab.location.href = data.url;

    if (message) message.textContent = "Missions chargées.";

  } catch (error) {
    newTab.close();

    if (message) {
      message.textContent =
        error.message || "Une erreur est survenue.";
    }

  } finally {
    openingOfferwall = false;
    if (button) button.disabled = false;
  }
}

async function auth(mode) {
  if (!client) {
    if (msg) {
      msg.textContent = "Supabase ne se charge pas.";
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
  if (msg) {
    msg.textContent = "Erreur de configuration : " + error.message;
  }
}

const signupButton = document.getElementById("signup");
const loginButton = document.getElementById("login");

if (signupButton) {
  signupButton.addEventListener("click", () => auth("signup"));
}

if (loginButton) {
  loginButton.addEventListener("click", () => auth("login"));
}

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
