-- ── Freelance OS — Seed de développement ────────────────────────────────────
-- Données de test réalistes pour tous les modules.
-- UUIDs des contacts portail hardcodés pour liaison dans seed-users.mjs.
-- Appliquer via : pnpm db:reset
-- ─────────────────────────────────────────────────────────────────────────────

-- Désactiver les contraintes FK pendant l'import
set session_replication_role = replica;

-- ── Nettoyage ────────────────────────────────────────────────────────────────
truncate table
  campaign_actions, offer_applications, marketplace_offers, collaborations, finances, tasks, tickets,
  projects, contacts, clients, entreprises, prospects, campaigns, side_projects,
  lead_requests, duplicate_ignores
restart identity cascade;

-- ── Entreprises (entités juridiques / sociétés) ─────────────────────────────
insert into entreprises (id, name, type, website, email, phone, address, siret, notes, created_at) values
  ('e1000000-0000-0000-0000-000000000001', 'TechCorp SARL',       'PME',         'https://techcorp.example.com', 'contact@techcorp.example.com', '+33 1 42 33 44 55', '15 rue de la Paix, 75002 Paris',          '812 345 678 00012', 'Client SaaS historique. Compte stratégique.',         now() - interval '8 months'),
  ('e1000000-0000-0000-0000-000000000002', 'Pixel Agency',        'Agence',      'https://pixel.agency',         'hello@pixel.agency',           '+33 1 55 66 77 88', '42 avenue des Champs-Élysées, 75008 Paris', '823 456 789 00023', 'Agence créative, multi-projets.',                      now() - interval '5 months'),
  ('e1000000-0000-0000-0000-000000000003', 'Dupont Conseil',      'Freelance',   null,                           'marie@dupont-conseil.fr',      '+33 6 98 76 54 32', null,                                        null,                'Consultante indépendante. Très réactive.',             now() - interval '3 months'),
  ('e1000000-0000-0000-0000-000000000004', 'StartupXYZ',          'TPE/Startup', 'https://startupxyz.io',        'team@startupxyz.io',           '+33 1 00 11 22 33', '10 rue du Sentier, 75002 Paris',            '834 567 890 00034', 'MVP demandé pour avril. Budget serré.',                now() - interval '1 month'),
  ('e1000000-0000-0000-0000-000000000005', 'Legrand & Fils',      'PME',         null,                           null,                           '+33 3 44 55 66 77', '8 rue Gambetta, 69003 Lyon',                '845 678 901 00045', 'Projet terminé. À réactiver si opportunité.',          now() - interval '14 months'),
  ('e1000000-0000-0000-0000-000000000006', 'WebAgence Nord',      'Agence',      'https://webagence-nord.fr',    'clara@webagence-nord.fr',      '+33 3 20 11 22 33', '5 place du Général de Gaulle, 59000 Lille', '856 789 012 00056', 'Prospect converti via cold email Q1.',                 now() - interval '80 days'),
  ('e1000000-0000-0000-0000-000000000007', 'Roy Immobilier',      'PME',         'https://royimmobilier.fr',     'contact@royimmobilier.fr',     '+33 4 78 00 11 22', '22 quai Perrache, 69002 Lyon',              '867 890 123 00067', 'Prospect cold call. Secteur immobilier.',              now() - interval '10 days'),
  ('e1000000-0000-0000-0000-000000000008', 'Lemoine Bâtiment',    'PME',         null,                           'pierre@lemoine-bat.fr',        '+33 2 35 00 11 22', '18 rue de Rouen, 76000 Rouen',              '878 901 234 00078', 'Prospect cold call. Plateforme suivi chantier.',       now() - interval '7 days'),
  ('e1000000-0000-0000-0000-000000000009', 'Faure Design',        'Freelance',   'https://faure-design.com',     'antoine@faure-design.com',     '+33 6 22 33 44 55', null,                                        null,                'Prospect cold email. Designer indépendant.',           now() - interval '65 days'),
  ('e1000000-0000-0000-0000-000000000010', 'StartupFlow',         'TPE/Startup', 'https://startup-flow.io',      'contact@startup-flow.io',      null,                '30 rue de Rivoli, 75004 Paris',             '889 012 345 00089', 'Prospect recommandation. MVP ambitieux.',              now() - interval '50 days');

-- ── Clients (relations commerciales liées aux entreprises) ──────────────────
insert into clients (id, name, status, type, entreprise_id, website, company_email, notes, created_at) values
  ('c1000000-0000-0000-0000-000000000001', 'TechCorp SARL',    'Client Actif',  'PME',         'e1000000-0000-0000-0000-000000000001', 'https://techcorp.example.com', 'contact@techcorp.example.com', 'Gros compte SaaS. Contact principal : Sophie Martin.', now() - interval '8 months'),
  ('c1000000-0000-0000-0000-000000000002', 'Pixel Agency',     'Client Actif',  'Agence',      'e1000000-0000-0000-0000-000000000002', 'https://pixel.agency',         'hello@pixel.agency',           'Agence créative, plusieurs projets en cours.', now() - interval '5 months'),
  ('c1000000-0000-0000-0000-000000000003', 'Dupont Conseil',   'Client Actif',  'Freelance',   'e1000000-0000-0000-0000-000000000003', null,                           'marie@dupont-conseil.fr',      'Consultante indépendante. Très réactive.', now() - interval '3 months'),
  ('c1000000-0000-0000-0000-000000000004', 'StartupXYZ',       'Prospect',      'TPE/Startup', 'e1000000-0000-0000-0000-000000000004', 'https://startupxyz.io',        'team@startupxyz.io',           'MVP demandé pour avril. Budget serré.', now() - interval '1 month'),
  ('c1000000-0000-0000-0000-000000000005', 'Legrand & Fils',   'Ancien Client', 'PME',         'e1000000-0000-0000-0000-000000000005', null,                           null,                           'Projet terminé. À réactiver si opportunité.', now() - interval '14 months'),
  ('c1000000-0000-0000-0000-000000000006', 'WebAgence Nord',   'Client Actif',  'Agence',      'e1000000-0000-0000-0000-000000000006', 'https://webagence-nord.fr',    'clara@webagence-nord.fr',      'Converti depuis prospect: Clara Petit', now() - interval '10 days');

