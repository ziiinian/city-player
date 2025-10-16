-- Create enum types
CREATE TYPE "EventStatus" AS ENUM ('ACTIVE', 'ENDED');
CREATE TYPE "CommentStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- Create events table
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "details" TEXT,
    "start_time" TIMESTAMP(3) NOT NULL,
    "end_time" TIMESTAMP(3),
    "location" TEXT NOT NULL,
    "cover_image" TEXT,
    "capacity" INTEGER NOT NULL DEFAULT 10,
    "deposit_cents" INTEGER NOT NULL DEFAULT 0,
    "enroll_fee_cents" INTEGER NOT NULL DEFAULT 0,
    "price_note" TEXT,
    "notes" TEXT,
    "wechat_qr" TEXT,
    "status" "EventStatus" NOT NULL DEFAULT 'ACTIVE',
    "summary" TEXT,
    "color_scheme" TEXT NOT NULL DEFAULT 'lemon-sky',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- Create album_photos table
CREATE TABLE "album_photos" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "caption" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "album_photos_pkey" PRIMARY KEY ("id")
);

-- Create comments table
CREATE TABLE "comments" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "image_url" TEXT,
    "status" "CommentStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

-- Create wishes table
CREATE TABLE "wishes" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "author_avatar" TEXT,
    "category" TEXT NOT NULL DEFAULT 'general',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wishes_pkey" PRIMARY KEY ("id")
);

-- Create polls table
CREATE TABLE "polls" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "option1" TEXT NOT NULL,
    "option2" TEXT NOT NULL,
    "option3" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "polls_pkey" PRIMARY KEY ("id")
);

-- Create votes table
CREATE TABLE "votes" (
    "id" TEXT NOT NULL,
    "poll_id" TEXT NOT NULL,
    "selected_option" INTEGER NOT NULL,
    "voter_ip" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "votes_pkey" PRIMARY KEY ("id")
);

-- Create audits table
CREATE TABLE "audits" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audits_pkey" PRIMARY KEY ("id")
);

-- Add foreign key constraints
ALTER TABLE "album_photos" ADD CONSTRAINT "album_photos_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "comments" ADD CONSTRAINT "comments_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "votes" ADD CONSTRAINT "votes_poll_id_fkey" FOREIGN KEY ("poll_id") REFERENCES "polls"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add unique constraints
ALTER TABLE "votes" ADD CONSTRAINT "votes_poll_id_voter_ip_key" UNIQUE ("poll_id", "voter_ip");

-- Grant permissions to anon and authenticated roles
GRANT SELECT ON "events" TO anon;
GRANT SELECT ON "album_photos" TO anon;
GRANT SELECT ON "comments" TO anon;
GRANT SELECT ON "wishes" TO anon;
GRANT SELECT ON "polls" TO anon;
GRANT SELECT ON "votes" TO anon;
GRANT SELECT ON "audits" TO anon;

GRANT ALL PRIVILEGES ON "events" TO authenticated;
GRANT ALL PRIVILEGES ON "album_photos" TO authenticated;
GRANT ALL PRIVILEGES ON "comments" TO authenticated;
GRANT ALL PRIVILEGES ON "wishes" TO authenticated;
GRANT ALL PRIVILEGES ON "polls" TO authenticated;
GRANT ALL PRIVILEGES ON "votes" TO authenticated;
GRANT ALL PRIVILEGES ON "audits" TO authenticated;