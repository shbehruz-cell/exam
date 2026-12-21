-- CreateEnum
CREATE TYPE "gameType" AS ENUM ('quiz', 'match', 'spelling');

-- CreateTable
CREATE TABLE "game_results" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "dictionary_id" INTEGER NOT NULL,
    "game" "gameType" NOT NULL,
    "score" INTEGER NOT NULL,
    "correct" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "game_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "game_results_user_id_game_score_idx" ON "game_results"("user_id", "game", "score");

-- AddForeignKey
ALTER TABLE "game_results" ADD CONSTRAINT "game_results_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_results" ADD CONSTRAINT "game_results_dictionary_id_fkey" FOREIGN KEY ("dictionary_id") REFERENCES "dictionaries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Permissions
INSERT INTO "permissions" ("resource", "action") VALUES
    ('games', 'read'),
    ('games', 'create')
ON CONFLICT ("resource", "action") DO NOTHING;

INSERT INTO "role_permissions" ("role_id", "permission_id")
SELECT r."id", p."id"
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r."title" IN ('ADMIN', 'EDITOR', 'VIEWER')
  AND p."resource" = 'games'
ON CONFLICT DO NOTHING;
