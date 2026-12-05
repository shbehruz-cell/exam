-- AlterTable
ALTER TABLE "permissions" ALTER COLUMN "description" SET DATA TYPE VARCHAR;

-- AlterTable
ALTER TABLE "roles" ALTER COLUMN "description" SET DATA TYPE VARCHAR;

-- CreateTable
CREATE TABLE "pronunciation_categories" (
    "id" SERIAL NOT NULL,
    "language_id" INTEGER NOT NULL,
    "title" VARCHAR(128) NOT NULL,
    "description" VARCHAR,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "pronunciation_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pronunciations" (
    "id" SERIAL NOT NULL,
    "word_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "value" VARCHAR(128) NOT NULL,
    "audio" VARCHAR(256),

    CONSTRAINT "pronunciations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pronunciation_categories_language_id_title_key" ON "pronunciation_categories"("language_id", "title");

-- AddForeignKey
ALTER TABLE "pronunciation_categories" ADD CONSTRAINT "pronunciation_categories_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pronunciations" ADD CONSTRAINT "pronunciations_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pronunciations" ADD CONSTRAINT "pronunciations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "pronunciation_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

