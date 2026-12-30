import 'dotenv/config';
import pg from 'pg';

const globalForBootstrap = globalThis as unknown as {
  dbSchemaReady?: Promise<void>;
  dbSchemaUrl?: string;
};

const SCHEMA_STATEMENTS = [
  `CREATE SCHEMA IF NOT EXISTS "public"`,

  `CREATE TABLE IF NOT EXISTS "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE TABLE IF NOT EXISTS "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE TABLE IF NOT EXISTS "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE TABLE IF NOT EXISTS "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE TABLE IF NOT EXISTS "interview" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "contentType" TEXT,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "model" TEXT NOT NULL DEFAULT 'gemini-4-hydrogen',
    "messages" JSONB NOT NULL DEFAULT '[]',
    "transcriptMd" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "interview_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE TABLE IF NOT EXISTS "draft" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "interviewId" TEXT,
    "title" TEXT NOT NULL,
    "slug" TEXT,
    "voiceFile" TEXT,
    "writerAgentId" TEXT,
    "style" TEXT NOT NULL DEFAULT 'conversational',
    "includeHeadings" BOOLEAN NOT NULL DEFAULT true,
    "seoEnabled" BOOLEAN NOT NULL DEFAULT true,
    "language" TEXT NOT NULL DEFAULT 'en',
    "targetKeywords" TEXT,
    "frontmatterTemplate" TEXT,
    "content" TEXT NOT NULL DEFAULT '',
    "revisions" JSONB NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "exportedPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "draft_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE TABLE IF NOT EXISTS "writer_agent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "systemPrompt" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "writer_agent_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE TABLE IF NOT EXISTS "writer_config" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "selectedAgentId" TEXT,
    "model" TEXT NOT NULL DEFAULT 'gemini-4-hydrogen',
    "writingStyle" TEXT NOT NULL DEFAULT 'conversational',
    "includeHeadings" BOOLEAN NOT NULL DEFAULT true,
    "seoEnabled" BOOLEAN NOT NULL DEFAULT true,
    "language" TEXT NOT NULL DEFAULT 'en',
    "targetKeywords" TEXT,
    "frontmatterTemplate" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "writer_config_pkey" PRIMARY KEY ("id")
  )`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "user_email_key" ON "user"("email")`,
  `CREATE INDEX IF NOT EXISTS "session_userId_idx" ON "session"("userId")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "session_token_key" ON "session"("token")`,
  `CREATE INDEX IF NOT EXISTS "account_userId_idx" ON "account"("userId")`,
  `CREATE INDEX IF NOT EXISTS "verification_identifier_idx" ON "verification"("identifier")`,
  `CREATE INDEX IF NOT EXISTS "interview_userId_updatedAt_idx" ON "interview"("userId", "updatedAt")`,
  `CREATE INDEX IF NOT EXISTS "draft_userId_updatedAt_idx" ON "draft"("userId", "updatedAt")`,
  `CREATE INDEX IF NOT EXISTS "draft_interviewId_idx" ON "draft"("interviewId")`,
  `CREATE INDEX IF NOT EXISTS "writer_agent_userId_updatedAt_idx" ON "writer_agent"("userId", "updatedAt")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "writer_agent_userId_name_key" ON "writer_agent"("userId", "name")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "writer_config_userId_key" ON "writer_config"("userId")`,

  `DO $$ BEGIN
    ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`,

  `DO $$ BEGIN
    ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`,

  `DO $$ BEGIN
    ALTER TABLE "interview" ADD CONSTRAINT "interview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`,

  `DO $$ BEGIN
    ALTER TABLE "draft" ADD CONSTRAINT "draft_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`,

  `DO $$ BEGIN
    ALTER TABLE "draft" ADD CONSTRAINT "draft_interviewId_fkey" FOREIGN KEY ("interviewId") REFERENCES "interview"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`,

  `DO $$ BEGIN
    ALTER TABLE "writer_agent" ADD CONSTRAINT "writer_agent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`,

  `DO $$ BEGIN
    ALTER TABLE "writer_config" ADD CONSTRAINT "writer_config_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
];

async function runBootstrap(connectionString: string): Promise<void> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    for (const statement of SCHEMA_STATEMENTS) {
      await client.query(statement);
    }
  } finally {
    await client.end().catch(() => {});
  }
}

/**
 * Ensures all tables, indexes, and foreign keys defined in prisma/schema.prisma
 * exist on the active DATABASE_URL (idempotent and safe for empty databases).
 */
export function ensureDatabaseSchema(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return Promise.reject(new Error('DATABASE_URL environment variable is not set.'));
  }

  if (
    globalForBootstrap.dbSchemaReady &&
    globalForBootstrap.dbSchemaUrl === connectionString
  ) {
    return globalForBootstrap.dbSchemaReady;
  }

  globalForBootstrap.dbSchemaUrl = connectionString;
  const promise = runBootstrap(connectionString).catch((err) => {
    // Allow retries if initialization failed due to a transient network error.
    if (globalForBootstrap.dbSchemaReady === promise) {
      globalForBootstrap.dbSchemaReady = undefined;
      globalForBootstrap.dbSchemaUrl = undefined;
    }
    throw err;
  });

  globalForBootstrap.dbSchemaReady = promise;
  return promise;
}
