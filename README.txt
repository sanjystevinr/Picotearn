PICOTEARN — KIT DE DÉMARRAGE À DEUX ESPACES
===========================================

CE QUE CONTIENT CE KIT
- index.html : page d'accueil
- missions/ : espace membres (sans AdSense), avec formulaire d'inscription/connexion Supabase
- actualites/ : magazine séparé avec articles de départ et pages d'information
- supabase.sql : schéma de base de données de départ
- assets/ : design responsive sombre, style fintech

OUVRIR LA MAQUETTE
1. Extraire le ZIP.
2. Ouvrir le dossier PICOTEARN_REAL_STARTER.
3. Double-cliquer sur index.html.
Pour tester correctement l'authentification Supabase, hébergez le dossier sur un serveur HTTPS (ou utilisez un serveur local).

CONFIGURER SUPABASE
1. Ouvrir Supabase > Project Settings > API.
2. Copier l'URL Data API et la clé Publishable.
3. Dans missions/missions.js, remplacer VOTRE_URL_DATA_API et VOTRE_CLE_PUBLISHABLE.
4. Enregistrer.
5. Dans Supabase SQL Editor, exécuter supabase.sql une seule fois, uniquement si les tables n'existent pas déjà.
6. Dans Authentication > URL Configuration, définir les URL autorisées de votre site.
Ne jamais placer une clé secrète/service_role dans le navigateur.

CE QUI N'EST PAS ENCORE ACTIVÉ
- Pas d'espace administrateur.
- Pas de validation sécurisée des missions.
- Pas de crédit de récompense côté serveur.
- Pas de calcul de solde réel ni retrait Binance automatisé.
- Pas de publication d'articles depuis un CMS.
- Pas de code AdSense (à ajouter seulement après approbation et uniquement sur /actualites).
Ce kit est une base de développement, pas un site prêt à recevoir de l'argent ou des paiements en production.

AVANT LANCEMENT PUBLIC
- Créer un vrai espace administrateur protégé côté serveur.
- Créer les fonctions serveur pour valider une mission et créditer le ledger sans permettre au navigateur de modifier les soldes.
- Mettre en place une réserve financée par les annonceurs, des limites anti-fraude, des journaux d'audit et une procédure de support.
- Construire une politique de confidentialité et des conditions d'utilisation conformes à vos traitements réels.
- Utiliser HTTPS et un domaine stable.
- Vérifier les règles YouTube, Facebook et TikTok pour chaque campagne. Ne pas rémunérer les likes, abonnements, vues ou commentaires artificiels.
- Demander AdSense uniquement quand l'espace Actualités contient suffisamment de contenu original, utile, accessible et des pages légales/contact complètes.
- Ne jamais récompenser les clics ou impressions publicitaires. Ne pas diriger le trafic rémunéré des missions vers les pages AdSense.

GOOGLE ADSENSE
Madagascar figure dans la liste des pays où l'inscription AdSense est disponible. L'approbation du site reste soumise à l'examen de Google. Les pages de missions ne doivent pas afficher les annonces AdSense.
