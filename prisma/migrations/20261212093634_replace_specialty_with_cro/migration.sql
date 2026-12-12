
-- Renomeia a coluna sem perder os dados existentes.
ALTER TABLE "Professional"
RENAME COLUMN "specialty" TO "cro";

-- Atribui CROs fictícios aos profissionais já cadastrados.
WITH numbered AS (
    SELECT
        "id",
        ROW_NUMBER() OVER (ORDER BY "createdAt", "id") AS rn
    FROM "Professional"
)
UPDATE "Professional" AS p
SET "cro" = 'CRO-SP ' || LPAD(numbered.rn::TEXT, 6, '0')
FROM numbered
WHERE p."id" = numbered."id";