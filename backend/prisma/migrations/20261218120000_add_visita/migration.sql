-- Painel de visitas do admin (18/12/2026).
-- O quê: tabela "Visita", uma linha por página aberta ou clique importante no site.
-- Por quê: saber de onde as pessoas vêm e o que abrem, sem script de terceiro.
-- Privacidade: não guarda IP, user-agent, cookie nem identificador de pessoa.
-- Ordem: banco antes do código. O código antigo não conhece a tabela e segue igual.
-- Volta: DROP TABLE "Visita"; perde o histórico de visitas.

-- CreateTable
CREATE TABLE "Visita" (
    "id" SERIAL NOT NULL,
    "tipo" TEXT NOT NULL,
    "caminho" TEXT NOT NULL,
    "alvo" TEXT,
    "origem" TEXT,
    "entrada" BOOLEAN NOT NULL DEFAULT false,
    "celular" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Visita_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Visita_createdAt_idx" ON "Visita"("createdAt");
