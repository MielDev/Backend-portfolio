-- RGPD : retire des anciennes visites les données devenues inutiles.
-- Les identifiants de session sont remplacés par une empreinte à sel jetable :
-- les statistiques de visiteurs restent justes, mais on ne peut plus remonter
-- au navigateur d'origine. IRRÉVERSIBLE : sauvegarder la base avant.
SET @salt = CONCAT(UUID(), RAND());

UPDATE analytics SET
  session_id = IF(session_id IS NULL, NULL, LEFT(SHA2(CONCAT(session_id, @salt), 256), 32)),
  ip = NULL,
  language = NULL,
  timezone = NULL,
  screen_width = NULL,
  screen_height = NULL,
  color_scheme = NULL,
  device_memory = NULL,
  hardware_concurrency = NULL,
  ad_interests = NULL,
  ad_click_source = NULL,
  retargeting_eligible = FALSE;

DELETE FROM cookies_data;