-- ── Contacts (personnes liées aux entreprises clientes) ─────────────────────
insert into contacts (id, client_id, name, first_name, last_name, email, phone, role, user_id, created_at) values
  -- TechCorp SARL (3 contacts)
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Sophie Martin',    'Sophie',  'Martin',    'sophie@techcorp.example.com',  '+33 6 11 22 33 44', 'Product Manager',       null, now() - interval '8 months'),
  ('d1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'Luc Bernard',      'Luc',     'Bernard',   'luc@techcorp.example.com',     '+33 6 55 66 77 88', 'CTO',                   null, now() - interval '7 months'),
  ('d2000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Camille Nguyen',   'Camille', 'Nguyen',    'camille@techcorp.example.com', '+33 6 22 33 44 55', 'DRH',                   null, now() - interval '5 months'),
  -- Pixel Agency (3 contacts)
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'Alice Moreau',     'Alice',   'Moreau',    'alice@pixel.agency',           '+33 7 12 34 56 78', 'Directrice Artistique', null, now() - interval '5 months'),
  ('d2000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 'Hugo Renard',      'Hugo',    'Renard',    'hugo@pixel.agency',            '+33 6 44 55 66 77', 'Chef de Projet',        null, now() - interval '4 months'),
  ('d2000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'Laure Fontaine',   'Laure',   'Fontaine',  'laure@pixel.agency',           '+33 6 77 88 99 00', 'Développeuse Front',    null, now() - interval '3 months'),
  -- Dupont Conseil (1 contact — freelance solo)
  ('d1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000003', 'Marie Dupont',     'Marie',   'Dupont',    'marie@dupont-conseil.fr',      '+33 6 98 76 54 32', 'Gérante',               null, now() - interval '3 months'),
  -- StartupXYZ (2 contacts)
  ('d1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000004', 'Thomas Ricard',    'Thomas',  'Ricard',    'thomas@startupxyz.io',         '+33 6 00 11 22 33', 'CEO',                   null, now() - interval '1 month'),
  ('d2000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000004', 'Élodie Vasseur',   'Élodie',  'Vasseur',   'elodie@startupxyz.io',         '+33 6 11 00 99 88', 'CTO',                   null, now() - interval '3 weeks'),
  -- Legrand & Fils (1 contact)
  ('d2000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000005', 'Bernard Legrand',  'Bernard', 'Legrand',   'b.legrand@legrand-fils.fr',    '+33 6 33 44 55 66', 'Gérant',                null, now() - interval '14 months'),
  -- WebAgence Nord (1 contact — converti)
  ('d2000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000006', 'Clara Petit',      'Clara',   'Petit',     'clara@webagence-nord.fr',      '+33 6 77 88 22 11', 'CEO',                   null, now() - interval '10 days');

-- ── Projets ───────────────────────────────────────────────────────────────────
insert into projects (id, client_id, name, status, type, bucket, billing_type, budget, mvp_date, mep_date, is_saas, is_collaborative, created_at) values
  -- Actifs
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'TechCorp Dashboard',    'En cours',     'saas',   'active',   'Abonnement mensuel', 4800.00,  current_date - interval '4 months', current_date - interval '3 months', true,  false, now() - interval '6 months'),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 'Refonte Site Pixel',    'En cours',     'custom', 'active',   'Forfait',            7500.00,  current_date + interval '2 weeks',  current_date + interval '6 weeks',  false, false, now() - interval '4 months'),
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', 'App Conseil Marie',     'Pourparlers',  'custom', 'active',   'Forfait',            3200.00,  current_date + interval '5 weeks',  current_date + interval '9 weeks',  false, false, now() - interval '2 months'),
  ('a1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000004', 'MVP StartupXYZ',        'Pourparlers',  'custom', 'active',   'Forfait',            9500.00,  current_date + interval '6 weeks',  current_date + interval '3 months', false, true,  now() - interval '3 weeks'),
  ('a1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000006', 'Refonte WebAgence Nord','En cours',     'custom', 'active',   'Forfait',            6500.00,  current_date + interval '1 month',  current_date + interval '3 months', false, false, now() - interval '5 days'),
  -- Idées / R&D
  ('a1000000-0000-0000-0000-000000000005', null,                                   'Freelance OS',          'En cours',     'saas',   'ideas',    null,                 null,     current_date + interval '2 months', null,                               true,  false, now() - interval '10 months'),
  ('a1000000-0000-0000-0000-000000000006', null,                                   'InvoiceBot',            'Pourparlers',  'saas',   'ideas',    null,                 null,     current_date + interval '3 months', null,                               false, false, now() - interval '2 months'),
  ('a1000000-0000-0000-0000-000000000008', null,                                   'DevPulse',              'Pourparlers',  'saas',   'ideas',    null,                 null,     current_date + interval '4 months', null,                               false, false, now() - interval '3 weeks'),
  -- Archivés
  ('a1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000005', 'Site Vitrine Legrand',  'Terminé',      'custom', 'archived', 'Forfait',            2800.00,  current_date - interval '11 months',current_date - interval '10 months',false, false, now() - interval '12 months');

