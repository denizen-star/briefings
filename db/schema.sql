-- Briefings Vault — Standalone bootstrap SQL
-- Run on a NEW empty database. Do NOT run against kervapps / sv_* tables.
--
-- See DATABASE.md for full documentation.

-- ─── Projects ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_projects (
  id            INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  title         VARCHAR(500)   NOT NULL,
  client_name   VARCHAR(255)   NULL,
  description   TEXT           NULL,
  layout_config JSON           NULL,
  theme_config  JSON           NULL,
  sort_order    SMALLINT       NOT NULL DEFAULT 0,
  created_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Project cells ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_project_cells (
  id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  project_id       INT UNSIGNED  NOT NULL,
  cell_index       SMALLINT      NOT NULL,
  asset_id         INT UNSIGNED  NULL,
  cell_title       VARCHAR(500)  NULL,
  cell_description VARCHAR(2000) NULL,
  created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_project_cell (project_id, cell_index),
  KEY idx_project (project_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Vault links ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_vault_links (
  id                          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  project_id                  INT UNSIGNED  NOT NULL,
  token                       VARCHAR(64)   NOT NULL,
  expires_at                  DATETIME      NOT NULL,
  password_hash               VARCHAR(255)  NULL,
  storyboard_visible          TINYINT(1)    NOT NULL DEFAULT 0,
  storyboard_comments_allowed TINYINT(1)    NOT NULL DEFAULT 0,
  fittings_visible            TINYINT(1)    NOT NULL DEFAULT 0,
  fittings_comments_allowed   TINYINT(1)    NOT NULL DEFAULT 0,
  created_at                  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_token (token),
  UNIQUE KEY uq_project (project_id),
  KEY idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Assets (project-scoped) ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_assets (
  id            INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  project_id    INT UNSIGNED   NOT NULL,
  file_path     VARCHAR(500)   NULL,
  alt_text      VARCHAR(500)   NULL,
  caption       VARCHAR(500)   NULL,
  poster_path   VARCHAR(500)   NULL,
  width         INT UNSIGNED   NULL,
  height        INT UNSIGNED   NULL,
  sort_order    SMALLINT       NOT NULL DEFAULT 0,
  image_data    MEDIUMBLOB     NULL,
  thumb_data    MEDIUMBLOB     NULL,
  mime_type     VARCHAR(100)   NULL,
  created_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_project (project_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Legacy gallery links (optional) ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_project_assets (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  asset_id   INT UNSIGNED NOT NULL,
  sort_order SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_project (project_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Cell comments ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_cell_comments (
  id          INT            NOT NULL AUTO_INCREMENT,
  project_id  INT            NOT NULL,
  cell_index  SMALLINT       NOT NULL,
  author      ENUM('admin','client') NOT NULL DEFAULT 'admin',
  body        TEXT           NOT NULL,
  created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_cell_comments (project_id, cell_index, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Fittings ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_fittings (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id  INT UNSIGNED NOT NULL,
  sort_order  SMALLINT     NOT NULL DEFAULT 0,
  notes       TEXT         NULL,
  image_data  MEDIUMBLOB   NULL,
  thumb_data  MEDIUMBLOB   NULL,
  mime_type   VARCHAR(100) NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_project (project_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS br_fitting_comments (
  id          INT            NOT NULL AUTO_INCREMENT,
  fitting_id  INT UNSIGNED   NOT NULL,
  author      ENUM('admin','client') NOT NULL DEFAULT 'admin',
  body        TEXT           NOT NULL,
  created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_fitting (fitting_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── App config (optional) ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS br_config (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  config_key  VARCHAR(100) NOT NULL,
  config_val  VARCHAR(255) NOT NULL,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO br_config (config_key, config_val) VALUES
  ('session_ttl_hours', '8'),
  ('upload_max_mb', '5');

-- ─── Analytics (standalone — NOT app_events) ─────────────────────────────────

CREATE TABLE IF NOT EXISTS br_events (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  app_name        VARCHAR(64)     NOT NULL DEFAULT 'BriefingsVault',
  timestamp       DATETIME        NOT NULL,
  event_type      VARCHAR(50)     NOT NULL,
  page_url        VARCHAR(2000)   NULL,
  session_id      VARCHAR(64)     NULL,
  ip_address      VARCHAR(45)     NULL,
  user_agent      TEXT            NULL,
  device_info     JSON            NULL,
  ip_geolocation  JSON            NULL,
  depth_percent   TINYINT         NULL,
  article_context VARCHAR(255)    NULL,
  page_title      VARCHAR(500)    NULL,
  referrer        VARCHAR(2000)   NULL,
  page_category   VARCHAR(50)     NULL,
  extra           JSON            NULL,
  PRIMARY KEY (id),
  KEY idx_timestamp (timestamp),
  KEY idx_event_type (event_type),
  KEY idx_page_url (page_url(255))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Dev seed (optional — remove in production bootstrap) ────────────────────

-- INSERT INTO br_projects (title, client_name, description)
-- VALUES ('Sample lookbook', 'Sample client', 'Bootstrap test project');
