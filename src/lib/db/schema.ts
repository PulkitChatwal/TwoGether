import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

/* ────────────────────────────────────────────────────────────
 * Auth.js core tables
 * Column names match what @auth/drizzle-adapter expects. We use
 * JWT sessions (see src/auth.config.ts), so `sessions` is unused at
 * runtime but kept so we can switch to DB sessions without a rewrite.
 * ──────────────────────────────────────────────────────────── */

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ],
);

export const sessions = pgTable("session", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_token",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })],
);

/* ────────────────────────────────────────────────────────────
 * TwoGether domain tables
 * ──────────────────────────────────────────────────────────── */

export const memberRole = pgEnum("member_role", ["owner", "member"]);

/** A persistent, named couple/group room. */
export const rooms = pgTable(
  "room",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    // Short, URL-safe id used in /room/[slug]. Unguessable.
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    maxParticipants: integer("max_participants").notNull().default(6),
    // One-time per-room consent for the couple-screenshot feature (Phase 8).
    screenshotConsent: boolean("screenshot_consent").notNull().default(false),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    // Bumped whenever someone joins; drives TTL cleanup (Phase 9).
    lastActiveAt: timestamp("last_active_at", { mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (room) => [
    // Brief: rooms hold 2–6 participants.
    check(
      "room_max_participants_range",
      sql`${room.maxParticipants} between 2 and 6`,
    ),
  ],
);

/** Persistent membership so people can rejoin a room they belong to. */
export const roomMembers = pgTable(
  "room_member",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    roomId: text("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: memberRole("role").notNull().default("member"),
    joinedAt: timestamp("joined_at", { mode: "date" }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { mode: "date" }),
  },
  (m) => [unique("room_member_unique").on(m.roomId, m.userId)],
);

/** Shareable invite links with expiry + optional max-use count. */
export const invites = pgTable("invite", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  // The secret token embedded in the invite URL.
  token: text("token").notNull().unique(),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // Default 24h — set by the app when creating.
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  maxUses: integer("max_uses"), // null = unlimited (until expiry)
  useCount: integer("use_count").notNull().default(0),
  revoked: boolean("revoked").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

/** Couple-screenshot "memories" stored in R2 (Phase 7). */
export const screenshots = pgTable("screenshot", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  // Keep the memory even if the capturer later deletes their account.
  createdBy: text("created_by").references(() => users.id, {
    onDelete: "set null",
  }),
  storageKey: text("storage_key").notNull(), // R2 object key
  url: text("url").notNull(), // public/served URL
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

/* ────────────────────────────────────────────────────────────
 * Relations (for drizzle's relational query API)
 * ──────────────────────────────────────────────────────────── */

export const usersRelations = relations(users, ({ many }) => ({
  ownedRooms: many(rooms),
  memberships: many(roomMembers),
}));

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  owner: one(users, { fields: [rooms.ownerId], references: [users.id] }),
  members: many(roomMembers),
  invites: many(invites),
  screenshots: many(screenshots),
}));

export const roomMembersRelations = relations(roomMembers, ({ one }) => ({
  room: one(rooms, { fields: [roomMembers.roomId], references: [rooms.id] }),
  user: one(users, { fields: [roomMembers.userId], references: [users.id] }),
}));

export const invitesRelations = relations(invites, ({ one }) => ({
  room: one(rooms, { fields: [invites.roomId], references: [rooms.id] }),
  creator: one(users, { fields: [invites.createdBy], references: [users.id] }),
}));

export const screenshotsRelations = relations(screenshots, ({ one }) => ({
  room: one(rooms, { fields: [screenshots.roomId], references: [rooms.id] }),
  creator: one(users, {
    fields: [screenshots.createdBy],
    references: [users.id],
  }),
}));

/* Inferred types for use across the app. */
export type Room = typeof rooms.$inferSelect;
export type NewRoom = typeof rooms.$inferInsert;
export type Invite = typeof invites.$inferSelect;
export type RoomMember = typeof roomMembers.$inferSelect;
export type Screenshot = typeof screenshots.$inferSelect;