-- ── Tickets ───────────────────────────────────────────────────────────────────
insert into tickets (id, contact_id, client_id, project_id, title, description, status, priority, created_at) values
  -- TechCorp Dashboard (SaaS — max 5 ouverts par contact)
  ('b1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Graphique KPI ne se charge pas sur Safari', 'Sur macOS Sonoma + Safari 17, le BarChart recharts affiche une zone vide.', 'En cours',   'Haute',    now() - interval '12 days'),
  ('b1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Export CSV des données manquant', 'Le bouton "Exporter" est présent mais le fichier généré est vide.', 'Nouveau',    'Moyenne',  now() - interval '8 days'),
  ('b1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Ajouter filtre par période', 'Besoin d''un sélecteur de plage de dates sur le dashboard principal.', 'Nouveau',    'Faible',    now() - interval '5 days'),
  ('b1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Permissions rôle "viewer" incorrectes', 'Les viewers peuvent accéder à la section Admin.', 'À tester',   'Urgente',  now() - interval '20 days'),
  ('b1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Notification email à J+7 sans action', 'Relance automatique si aucun admin ne se connecte pendant 7 jours.', 'Terminé',    'Faible',    now() - interval '30 days'),
  -- Refonte Pixel
  ('b1000000-0000-0000-0000-000000000006', 'd1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000002', 'Animation hero section trop lente sur mobile', 'Sur Android Chrome, l''animation d''entrée lag à 12fps.', 'En cours',   'Haute',    now() - interval '6 days'),
  ('b1000000-0000-0000-0000-000000000007', 'd1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000002', 'Intégrer Calendly dans la page contact', 'Remplacer le formulaire statique par un widget Calendly.', 'Nouveau',    'Moyenne',  now() - interval '3 days'),
  ('b1000000-0000-0000-0000-000000000008', 'd1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000002', 'Optimiser images WebP', 'Les images PNG d''origine font 3–8 Mo. Convertir en WebP < 200 Ko.', 'Terminé',    'Haute',    now() - interval '15 days'),
  -- Marie Dupont
  ('b1000000-0000-0000-0000-000000000009', 'd1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000003', 'Mise en page du rapport PDF', 'La génération du rapport ne respecte pas les marges.', 'Nouveau',    'Moyenne',  now() - interval '2 days'),
  ('b1000000-0000-0000-0000-000000000010', 'd1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000003', 'Module de facturation clients', 'Intégrer un écran de génération de factures avec logo personnalisé.', 'En cours', 'Haute', now() - interval '10 days'),
  ('b1000000-0000-0000-0000-000000000011', 'd1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000003', 'Export données vers Excel', 'Pouvoir exporter les données de suivi en .xlsx.', 'Nouveau', 'Faible', now() - interval '1 day'),
  -- MVP StartupXYZ
  ('b1000000-0000-0000-0000-000000000012', 'd1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000004', 'Maquettes Figma à valider', 'Les 12 écrans du MVP sont prêts — attendre validation avant dev.', 'À tester', 'Haute',   now() - interval '5 days'),
  ('b1000000-0000-0000-0000-000000000013', 'd1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000004', 'Définir la structure BDD', 'Schéma PostgreSQL du MVP : users, plans, events.', 'Nouveau', 'Urgente', now() - interval '3 days'),
  ('b1000000-0000-0000-0000-000000000014', 'd1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000004', 'Onboarding utilisateur', 'Flow d''inscription en 3 étapes avec email de bienvenue.', 'Nouveau', 'Haute',  now() - interval '2 days'),
  -- Freelance OS (interne)
  ('b1000000-0000-0000-0000-000000000015', null, null, 'a1000000-0000-0000-0000-000000000005', 'Module Marketplace — vue dev', 'Construire l''interface de cession de devis entre développeurs.', 'En cours', 'Haute',   now() - interval '4 days'),
  ('b1000000-0000-0000-0000-000000000016', null, null, 'a1000000-0000-0000-0000-000000000005', 'Système de profils devs', 'Page profil publique avec portfolio et métriques projet.', 'Nouveau', 'Moyenne', now() - interval '2 days'),
  -- InvoiceBot (interne)
  ('b1000000-0000-0000-0000-000000000017', null, null, 'a1000000-0000-0000-0000-000000000006', 'Architecture Stripe + webhooks', 'Définir les plans d''abonnement et les webhooks de paiement.', 'Nouveau', 'Urgente', now() - interval '1 week'),
  ('b1000000-0000-0000-0000-000000000018', null, null, 'a1000000-0000-0000-0000-000000000006', 'Template facture PDF', 'Générer un PDF avec React-PDF : logo, lignes de produits, TVA.', 'En cours', 'Haute',  now() - interval '5 days'),
  -- WebAgence Nord
  ('b1000000-0000-0000-0000-000000000019', 'd2000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000009', 'Migration contenu ancien site', 'Récupérer et restructurer les 45 pages du site WordPress existant.', 'En cours', 'Haute', now() - interval '3 days'),
  ('b1000000-0000-0000-0000-000000000020', 'd2000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000009', 'Maquettes responsive mobile', 'Adapter les maquettes desktop pour breakpoints tablette et mobile.', 'Nouveau', 'Moyenne', now() - interval '1 day');

