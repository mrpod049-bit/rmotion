-- =====================================================================
-- Migration 017 — Attribution des messages de contact (source du lead)
-- Idempotente et additive (colonnes nullables). Applique avec :
--   node --env-file=.env.local scripts/migrate.mjs src/lib/migrations/017_contact_attribution.sql
-- Même mécanique que 011 (devis) : donnée first-party capturée à l'arrivée
-- du visiteur, enregistrée uniquement quand il envoie le formulaire contact.
-- =====================================================================

-- Identifiants de clic publicitaire Google (gclid = Search/Display, g/wbraid = iOS/YouTube).
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS gclid        VARCHAR(300);
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS gbraid       VARCHAR(300);
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS wbraid       VARCHAR(300);
-- Identifiant de clic Meta.
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS fbclid       VARCHAR(500);

-- Paramètres de campagne (UTM).
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS utm_source   VARCHAR(200);
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS utm_medium   VARCHAR(200);
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS utm_campaign VARCHAR(200);
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS utm_term     VARCHAR(200);
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS utm_content  VARCHAR(200);

-- Contexte de la visite d'origine.
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS landing_page VARCHAR(300);
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS referrer     VARCHAR(300);

CREATE INDEX IF NOT EXISTS idx_contacts_gclid ON contacts(gclid) WHERE gclid IS NOT NULL;
