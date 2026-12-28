-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "email_verified_at" DATETIME,
    "email_verification_token_hash" TEXT,
    "email_verification_expires_at" DATETIME
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "bio" TEXT,
    "avatar_url" TEXT,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "favorite_item_id" TEXT,
    "onboarded_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "profiles_favorite_item_id_fkey" FOREIGN KEY ("favorite_item_id") REFERENCES "collection_items" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "profile_styles" (
    "profile_id" TEXT NOT NULL,
    "style_id" TEXT NOT NULL,

    PRIMARY KEY ("profile_id", "style_id"),
    CONSTRAINT "profile_styles_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "profile_styles_style_id_fkey" FOREIGN KEY ("style_id") REFERENCES "styles" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "profile_artists" (
    "profile_id" TEXT NOT NULL,
    "artist_id" TEXT NOT NULL,

    PRIMARY KEY ("profile_id", "artist_id"),
    CONSTRAINT "profile_artists_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "profile_artists_artist_id_fkey" FOREIGN KEY ("artist_id") REFERENCES "artists" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "artists" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "discogs_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "sort_name" TEXT NOT NULL,
    "article_form" TEXT NOT NULL,
    "active_from" INTEGER,
    "active_to" INTEGER,
    "image_url" TEXT
);

-- CreateTable
CREATE TABLE "albums" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "sort_title" TEXT NOT NULL,
    "release_year" INTEGER,
    "label" TEXT,
    "cover_url" TEXT,
    "is_compilation" BOOLEAN NOT NULL DEFAULT false,
    "discogs_release_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "tracks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "album_id" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "duration" TEXT,
    "sort_order" INTEGER NOT NULL,
    CONSTRAINT "tracks_album_id_fkey" FOREIGN KEY ("album_id") REFERENCES "albums" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "album_artists" (
    "album_id" TEXT NOT NULL,
    "artist_id" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'principal',
    "position" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("album_id", "artist_id"),
    CONSTRAINT "album_artists_album_id_fkey" FOREIGN KEY ("album_id") REFERENCES "albums" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "album_artists_artist_id_fkey" FOREIGN KEY ("artist_id") REFERENCES "artists" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "styles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "album_styles" (
    "album_id" TEXT NOT NULL,
    "style_id" TEXT NOT NULL,

    PRIMARY KEY ("album_id", "style_id"),
    CONSTRAINT "album_styles_album_id_fkey" FOREIGN KEY ("album_id") REFERENCES "albums" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "album_styles_style_id_fkey" FOREIGN KEY ("style_id") REFERENCES "styles" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "series" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "series_albums" (
    "series_id" TEXT NOT NULL,
    "album_id" TEXT NOT NULL,
    "volume" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("series_id", "album_id"),
    CONSTRAINT "series_albums_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "series" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "series_albums_album_id_fkey" FOREIGN KEY ("album_id") REFERENCES "albums" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "collection_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "owner_id" TEXT NOT NULL,
    "album_id" TEXT NOT NULL,
    "condition" TEXT,
    "notes" TEXT,
    "acquired_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "collection_items_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "profiles" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "collection_items_album_id_fkey" FOREIGN KEY ("album_id") REFERENCES "albums" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_verification_token_hash_key" ON "users"("email_verification_token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_username_key" ON "profiles"("username");

-- CreateIndex
CREATE INDEX "profile_styles_style_id_idx" ON "profile_styles"("style_id");

-- CreateIndex
CREATE INDEX "profile_artists_artist_id_idx" ON "profile_artists"("artist_id");

-- CreateIndex
CREATE UNIQUE INDEX "artists_discogs_id_key" ON "artists"("discogs_id");

-- CreateIndex
CREATE INDEX "artists_sort_name_idx" ON "artists"("sort_name");

-- CreateIndex
CREATE UNIQUE INDEX "albums_discogs_release_id_key" ON "albums"("discogs_release_id");

-- CreateIndex
CREATE INDEX "albums_sort_title_idx" ON "albums"("sort_title");

-- CreateIndex
CREATE INDEX "albums_label_idx" ON "albums"("label");

-- CreateIndex
CREATE INDEX "albums_release_year_idx" ON "albums"("release_year");

-- CreateIndex
CREATE INDEX "tracks_album_id_sort_order_idx" ON "tracks"("album_id", "sort_order");

-- CreateIndex
CREATE INDEX "album_artists_artist_id_idx" ON "album_artists"("artist_id");

-- CreateIndex
CREATE UNIQUE INDEX "styles_slug_key" ON "styles"("slug");

-- CreateIndex
CREATE INDEX "album_styles_style_id_idx" ON "album_styles"("style_id");

-- CreateIndex
CREATE INDEX "series_albums_album_id_idx" ON "series_albums"("album_id");

-- CreateIndex
CREATE INDEX "collection_items_owner_id_created_at_idx" ON "collection_items"("owner_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "collection_items_owner_id_album_id_key" ON "collection_items"("owner_id", "album_id");