-- ── Tasks ─────────────────────────────────────────────────────────────────────
insert into tasks (project_id, ticket_id, name, status, priority, estimated_hours, deadline, created_at) values
  ('a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 'Reproduire le bug Safari',         'En cours', 'Haute',   1.5, current_date + 2, now() - interval '11 days'),
  ('a1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 'Patcher recharts SSR',             'Backlog',  'Haute',   3.0, current_date + 4, now() - interval '11 days'),
  ('a1000000-0000-0000-0000-000000000001', null,                                   'Mettre à jour les dépendances',    'Backlog',  'Basse',   2.0, current_date + 14, now() - interval '5 days'),
  ('a1000000-0000-0000-0000-000000000001', null,                                   'Rédiger doc API v2',               'Backlog',  'Moyenne', 4.0, current_date + 21, now() - interval '3 days'),
  ('a1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000006', 'Profiler animation CSS',           'En cours', 'Haute',   2.0, current_date + 1, now() - interval '5 days'),
  ('a1000000-0000-0000-0000-000000000002', null,                                   'Intégration maquette page Equipe', 'Backlog',  'Moyenne', 6.0, current_date + 10, now() - interval '4 months'),
  ('a1000000-0000-0000-0000-000000000002', null,                                   'Tests cross-browser',              'Backlog',  'Moyenne', 3.0, current_date + 12, now() - interval '1 month'),
  ('a1000000-0000-0000-0000-000000000005', null,                                   'Module email Resend',              'Terminé',  'Haute',   4.0, current_date - 5,  now() - interval '2 weeks'),
  ('a1000000-0000-0000-0000-000000000005', null,                                   'Skeletons loading.tsx',            'Terminé',  'Moyenne', 3.0, current_date - 3,  now() - interval '1 week'),
  ('a1000000-0000-0000-0000-000000000005', null,                                   'Authentification portail',         'Terminé',  'Urgente', 5.0, current_date - 10, now() - interval '3 weeks'),
  ('a1000000-0000-0000-0000-000000000005', null,                                   'Migration user_id contacts',       'En cours', 'Urgente', 2.5, current_date + 1,  now() - interval '1 day'),
  ('a1000000-0000-0000-0000-000000000005', 'b1000000-0000-0000-0000-000000000015', 'Wireframe cession de devis',       'Terminé',  'Haute',   3.0, current_date - 2,  now() - interval '6 days'),
  ('a1000000-0000-0000-0000-000000000005', 'b1000000-0000-0000-0000-000000000015', 'Route API POST /marketplace/offer','En cours', 'Haute',   4.0, current_date + 3,  now() - interval '3 days'),
  ('a1000000-0000-0000-0000-000000000005', 'b1000000-0000-0000-0000-000000000016', 'Design page profil public',        'Backlog',  'Moyenne', 5.0, current_date + 14, now() - interval '1 day'),
  -- App Conseil Marie
  ('a1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000010', 'Maquette écran facturation',       'Terminé',  'Haute',   2.0, current_date - 5,  now() - interval '12 days'),
  ('a1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000010', 'Intégration génération PDF',       'En cours', 'Haute',   5.0, current_date + 5,  now() - interval '7 days'),
  ('a1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000009', 'Fix marges template rapport',      'Backlog',  'Moyenne', 1.5, current_date + 3,  now() - interval '2 days'),
  ('a1000000-0000-0000-0000-000000000003', null,                                   'Tests utilisateur avec Marie',     'Backlog',  'Moyenne', 2.0, current_date + 21, now() - interval '1 day'),
  -- MVP StartupXYZ
  ('a1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000012', 'Révision maquettes v2',            'Terminé',  'Haute',   3.0, current_date - 2,  now() - interval '5 days'),
  ('a1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000013', 'Schéma BDD v1',                    'En cours', 'Urgente', 4.0, current_date + 2,  now() - interval '3 days'),
  ('a1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000014', 'Composant Stepper onboarding',     'Backlog',  'Haute',   6.0, current_date + 10, now() - interval '2 days'),
  ('a1000000-0000-0000-0000-000000000004', null,                                   'Setup Supabase Auth + RLS',        'Backlog',  'Urgente', 3.5, current_date + 7,  now() - interval '1 day'),
  ('a1000000-0000-0000-0000-000000000004', null,                                   'CI/CD Vercel + preview envs',      'Backlog',  'Moyenne', 2.0, current_date + 14, now() - interval '1 day'),
  -- InvoiceBot
  ('a1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000018', 'Maquette template facture',        'Terminé',  'Haute',   2.0, current_date - 3,  now() - interval '6 days'),
  ('a1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000018', 'Intégration react-pdf',            'En cours', 'Haute',   4.0, current_date + 4,  now() - interval '4 days'),
  ('a1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000017', 'Créer plans Stripe (Basic/Pro)',   'Backlog',  'Urgente', 3.0, current_date + 8,  now() - interval '5 days'),
  ('a1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000017', 'Webhook Stripe → Supabase',        'Backlog',  'Urgente', 5.0, current_date + 14, now() - interval '5 days'),
  ('a1000000-0000-0000-0000-000000000006', null,                                   'Landing page marketing',           'Backlog',  'Basse',   8.0, current_date + 30, now() - interval '1 week'),
  -- DevPulse
  ('a1000000-0000-0000-0000-000000000008', null,                                   'Étude faisabilité API GitHub',     'Terminé',  'Haute',   1.5, current_date - 7,  now() - interval '2 weeks'),
  ('a1000000-0000-0000-0000-000000000008', null,                                   'Maquette dashboard unifié',        'Backlog',  'Moyenne', 4.0, current_date + 7,  now() - interval '2 days'),
  ('a1000000-0000-0000-0000-000000000008', null,                                   'Intégration Vercel Analytics API', 'Backlog',  'Haute',   6.0, current_date + 21, now() - interval '1 day'),
  -- WebAgence Nord
  ('a1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000019', 'Export contenu WordPress',         'En cours', 'Haute',   3.0, current_date + 3,  now() - interval '2 days'),
  ('a1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000020', 'Design mobile-first',              'Backlog',  'Moyenne', 4.0, current_date + 10, now() - interval '1 day');

-- Initialise positions dans l'ordre de création au sein de chaque colonne
update tasks t set position = sub.rn from (
  select id, (row_number() over (partition by project_id, status order by created_at asc) - 1)::integer as rn
  from tasks
) sub where t.id = sub.id;

update tickets t set position = sub.rn from (
  select id, (row_number() over (partition by status order by created_at asc) - 1)::integer as rn
  from tickets
) sub where t.id = sub.id;

-- ── Finances ──────────────────────────────────────────────────────────────────
insert into finances (project_id, client_id, type, amount, status, issued_at, paid_at, created_at) values
  -- TechCorp — abonnements mensuels
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Facture', 400.00, 'Payé',       current_date - interval '5 months', current_date - interval '5 months' + interval '5 days',  now() - interval '5 months'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Facture', 400.00, 'Payé',       current_date - interval '4 months', current_date - interval '4 months' + interval '7 days',  now() - interval '4 months'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Facture', 400.00, 'Payé',       current_date - interval '3 months', current_date - interval '3 months' + interval '3 days',  now() - interval '3 months'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Facture', 400.00, 'Payé',       current_date - interval '2 months', current_date - interval '2 months' + interval '8 days',  now() - interval '2 months'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Facture', 400.00, 'Payé',       current_date - interval '1 month',  current_date - interval '1 month'  + interval '4 days',  now() - interval '1 month'),
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Facture', 400.00, 'En attente', current_date,                        null,                                                      now()),
  -- Pixel — acompte + solde
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 'Acompte',    3750.00, 'Payé',      current_date - interval '4 months', current_date - interval '4 months' + interval '5 days',  now() - interval '4 months'),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 'Facture',    3750.00, 'En attente',current_date - interval '2 weeks',  null,                                    now() - interval '2 weeks'),
  -- Marie Dupont
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', 'Acompte',    1600.00, 'Payé',      current_date - interval '6 weeks',  current_date - interval '5 weeks' + interval '0 days', now() - interval '6 weeks'),
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', 'Facture',    1600.00, 'En retard', current_date - interval '3 weeks',  null,                                    now() - interval '3 weeks'),
  -- Legrand — archivé, tout payé
  ('a1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000005', 'Facture',    2800.00, 'Payé',      current_date - interval '11 months',current_date - interval '10 months',    now() - interval '11 months'),
  -- WebAgence Nord — acompte récent
  ('a1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000006', 'Acompte',    3250.00, 'Payé',      current_date - interval '3 days',   current_date - interval '2 days',       now() - interval '3 days');

