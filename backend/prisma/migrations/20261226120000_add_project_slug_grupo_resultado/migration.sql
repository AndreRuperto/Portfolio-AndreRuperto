-- Identificador, grupo e linha de resultado gravados no projeto (banca de 26/12/2026).
-- Antes, o site decidia logo, capa, papel e links por regex sobre o título. Só acrescenta colunas opcionais:
-- o código antigo segue funcionando, e projeto sem slug cai na regra antiga pelo título.
ALTER TABLE "Project" ADD COLUMN "slug" TEXT;
ALTER TABLE "Project" ADD COLUMN "grupo" TEXT;
ALTER TABLE "Project" ADD COLUMN "resultado" TEXT;

UPDATE "Project" SET "slug" = 'clareza-no-voto',      "grupo" = 'pessoais' WHERE "title" ILIKE 'Clareza no Voto%';
UPDATE "Project" SET "slug" = 'sistema-interno',      "grupo" = 'trabalho' WHERE "title" ILIKE 'Sistema interno%';
UPDATE "Project" SET "slug" = 'truco',                "grupo" = 'pessoais' WHERE "title" ILIKE 'Truco%';
UPDATE "Project" SET "slug" = 'agregador-de-vagas',   "grupo" = 'pessoais' WHERE "title" ILIKE 'Agregador de Vagas%';
UPDATE "Project" SET "slug" = 'voa-ai',               "grupo" = 'pessoais' WHERE "title" ILIKE 'Voa A%';
UPDATE "Project" SET "slug" = 'alice',                "grupo" = 'trabalho' WHERE "title" ILIKE '%Alice%';
UPDATE "Project" SET "slug" = 'credenciamento-pncp',  "grupo" = 'trabalho' WHERE "title" ILIKE '%Credenciamento%';
UPDATE "Project" SET "slug" = 'databola',             "grupo" = 'pessoais' WHERE "title" ILIKE 'DataBola%';
UPDATE "Project" SET "slug" = 'painel-de-resultados', "grupo" = 'pessoais' WHERE "title" ILIKE 'Painel de Resultados%';
UPDATE "Project" SET "slug" = 'documentacao-api',     "grupo" = 'trabalho' WHERE "title" ILIKE 'Documentação API%';
UPDATE "Project" SET "slug" = 'genetica',             "grupo" = 'pessoais' WHERE "title" ILIKE 'Genética%';
UPDATE "Project" SET "slug" = 'mangueira-peixoto',    "grupo" = 'clientes' WHERE "title" ILIKE 'Mangueira%';
UPDATE "Project" SET "slug" = 'blue-mais',            "grupo" = 'clientes' WHERE "title" ILIKE 'Blue Mais%';
UPDATE "Project" SET "slug" = 'controle-financeiro',  "grupo" = 'pessoais' WHERE "title" ILIKE '%Controle Financeiro%';
UPDATE "Project" SET "slug" = 'triagegeist',          "grupo" = 'pessoais' WHERE "title" ILIKE 'Triagegeist%';
UPDATE "Project" SET "slug" = 'pac-man',              "grupo" = 'pessoais' WHERE "title" ILIKE '%Pac-Man%';
UPDATE "Project" SET "slug" = 'cronomapa',            "grupo" = 'pessoais' WHERE "title" ILIKE 'Cronomapa%';
UPDATE "Project" SET "slug" = 'good-cities',          "grupo" = 'pessoais' WHERE "title" ILIKE 'Good Cities%';
UPDATE "Project" SET "slug" = 'cobra-o-l',            "grupo" = 'pessoais' WHERE "title" ILIKE 'Cobra o L%';
UPDATE "Project" SET "slug" = 'capi3d',               "grupo" = 'pessoais' WHERE "title" ILIKE 'Capi3D%';
UPDATE "Project" SET "slug" = 'segundo-cerebro',      "grupo" = 'pessoais' WHERE "title" ILIKE 'Segundo c%rebro%';

-- Linha de resultado dos destaques: os mesmos fatos dos estudos de caso e dos cards.
UPDATE "Project" SET "resultado" = 'De 469 parlamentares com gasto total negativo a nenhum total anual negativo na amostra de 40 deputados.' WHERE "slug" = 'clareza-no-voto';
UPDATE "Project" SET "resultado" = 'Usado por cerca de 100 pessoas; os KPIs passaram de cargas de 30 min a 1 h para 2 min (depois 10).' WHERE "slug" = 'sistema-interno';
UPDATE "Project" SET "resultado" = 'No ar, jogável com bots ou em mesa privada, com mais de 1.200 testes automatizados.' WHERE "slug" = 'truco';
UPDATE "Project" SET "resultado" = '27 fontes de vagas, 9.224 vagas na base em 14/12/2026 e 656 testes em Python.' WHERE "slug" = 'agregador-de-vagas';

CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");
