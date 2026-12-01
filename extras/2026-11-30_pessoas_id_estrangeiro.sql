-- PAF-NFC-e de SC (Ato DIAT 54/2026, Requisito IV, II, a): consumidor pessoa natural identificado por documento
-- estrangeiro (passaporte etc.) sai em NFC-e com <idEstrangeiro> no lugar do CPF. Só para pessoa física sem CPF;
-- 5 a 20 caracteres (letras maiúsculas, números, ponto, barra e hífen), como o campo da NF-e.
-- Gravado pelo cadastro de pessoas do erp-vendas; a nota (server/notas.ts, docDe) usa quando não há CPF/CNPJ.

ALTER TABLE cad_pessoas ADD COLUMN id_estrangeiro VARCHAR(20) NULL DEFAULT NULL
  COMMENT 'Documento estrangeiro (idEstrangeiro da NF-e/NFC-e), só pessoa física sem CPF' AFTER cpf_cnpj;