-- ── Campaigns (= Recherches — table BDD toujours nommée "campaigns") ────────
-- category: passive (on vient à moi), semi-passive (publications), active (je contacte)
insert into campaigns (id, name, type, category, status, target_count, wave_number, notes, success_method, created_at) values
  -- ACTIVE
  ('ca000000-0000-0000-0000-000000000001', 'Outreach Agences Web Q1 2026',          'cold-email',    'active',       'Terminée',  40, 1, 'Ciblé les agences web IDF avec moins de 20 employés. Objet personnalisé avec le nom du site.', 'Emails ultra-personnalisés (mention du site + suggestion concrète) envoyés le mardi matin. Taux réponse 15%, conversion 25% des répondants.', now() - interval '3 months'),
  ('ca000000-0000-0000-0000-000000000002', 'Cold Call PME Île-de-France',           'cold-call',     'active',       'Active',    25, 1, 'Focus PME 10-50 employés secteur services. Script rodé après 10 premiers appels.', null, now() - interval '3 weeks'),
  ('ca000000-0000-0000-0000-000000000003', 'Relance Inactifs 2025',                 'cold-email',    'active',       'Planifiée', 30, 2, 'Relancer les prospects froids de 2025 avec une nouvelle offre.', null, now() - interval '2 days'),
  ('ca000000-0000-0000-0000-000000000004', 'Prospection LinkedIn CTOs Startups',    'linkedin',      'active',       'Active',    50, 1, 'Ciblé CTOs de startups tech en série A-B. Message personnalisé sur leur stack technique.', null, now() - interval '2 weeks'),
  -- SEMI-PASSIVE
  ('ca000000-0000-0000-0000-000000000006', 'Salon Tech Paris 2026',                 'salon',         'semi-passive', 'Planifiée', 20, 1, 'Stand prévu au Paris Tech Show. Préparer démos live.', null, now() - interval '5 days'),
  ('ca000000-0000-0000-0000-000000000007', 'Recommandations clients existants',     'referral',      'semi-passive', 'Active',    10, 1, 'Demandé à TechCorp, Pixel Agency et Marie Dupont des recommandations.', null, now() - interval '1 month'),
  ('ca000000-0000-0000-0000-000000000009', 'Meetup React Paris — Mars 2026',        'evenement',     'semi-passive', 'Terminée',   8, 1, 'Talk de 15min sur le glassmorphism en React. 40 participants, 8 contacts.', 'Talk technique court (15min) + démo live du projet. Les gens viennent poser des questions après. Convertir en rdv la semaine suivante.', now() - interval '1 month'),
  ('ca000000-0000-0000-0000-000000000010', 'Threads & Twitter Dev Community',       'reseau-social', 'semi-passive', 'Planifiée', 30, 1, 'Publier 2x/semaine du contenu technique sur Threads.', null, now() - interval '3 days'),
  -- PASSIVE
  ('ca000000-0000-0000-0000-000000000005', 'Réseau Malt — Profils complémentaires', 'malt',          'passive',      'Active',    15, 1, 'Profil optimisé avec mots-clés Next.js, React, Supabase. Réponse < 1h aux missions.', null, now() - interval '10 days'),
  ('ca000000-0000-0000-0000-000000000008', 'Veille site web / formulaire entrant',  'site-web',      'passive',      'Active',    null, null, 'Formulaire de contact optimisé avec champ budget. SEO local activé.', null, now() - interval '6 months');

