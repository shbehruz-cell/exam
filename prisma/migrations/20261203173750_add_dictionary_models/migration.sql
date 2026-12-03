-- CreateEnum
CREATE TYPE "cefrLevel" AS ENUM ('a1', 'a2', 'b1', 'b2', 'c1', 'c2');

-- CreateTable
CREATE TABLE "dictionaries" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(128) NOT NULL,
    "description" VARCHAR,
    "source_language_id" INTEGER NOT NULL,
    "target_language_id" INTEGER NOT NULL,
    "word_count" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "dictionaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "words" (
    "id" SERIAL NOT NULL,
    "dictionary_id" INTEGER NOT NULL,
    "part_of_speech_id" INTEGER NOT NULL,
    "value" VARCHAR(128) NOT NULL,
    "normalized_value" VARCHAR(128) NOT NULL,

    CONSTRAINT "words_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meanings" (
    "id" SERIAL NOT NULL,
    "word_id" INTEGER NOT NULL,
    "short_value" VARCHAR(128),
    "value" VARCHAR NOT NULL,
    "normalized_value" VARCHAR,
    "notes" TEXT,
    "cefr_level" "cefrLevel",
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "meanings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "examples" (
    "id" SERIAL NOT NULL,
    "meaning_id" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "usage" VARCHAR NOT NULL,

    CONSTRAINT "examples_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "dictionaries" ADD CONSTRAINT "dictionaries_source_language_id_fkey" FOREIGN KEY ("source_language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dictionaries" ADD CONSTRAINT "dictionaries_target_language_id_fkey" FOREIGN KEY ("target_language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "words" ADD CONSTRAINT "words_dictionary_id_fkey" FOREIGN KEY ("dictionary_id") REFERENCES "dictionaries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "words" ADD CONSTRAINT "words_part_of_speech_id_fkey" FOREIGN KEY ("part_of_speech_id") REFERENCES "parts_of_speech"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meanings" ADD CONSTRAINT "meanings_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "examples" ADD CONSTRAINT "examples_meaning_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "meanings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

