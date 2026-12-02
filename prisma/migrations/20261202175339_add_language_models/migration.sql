-- CreateTable
CREATE TABLE "languages" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(64) NOT NULL,
    "native_title" VARCHAR(64) NOT NULL,
    "short_code" VARCHAR(8) NOT NULL,
    "is_rtl" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "languages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parts_of_speech" (
    "id" SERIAL NOT NULL,
    "language_id" INTEGER NOT NULL,
    "title" VARCHAR(64) NOT NULL,
    "short_title" VARCHAR(16),
    "description" TEXT,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "parts_of_speech_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "property_categories" (
    "id" SERIAL NOT NULL,
    "language_id" INTEGER NOT NULL,
    "title" VARCHAR(64) NOT NULL,
    "description" TEXT,
    "is_mutually_exclusive" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "property_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "properties" (
    "id" SERIAL NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "value" VARCHAR(64) NOT NULL,
    "description" TEXT,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pos_property_categories" (
    "part_of_speech_id" INTEGER NOT NULL,
    "property_category_id" INTEGER NOT NULL,

    CONSTRAINT "pos_property_categories_pkey" PRIMARY KEY ("part_of_speech_id","property_category_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "languages_title_key" ON "languages"("title");

-- CreateIndex
CREATE UNIQUE INDEX "languages_native_title_key" ON "languages"("native_title");

-- CreateIndex
CREATE UNIQUE INDEX "languages_short_code_key" ON "languages"("short_code");

-- CreateIndex
CREATE UNIQUE INDEX "parts_of_speech_language_id_title_key" ON "parts_of_speech"("language_id", "title");

-- CreateIndex
CREATE UNIQUE INDEX "property_categories_language_id_title_key" ON "property_categories"("language_id", "title");

-- AddForeignKey
ALTER TABLE "parts_of_speech" ADD CONSTRAINT "parts_of_speech_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property_categories" ADD CONSTRAINT "property_categories_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "property_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_property_categories" ADD CONSTRAINT "pos_property_categories_part_of_speech_id_fkey" FOREIGN KEY ("part_of_speech_id") REFERENCES "parts_of_speech"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_property_categories" ADD CONSTRAINT "pos_property_categories_property_category_id_fkey" FOREIGN KEY ("property_category_id") REFERENCES "property_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