-- ── Journal d'actions (campaign_actions) ────────────────────────────────────
insert into campaign_actions (campaign_id, content, action_type, created_at) values
  -- Outreach Agences Web Q1 (terminée)
  ('ca000000-0000-0000-0000-000000000001', 'Liste de 40 agences construite via scraping Google Maps + filtrage manuel.', 'note', now() - interval '90 days'),
  ('ca000000-0000-0000-0000-000000000001', 'Vague 1 envoyée : 20 emails personnalisés.', 'email', now() - interval '85 days'),
  ('ca000000-0000-0000-0000-000000000001', 'Relance J+5 pour les 14 sans réponse.', 'relance', now() - interval '80 days'),
  ('ca000000-0000-0000-0000-000000000001', 'Vague 2 envoyée : 20 emails restants.', 'email', now() - interval '75 days'),
  ('ca000000-0000-0000-0000-000000000001', 'RDV démo avec Clara Petit (WebAgence Nord). Très intéressée.', 'rdv', now() - interval '70 days'),
  ('ca000000-0000-0000-0000-000000000001', 'Clara a signé ! Premier client converti de la campagne.', 'note', now() - interval '60 days'),
  -- Cold Call PME IDF (active)
  ('ca000000-0000-0000-0000-000000000002', 'Liste de 25 PME IDF préparée. Script d''appel rodé.', 'note', now() - interval '20 days'),
  ('ca000000-0000-0000-0000-000000000002', 'Premiers 5 appels : 2 répondants, 1 intéressée (Isabelle Roy).', 'appel', now() - interval '10 days'),
  ('ca000000-0000-0000-0000-000000000002', 'Appel Pierre Lemoine (Lemoine Bâtiment) — besoin plateforme chantier. RDV prévu.', 'appel', now() - interval '7 days'),
  ('ca000000-0000-0000-0000-000000000002', 'Relance Isabelle Roy par email. Attente de retour.', 'relance', now() - interval '3 days'),
  -- LinkedIn CTOs (active)
  ('ca000000-0000-0000-0000-000000000004', '20 demandes de connexion envoyées à des CTOs startups tech.', 'note', now() - interval '13 days'),
  ('ca000000-0000-0000-0000-000000000004', 'Sarah Cohen (DataViz.io) a accepté. Message de suivi envoyé.', 'email', now() - interval '10 days'),
  ('ca000000-0000-0000-0000-000000000004', 'Proposition envoyée à Sarah Cohen — dashboard analytics.', 'note', now() - interval '8 days'),
  -- Meetup React (terminée)
  ('ca000000-0000-0000-0000-000000000009', 'Talk préparé : "Glassmorphism en React avec Tailwind". 15 slides.', 'note', now() - interval '5 weeks'),
  ('ca000000-0000-0000-0000-000000000009', 'Talk donné. 40 participants. 8 cartes de visite récupérées.', 'rdv', now() - interval '4 weeks'),
  ('ca000000-0000-0000-0000-000000000009', 'Relance des 8 contacts par email. 3 réponses positives.', 'relance', now() - interval '3 weeks'),
  ('ca000000-0000-0000-0000-000000000009', 'Léa Dumont a signé pour une app mobile. Kevin Tran sans suite.', 'note', now() - interval '2 weeks');

