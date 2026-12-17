-- CreateEnum
CREATE TYPE "learningStatus" AS ENUM ('learning', 'learned');

-- CreateTable
CREATE TABLE "user_word_progress" (
    "user_id" INTEGER NOT NULL,
    "word_id" INTEGER NOT NULL,
    "status" "learningStatus" NOT NULL DEFAULT 'learning',
    "learned_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_word_progress_pkey" PRIMARY KEY ("user_id","word_id")
);

-- CreateTable
CREATE TABLE "search_history" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "dictionary_id" INTEGER NOT NULL,
    "query" VARCHAR(128) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "search_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_word_progress_user_id_learned_at_idx" ON "user_word_progress"("user_id", "learned_at");

-- CreateIndex
CREATE INDEX "search_history_user_id_created_at_idx" ON "search_history"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "search_history_dictionary_id_query_idx" ON "search_history"("dictionary_id", "query");

-- AddForeignKey
ALTER TABLE "user_word_progress" ADD CONSTRAINT "user_word_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_word_progress" ADD CONSTRAINT "user_word_progress_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "search_history" ADD CONSTRAINT "search_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "search_history" ADD CONSTRAINT "search_history_dictionary_id_fkey" FOREIGN KEY ("dictionary_id") REFERENCES "dictionaries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Permissions
INSERT INTO "permissions" ("resource", "action") VALUES
    ('word-progress', 'read'),
    ('word-progress', 'create'),
    ('word-progress', 'delete'),
    ('search-history', 'read'),
    ('search-history', 'create'),
    ('search-history', 'delete')
ON CONFLICT ("resource", "action") DO NOTHING;

INSERT INTO "role_permissions" ("role_id", "permission_id")
SELECT r."id", p."id"
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r."title" IN ('ADMIN', 'EDITOR', 'VIEWER')
  AND p."resource" IN ('word-progress', 'search-history')
ON CONFLICT DO NOTHING;
