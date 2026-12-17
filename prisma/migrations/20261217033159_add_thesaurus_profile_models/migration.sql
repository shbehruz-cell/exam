-- CreateEnum
CREATE TYPE "thesaurusRelationType" AS ENUM ('synonym', 'antonym', 'hyponym', 'hypernym', 'related');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "meaning_relations" (
    "id" SERIAL NOT NULL,
    "meaning_id" INTEGER NOT NULL,
    "related_word_id" INTEGER NOT NULL,
    "type" "thesaurusRelationType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meaning_relations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_settings" (
    "user_id" INTEGER NOT NULL,
    "default_dictionary_id" INTEGER,
    "pronunciation" VARCHAR(32),
    "daily_goal" INTEGER NOT NULL DEFAULT 20,
    "password_changed_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "password_reset_requests" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "is_resolved" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "password_reset_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meaning_relations_meaning_id_related_word_id_type_key" ON "meaning_relations"("meaning_id", "related_word_id", "type");

-- CreateIndex
CREATE INDEX "password_reset_requests_user_id_is_resolved_idx" ON "password_reset_requests"("user_id", "is_resolved");

-- AddForeignKey
ALTER TABLE "meaning_relations" ADD CONSTRAINT "meaning_relations_meaning_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "meanings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meaning_relations" ADD CONSTRAINT "meaning_relations_related_word_id_fkey" FOREIGN KEY ("related_word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_default_dictionary_id_fkey" FOREIGN KEY ("default_dictionary_id") REFERENCES "dictionaries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_requests" ADD CONSTRAINT "password_reset_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Permissions
INSERT INTO "permissions" ("resource", "action") VALUES
    ('meaning-relations', 'read'),
    ('meaning-relations', 'create'),
    ('meaning-relations', 'update'),
    ('meaning-relations', 'delete'),
    ('profile', 'read'),
    ('profile', 'update'),
    ('password-requests', 'create'),
    ('password-requests', 'read'),
    ('password-requests', 'update')
ON CONFLICT ("resource", "action") DO NOTHING;

INSERT INTO "role_permissions" ("role_id", "permission_id")
SELECT r."id", p."id"
FROM "roles" r
CROSS JOIN "permissions" p
WHERE (r."title" IN ('ADMIN', 'EDITOR', 'VIEWER') AND (p."resource", p."action") IN (('meaning-relations', 'read'), ('profile', 'read'), ('profile', 'update'), ('password-requests', 'create')))
   OR (r."title" IN ('ADMIN', 'EDITOR') AND p."resource" = 'meaning-relations')
   OR (r."title" = 'ADMIN' AND p."resource" = 'password-requests')
ON CONFLICT DO NOTHING;