-- ── Prospects ────────────────────────────────────────────────────────────────
-- Avec campaign_id et converted_to_client_id pour les convertis
insert into prospects (name, email, company, source, status, estimated_budget, notes, follow_up_date, campaign_id, converted_to_client_id, created_at) values
  -- Campagne 1 : Outreach Agences Web Q1 (terminée)
  ('Clara Petit',    'clara@webagence-nord.fr',   'WebAgence Nord',    'LinkedIn',      'Gagné',              '5 000 – 10 000 €', 'Outreach Q1 — Projet de refonte, très motivée.',       null,             'ca000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000006', now() - interval '80 days'),
  ('Antoine Faure',  'antoine@faure-design.com',  'Faure Design',      'Cold Email',    'En discussion',      '3 000 – 5 000 €',  'Outreach Q1 — A répondu positivement, attend devis.',  current_date + 3, 'ca000000-0000-0000-0000-000000000001', null, now() - interval '65 days'),
  ('Julia Blanc',    'julia@startup-flow.io',     'StartupFlow',       'Recommandation','Contacté',           '10 000 – 20 000 €','Outreach Q1 — MVP demandé pour fin Q2.',               current_date + 7, 'ca000000-0000-0000-0000-000000000007', null, now() - interval '50 days'),
  ('Marc Girard',    null,                        'Girard & Associés', 'Cold Email',    'Perdu',              null,               'Outreach Q1 — Budget insuffisant.',                    null,             'ca000000-0000-0000-0000-000000000001', null, now() - interval '60 days'),
  -- Campagne 2 : Cold Call PME IDF (active)
  ('Isabelle Roy',   'isabelle@royimmobilier.fr', 'Roy Immobilier',    'Cold Call',     'Nouveau lead',       '2 000 – 4 000 €',  'Cold Call PME — Intéressée pour gestion locative.',    current_date + 2, 'ca000000-0000-0000-0000-000000000002', null, now() - interval '10 days'),
  ('Pierre Lemoine', 'pierre@lemoine-bat.fr',     'Lemoine Bâtiment',  'Cold Call',     'Contacté',           '8 000 – 15 000 €', 'Cold Call PME — Plateforme de suivi chantier.',        current_date + 5, 'ca000000-0000-0000-0000-000000000002', null, now() - interval '7 days'),
  -- Campagne 4 : LinkedIn CTOs (active)
  ('Sarah Cohen',    'sarah@dataviz.io',          'DataViz.io',        'LinkedIn',      'Proposition envoyée','12 000 – 18 000 €','LinkedIn — CTO intéressée par dashboard analytics.',   current_date + 4, 'ca000000-0000-0000-0000-000000000004', null, now() - interval '12 days'),
  ('Romain Becker',  'romain@greentech-lab.com',  'GreenTech Lab',     'LinkedIn',      'En discussion',      '6 000 – 10 000 €', 'LinkedIn — Startup cleantech, plateforme IoT.',        current_date + 6, 'ca000000-0000-0000-0000-000000000004', null, now() - interval '8 days'),
  -- Campagne 5 : Malt
  ('Victor Leroy',   'victor@freelance-design.fr', null,               'Malt',          'Nouveau lead',       '2 000 – 4 000 €',  'Malt — Designer cherchant un dev partenaire.',         current_date + 3, 'ca000000-0000-0000-0000-000000000005', null, now() - interval '5 days'),
  -- Campagne 8 : Site web (entrant)
  ('Nadia Khelifa',  'nadia@khelifa-rh.com',      null,                'Site web',      'Nouveau lead',       '1 500 – 3 000 €',  'Formulaire portail — Outil RH pour PME 30 personnes.', current_date + 1, 'ca000000-0000-0000-0000-000000000008', null, now() - interval '1 day'),
  -- Campagne 9 : Meetup React (terminée)
  ('Léa Dumont',     'lea@dumont-dev.fr',         'Dumont Dev',        'Événement',     'Gagné',              '4 000 – 6 000 €',  'Meetup React — A signé pour une app mobile.',          null,             'ca000000-0000-0000-0000-000000000009', null, now() - interval '3 weeks'),
  ('Kevin Tran',     'kevin@tran-consulting.com', 'Tran Consulting',   'Événement',     'Sans suite',         null,               'Meetup React — Pas de besoin immédiat.',               null,             'ca000000-0000-0000-0000-000000000009', null, now() - interval '3 weeks'),
  -- Campagne 7 : Referral
  ('Amélie Garnier', 'amelie@garnier-immo.fr',    'Garnier Immobilier','Recommandation','En discussion',      '7 000 – 12 000 €', 'Recommandée par TechCorp. Projet portail immobilier.', current_date + 8, 'ca000000-0000-0000-0000-000000000007', null, now() - interval '2 weeks');

