-- Additive: the trial stage switch (off) and its waitlist (QA #134).
-- Nothing is inserted: the storefront reads a missing settings row as off.
-- CreateTable
CREATE TABLE "trial_stage_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trial_stage_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "waitlist_entry" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsapp" TEXT,
    "enabledAt" TIMESTAMP(3),
    "enabledById" TEXT,
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_entry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_entry_email_key" ON "waitlist_entry"("email");

-- CreateIndex
CREATE INDEX "waitlist_entry_enabledAt_idx" ON "waitlist_entry"("enabledAt");

-- CreateIndex
CREATE INDEX "waitlist_entry_ipHash_createdAt_idx" ON "waitlist_entry"("ipHash", "createdAt");

-- CreateIndex
CREATE INDEX "waitlist_entry_enabledById_idx" ON "waitlist_entry"("enabledById");

-- AddForeignKey
ALTER TABLE "waitlist_entry" ADD CONSTRAINT "waitlist_entry_enabledById_fkey" FOREIGN KEY ("enabledById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Enabling matches the session email lowercased; Prisma cannot declare this.
ALTER TABLE "waitlist_entry" ADD CONSTRAINT "waitlist_entry_email_lowercase" CHECK ("email" = lower("email"));
