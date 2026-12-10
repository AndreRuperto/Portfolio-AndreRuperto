-- Card como rascunho oculto (10/12/2026).
-- O quê: coluna "published" em "Project", booleana, padrão true.
-- Por quê: o MCP dos cards cria o card como rascunho; ele só aparece no site depois de conferido e publicado.
-- Substitui: nada. Os cards que já existem ficam publicados (o padrão preenche as linhas atuais).
-- Ordem: banco antes do código. O código antigo ignora a coluna e, ao criar, grava o padrão (true).
-- No Postgres 11+, ADD COLUMN com padrão constante não reescreve a tabela.
-- Volta: ALTER TABLE "Project" DROP COLUMN "published"; perde só quais cards eram rascunho.

-- AlterTable
ALTER TABLE "Project" ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT true;