-- ── Side Projects ─────────────────────────────────────────────────────────────
insert into side_projects (name, type, niche, context, idea, stack, business_model, priority, links, created_at) values
  (
    'InvoiceBot',
    'SaaS',
    'Freelance',
    'Je passe trop de temps à générer des factures manuellement chaque mois.',
    'Un micro-SaaS qui génère et envoie automatiquement les factures récurrentes depuis un simple tableau de bord.',
    array['Next.js', 'Supabase', 'Resend', 'Stripe'],
    'Abonnement 9€/mois — cible freelances FR',
    'En réflexion',
    '{"notion": "https://notion.so/invoicebot"}',
    now() - interval '6 weeks'
  ),
  (
    'DevPulse',
    'SaaS',
    'Dev Tools',
    'Les devs ne savent pas quand leurs side-projects ont des visitors/stars sans se connecter partout.',
    'Dashboard unifié : GitHub stars, visitors Vercel, uptime, derniers commits — tout en un seul endroit.',
    array['Next.js', 'Vercel API', 'GitHub API', 'Supabase'],
    'Freemium — 5 projets gratuits, illimité 5€/mois',
    'Bientôt',
    null,
    now() - interval '3 weeks'
  ),
  (
    'Freelance OS',
    'SaaS',
    'Freelance',
    'Gérer CRM, projets, tickets, finances dans des outils séparés est inefficace.',
    'L''OS complet du développeur freelance — CRM, projets, portail client, marketplace.',
    array['Next.js', 'Supabase', 'Tailwind', 'Resend'],
    'Abonnement 29€/mois — cible devs freelances',
    'En cours',
    '{"github": "https://github.com/me/freelance-os"}',
    now() - interval '10 months'
  );

-- ── Collaborations & Marketplace ─────────────────────────────────────────────
insert into collaborations (project_id, role, commission_rate, created_at) values
  ('a1000000-0000-0000-0000-000000000004', 'admin',       12.00, now() - interval '1 week'),
  ('a1000000-0000-0000-0000-000000000009', 'contributor',  8.50, now() - interval '2 days');

insert into marketplace_offers (id, title, description, budget_range, skills_needed, offer_type, duration_estimate, remote_ok, commission_rate, status, created_at) values
  ('f1000000-0000-0000-0000-000000000001', 'Refonte plateforme e-commerce (React + Stripe)', 'Client cherche un dev fullstack pour refondre sa boutique en ligne. Migration Shopify vers custom React + Stripe.', '8 000 – 15 000 €', array['React', 'Stripe', 'Node.js', 'PostgreSQL'], 'cession', '2-3 mois', true, 10.00, 'Ouvert', now() - interval '5 days'),
  ('f1000000-0000-0000-0000-000000000002', 'MVP application mobile React Native', 'Startup food-tech cherche dev React Native. App iOS + Android avec géolocalisation et paiement.', '5 000 – 9 000 €', array['React Native', 'Expo', 'Firebase', 'Stripe'], 'cession', '6-8 semaines', true, 12.00, 'Ouvert', now() - interval '2 weeks'),
  ('f1000000-0000-0000-0000-000000000003', 'Dashboard analytics temps réel', 'Plateforme SaaS B2B — dashboards Recharts avec WebSocket pour données temps réel.', '4 000 – 7 000 €', array['Next.js', 'Recharts', 'WebSocket', 'Supabase'], 'projet_collaboratif', '4-6 semaines', true, 8.00, 'Clôturé', now() - interval '2 months'),
  ('f1000000-0000-0000-0000-000000000004', 'API backend Go + PostgreSQL', 'Migration d''une API Node.js vers Go pour performance. 15 endpoints REST + 3 webhooks.', '6 000 – 10 000 €', array['Go', 'PostgreSQL', 'Docker', 'REST API'], 'cession', '1-2 mois', true, 10.00, 'Ouvert', now() - interval '1 week'),
  ('f1000000-0000-0000-0000-000000000005', 'Intégration Figma → Next.js (10 pages)', 'Conversion pixel-perfect de maquettes Figma en composants Next.js + Tailwind CSS.', '2 000 – 4 000 €', array['Next.js', 'Tailwind CSS', 'Figma'], 'projet_collaboratif', '2-3 semaines', true, 5.00, 'Ouvert', now() - interval '3 days');

-- ── Lead Requests (depuis portail "Nouveau projet") ───────────────────────────
insert into lead_requests (contact_name, email, company, project_type, description, budget_range, timeline, created_at) values
  ('Nadia Khelifa', 'nadia@khelifa-rh.com', null, 'SaaS RH', 'Outil de suivi des congés et absences pour une PME de 30 personnes.', '1 500 – 3 000 €', '2 mois', now() - interval '1 day'),
  ('Thomas Ricard',  'thomas@startupxyz.io', 'StartupXYZ', 'MVP', 'Extension du MVP existant avec un module de paiement Stripe.', '3 000 – 5 000 €', '1 mois', now() - interval '5 days'),
  ('Alice Moreau',   'alice@pixel.agency', 'Pixel Agency', 'Application Web', 'Portail client interne pour suivi des projets en cours.', '4 000 – 8 000 €', '2-3 mois', now() - interval '2 weeks');

-- ── Duplicate Ignores (paire à ne pas signaler comme doublon) ────────────────
insert into duplicate_ignores (client_a_id, client_b_id) values
  ('c1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000004');

-- Réactiver les contraintes FK
set session_replication_role = default;
