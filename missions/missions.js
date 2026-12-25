```html
<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>PICOTEARN — Espace membre</title>

<link rel="stylesheet" href="../assets/style.css">
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

<style>
:root {
  --bg:#07111f;
  --panel:#101e30;
  --panel2:#14263b;
  --line:rgba(150,190,220,.13);
  --text:#f3f8ff;
  --muted:#91a7bf;
  --blue:#168cff;
  --cyan:#45d5ff;
}

*{box-sizing:border-box}
body{
  margin:0;
  background:var(--bg);
  color:var(--text);
  font-family:Inter,Arial,sans-serif;
}
a{color:inherit;text-decoration:none}
button{font:inherit;cursor:pointer}

.auth-screen{
  min-height:100vh;
  display:grid;
  place-items:center;
  padding:22px;
  background:
    radial-gradient(circle at 20% 10%,rgba(22,140,255,.18),transparent 35%),
    var(--bg);
}
.auth-card{
  width:100%;
  max-width:430px;
  padding:34px;
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:22px;
  box-shadow:0 25px 80px #0006;
}
.brand{
  display:flex;
  align-items:center;
  gap:12px;
  font-size:22px;
  font-weight:900;
  letter-spacing:.5px;
}
.brand-icon{
  width:43px;height:43px;
  display:grid;place-items:center;
  border-radius:14px;
  color:white;
  font-weight:900;
  background:linear-gradient(135deg,var(--blue),var(--cyan));
  box-shadow:0 8px 25px #168cff55;
}
.auth-card h1{font-size:26px;margin:28px 0 8px}
.muted{color:var(--muted);font-size:14px;line-height:1.6}
.field{margin-top:19px}
.field label{display:block;margin-bottom:8px;font-size:13px;color:#c9d8e8}
.field input{
  width:100%;
  padding:14px;
  border-radius:12px;
  border:1px solid var(--line);
  background:#091626;
  color:white;
  outline:none;
}
.field input:focus{border-color:var(--blue)}
.auth-actions{display:grid;gap:11px;margin-top:22px}
.primary-btn,.secondary-btn{
  border:0;border-radius:12px;padding:14px;
  font-weight:800;
}
.primary-btn{
  color:white;
  background:linear-gradient(100deg,#1478ee,#27b9f5);
}
.secondary-btn{
  color:#dcecff;
  background:#1b3049;
  border:1px solid var(--line);
}
#authmsg{font-size:13px;color:var(--cyan);margin-top:15px}

.hidden{display:none!important}

.app-shell{min-height:100vh;display:flex}
.sidebar{
  width:255px;
  flex-shrink:0;
  min-height:100vh;
  padding:25px 17px;
  background:#0b1828;
  border-right:1px solid var(--line);
  display:flex;
  flex-direction:column;
}
.sidebar .brand{padding:4px 9px 30px}
.side-label{
  padding:12px 12px 9px;
  color:#6f88a3;
  font-size:10px;
  font-weight:900;
  letter-spacing:1.5px;
}
.side-nav{display:grid;gap:7px}
.side-nav button{
  width:100%;
  display:flex;
  align-items:center;
  gap:13px;
  padding:13px 14px;
  border:1px solid transparent;
  border-radius:12px;
  color:#9eb2c9;
  background:transparent;
  text-align:left;
  font-size:14px;
  font-weight:700;
  transition:.2s;
}
.side-nav button:hover,
.side-nav button.active{
  color:white;
  background:linear-gradient(100deg,#147de72b,#20b9f51c);
  border-color:#168cff40;
}
.nav-icon{
  width:22px;
  text-align:center;
  font-size:17px;
}
.sidebar-bottom{
  margin-top:auto;
  padding:15px 12px;
  border:1px solid var(--line);
  border-radius:14px;
  background:#102238;
}
.sidebar-bottom strong{display:block;font-size:13px}
.sidebar-bottom span{font-size:11px;color:var(--muted)}

.main-area{flex:1;min-width:0}
.topbar{
  min-height:76px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:15px;
  padding:15px 30px;
  background:#0b1828;
  border-bottom:1px solid var(--line);
}
.topbar-title{font-size:17px;font-weight:800}
.account-area{display:flex;align-items:center;gap:13px}
.account-email{
  color:#b7c9dc;
  font-size:13px;
  max-width:220px;
  overflow:hidden;
  text-overflow:ellipsis;
}
.logout-btn{
  padding:10px 14px;
  color:#ffb6b6;
  background:#ef44441a;
  border:1px solid #ef444433;
  border-radius:10px;
  font-weight:700;
  font-size:12px;
}
.content-area{padding:30px;max-width:1450px;margin:auto}
.welcome-row{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:15px;
  margin-bottom:25px;
}
.welcome-row h1{font-size:25px;margin:0 0 7px}
.welcome-row p{margin:0;color:var(--muted);font-size:13px}
.status-pill{
  padding:9px 13px;
  color:#55e5b0;
  background:#18b98118;
  border:1px solid #18b98138;
  border-radius:30px;
  font-size:12px;
  font-weight:800;
}
.balance-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:17px;
  margin-bottom:25px;
}
.balance-card{
  min-height:145px;
  padding:22px;
  border-radius:18px;
  border:1px solid var(--line);
  background:linear-gradient(145deg,#142b44,#101d30);
}
.balance-card.featured{
  background:linear-gradient(120deg,#116bd0,#168cff 65%,#24b9ed);
  border:0;
  box-shadow:0 12px 35px #168cff25;
}
.card-top{
  display:flex;
  justify-content:space-between;
  align-items:center;
  color:#c0d2e5;
  font-size:13px;
}
.card-symbol{
  width:35px;height:35px;
  display:grid;place-items:center;
  border-radius:11px;
  background:#ffffff18;
  font-size:17px;
}
.card-number{
  display:block;
  margin-top:20px;
  font-size:27px;
  font-weight:900;
  letter-spacing:-.5px;
}
.card-note{display:block;margin-top:6px;color:#b7d4ed;font-size:11px}
.featured .card-top,.featured .card-note{color:#e7f5ff}
.quick-section{
  margin-bottom:25px;
  padding:22px;
  border-radius:18px;
  border:1px solid var(--line);
  background:var(--panel);
}
.section-heading{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  margin-bottom:18px;
}
.section-heading h2{font-size:17px;margin:0}
.quick-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:13px;
}
.quick-item{
  padding:17px;
  border-radius:13px;
  border:1px solid var(--line);
  background:#0c1b2d;
}
.quick-item strong{display:block;font-size:14px;margin-bottom:6px}
.quick-item span{color:var(--muted);font-size:12px;line-height:1.5}
.page-content{
  padding:22px;
  border-radius:18px;
  border:1px solid var(--line);
  background:var(--panel);
  min-height:180px;
  overflow:hidden;
}
.notice{
  margin-top:20px;
  padding:14px 16px;
  border-radius:12px;
  border:1px solid #168cff35;
  background:#168cff12;
  color:#b8d9f8;
  font-size:12px;
  line-height:1.6;
}
.footer{
  padding:20px 30px;
  color:#6f849c;
  font-size:11px;
  border-top:1px solid var(--line);
}

/* Mise en forme des pages générées par missions.js */
.page-content h2{font-size:20px}
.page-content h3{font-size:16px}
.page-content p{line-height:1.6}
.page-content input,.page-content select,.page-content textarea{
  max-width:100%;
  padding:12px;
  color:white;
  background:#091626;
  border:1px solid var(--line);
  border-radius:10px;
}
.page-content button{
  padding:11px 15px;
  border:0;
  border-radius:10px;
  color:white;
  background:linear-gradient(100deg,#1478ee,#27b9f5);
  font-weight:700;
}
.page-content table{width:100%;border-collapse:collapse}
.page-content th,.page-content td{
  padding:12px;
  border-bottom:1px solid var(--line);
  text-align:left;
  font-size:13px;
}

@media(max-width:900px){
  .sidebar{width:210px}
  .content-area{padding:22px}
  .balance-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:650px){
  .app-shell{display:block}
  .sidebar{
    width:100%;
    min-height:auto;
    padding:13px;
    border-right:0;
    border-bottom:1px solid var(--line);
  }
  .sidebar .brand{padding:5px 7px 13px}
  .side-label,.sidebar-bottom{display:none}
  .side-nav{
    display:flex;
    overflow-x:auto;
    gap:6px;
    padding-bottom:4px;
  }
  .side-nav button{
    width:auto;
    flex-shrink:0;
    padding:10px;
    font-size:12px;
  }
  .nav-icon{display:none}
  .topbar{padding:13px 16px}
  .account-email{max-width:125px}
  .content-area{padding:18px 14px}
  .balance-grid{grid-template-columns:1fr}
  .quick-grid{grid-template-columns:1fr}
  .welcome-row{align-items:flex-start}
  .welcome-row h1{font-size:21px}
  .footer{padding:18px}
}
</style>
</head>

<body>

<!-- CONNEXION -->
<section id="authview" class="auth-screen">
  <div class="auth-card">
    <div class="brand">
      <div class="brand-icon">P</div>
      <span>PICOTEARN</span>
    </div>

    <h1>Bienvenue !</h1>
    <p class="muted">Connecte-toi à ton espace membre pour accéder aux missions et suivre tes gains.</p>

    <div class="field">
      <label for="email">Adresse e-mail</label>
      <input id="email" type="email" placeholder="exemple@email.com" autocomplete="email">
    </div>

    <div class="field">
      <label for="password">Mot de passe</label>
      <input id="password" type="password" placeholder="Ton mot de passe" autocomplete="current-password">
      <button id="togglePassword" type="button" class="secondary-btn" style="margin-top:9px;padding:8px 12px;font-size:12px">Afficher le mot de passe</button>
    </div>

    <div class="auth-actions">
      <button id="login" class="primary-btn" type="button">Se connecter</button>
      <button id="signup" class="secondary-btn" type="button">Créer un compte</button>
    </div>

    <div id="authmsg"></div>
  </div>
</section>

<!-- TABLEAU DE BORD -->
<section id="dashboard" class="app-shell hidden">

  <aside class="sidebar">
    <div class="brand">
      <div class="brand-icon">P</div>
      <span>PICOTEARN</span>
    </div>

    <div class="side-label">MENU PRINCIPAL</div>

    <nav class="side-nav">
      <button type="button" data-page="home" class="active"><span class="nav-icon">⌂</span>Vue générale</button>
      <button type="button" data-page="missions"><span class="nav-icon">◈</span>Missions</button>
      <button type="button" data-page="submissions"><span class="nav-icon">▤</span>Mes preuves</button>
      <button type="button" data-page="rewards"><span class="nav-icon">◆</span>Récompenses</button>
      <button type="button" data-page="withdrawals"><span class="nav-icon">⇧</span>Retraits</button>
      <button type="button" data-page="profile"><span class="nav-icon">◎</span>Mon profil</button>
    </nav>

    <div class="sidebar-bottom">
      <strong>Compte PICOTEARN</strong>
      <span>Espace membre sécurisé</span>
    </div>
  </aside>

  <div class="main-area">
    <header class="topbar">
      <div class="topbar-title">Espace membre</div>
      <div class="account-area">
        <span id="memberemail" class="account-email"></span>
        <button id="logout" type="button" class="logout-btn">Déconnexion</button>
      </div>
    </header>

    <main class="content-area">
      <div class="welcome-row">
        <div>
          <h1>Tableau de bord</h1>
          <p>Bienvenue dans ton espace PICOTEARN.</p>
        </div>
        <span class="status-pill">● Compte connecté</span>
      </div>

      <!-- Éléments conservés pour missions.js -->
      <div class="balance-grid">
        <div class="balance-card featured">
          <div class="card-top">
            <span>Solde confirmé</span>
            <span class="card-symbol">₮</span>
          </div>
          <strong id="confirmedBalance" class="card-number">0.000000 USDT</strong>
          <span id="confirmedMessage" class="card-note">Chargement de tes gains...</span>
        </div>

        <div class="balance-card">
          <div class="card-top">
            <span>Objectif de retrait</span>
            <span class="card-symbol">⇧</span>
          </div>
          <strong class="card-number">10 USDT</strong>
          <span class="card-note">Seuil minimum de retrait</span>
        </div>

        <div class="balance-card">
          <div class="card-top">
            <span>Récompenses</span>
            <span class="card-symbol">◆</span>
          </div>
          <strong class="card-number">USDT</strong>
          <span class="card-note">Récompenses des missions partenaires</span>
        </div>
      </div>

      <section class="quick-section">
        <div class="section-heading">
          <h2>Accès rapide</h2>
        </div>
        <div class="quick-grid">
          <div class="quick-item">
            <strong>◈ Missions</strong>
            <span>Découvre les missions disponibles et participe.</span>
          </div>
          <div class="quick-item">
            <strong>⇧ Retraits</strong>
            <span>Consulte et demande tes retraits disponibles.</span>
          </div>
          <div class="quick-item">
            <strong>◎ Profil</strong>
            <span>Consulte les informations de ton compte.</span>
          </div>
        </div>
      </section>

      <div id="pagecontent" class="page-content">
        Chargement de ton espace...
      </div>

      <div class="notice">
        Les récompenses sont confirmées après validation par les plateformes partenaires.
        Ne partage jamais ton mot de passe ni tes informations privées.
      </div>
    </main>

    <footer class="footer">
      © PICOTEARN — Espace membre
    </footer>
  </div>
</section>

<script>
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

if (togglePassword && passwordInput) {
  togglePassword.addEventListener("click", function () {
    const visible = passwordInput.type === "password";
    passwordInput.type = visible ? "text" : "password";
    togglePassword.textContent = visible
      ? "Masquer le mot de passe"
      : "Afficher le mot de passe";
  });
}
</script>

<script src="missions.js"></script>
</body>
</html>
```
