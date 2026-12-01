-- Reversão de 2026-11-30_pessoas_id_estrangeiro.sql (os documentos estrangeiros gravados se perdem)
ALTER TABLE cad_pessoas DROP COLUMN id_estrangeiro;
