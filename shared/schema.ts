import { sql } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  boolean, 
  timestamp, 
  json, 
  integer, 
  uuid,
  pgEnum
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
import { z } from "zod";

// Enums
export const workspaceTypeEnum = pgEnum('workspace_type', ['headquarters', 'branch', 'subsidiary']);
export const userRoleEnum = pgEnum('user_role', ['owner', 'admin', 'manager', 'user']);
export const languageEnum = pgEnum('language', ['pt', 'en', 'es']);
export const leadStatusEnum = pgEnum('lead_status', ['new', 'contacted', 'qualified', 'converted', 'lost']);

// Companies Table (Multi-tenant root)
export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  customDomain: text("custom_domain").unique(),
  brandSettings: json("brand_settings").default({}).notNull(),
  logoUrl: text("logo_url"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Workspaces Table (Branches/Subsidiaries)
export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  location: text("location"),
  type: workspaceTypeEnum("type").notNull(),
  settings: json("settings").default({}).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Profiles Table (Users)
export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").references(() => workspaces.id, { onDelete: 'set null' }),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: 'cascade' }),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name"),
  avatarUrl: text("avatar_url"),
  role: userRoleEnum("role").default('user').notNull(),
  language: languageEnum("language").default('pt').notNull(),
  preferences: json("preferences").default({}).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Card Templates Table
export const cardTemplates = pgTable("card_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  structure: json("structure").notNull(),
  previewUrl: text("preview_url"),
  isPublic: boolean("is_public").default(true).notNull(),
  companyId: uuid("company_id").references(() => companies.id, { onDelete: 'set null' }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Digital Cards Table
export const digitalCards = pgTable("digital_cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  workspaceId: uuid("workspace_id").references(() => workspaces.id, { onDelete: 'set null' }),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: 'cascade' }),
  templateId: uuid("template_id").notNull().references(() => cardTemplates.id),
  profileData: json("profile_data").notNull(),
  designConfig: json("design_config").notNull(),
  customUrl: text("custom_url").unique(),
  nfcId: text("nfc_id").unique(),
  isActive: boolean("is_active").default(true).notNull(),
  language: languageEnum("language").default('pt').notNull(),
  viewCount: integer("view_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Card Analytics Table
export const cardAnalytics = pgTable("card_analytics", {
  id: uuid("id").primaryKey().defaultRandom(),
  cardId: uuid("card_id").notNull().references(() => digitalCards.id, { onDelete: 'cascade' }),
  eventType: text("event_type").notNull(),
  visitorData: json("visitor_data").default({}).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  referrer: text("referrer"),
  location: json("location"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Leads Table
export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  cardId: uuid("card_id").notNull().references(() => digitalCards.id, { onDelete: 'cascade' }),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: 'cascade' }),
  name: text("name"),
  email: text("email"),
  phone: text("phone"),
  message: text("message"),
  formData: json("form_data").default({}).notNull(),
  aiQualification: json("ai_qualification").default({}).notNull(),
  score: integer("score"),
  status: leadStatusEnum("status").default('new').notNull(),
  capturedAt: timestamp("captured_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Relations
export const companiesRelations = relations(companies, ({ many }) => ({
  workspaces: many(workspaces),
  profiles: many(profiles),
  digitalCards: many(digitalCards),
  leads: many(leads),
  templates: many(cardTemplates),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  company: one(companies, {
    fields: [workspaces.companyId],
    references: [companies.id],
  }),
  profiles: many(profiles),
  digitalCards: many(digitalCards),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  company: one(companies, {
    fields: [profiles.companyId],
    references: [companies.id],
  }),
  workspace: one(workspaces, {
    fields: [profiles.workspaceId],
    references: [workspaces.id],
  }),
  digitalCards: many(digitalCards),
}));

export const cardTemplatesRelations = relations(cardTemplates, ({ one, many }) => ({
  company: one(companies, {
    fields: [cardTemplates.companyId],
    references: [companies.id],
  }),
  digitalCards: many(digitalCards),
}));

export const digitalCardsRelations = relations(digitalCards, ({ one, many }) => ({
  user: one(profiles, {
    fields: [digitalCards.userId],
    references: [profiles.id],
  }),
  workspace: one(workspaces, {
    fields: [digitalCards.workspaceId],
    references: [workspaces.id],
  }),
  company: one(companies, {
    fields: [digitalCards.companyId],
    references: [companies.id],
  }),
  template: one(cardTemplates, {
    fields: [digitalCards.templateId],
    references: [cardTemplates.id],
  }),
  analytics: many(cardAnalytics),
  leads: many(leads),
}));

export const cardAnalyticsRelations = relations(cardAnalytics, ({ one }) => ({
  card: one(digitalCards, {
    fields: [cardAnalytics.cardId],
    references: [digitalCards.id],
  }),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  card: one(digitalCards, {
    fields: [leads.cardId],
    references: [digitalCards.id],
  }),
  company: one(companies, {
    fields: [leads.companyId],
    references: [companies.id],
  }),
}));

// Insert Schemas
export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWorkspaceSchema = createInsertSchema(workspaces).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCardTemplateSchema = createInsertSchema(cardTemplates).omit({
  id: true,
  createdAt: true,
});

export const insertDigitalCardSchema = createInsertSchema(digitalCards).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  viewCount: true,
});

export const insertCardAnalyticSchema = createInsertSchema(cardAnalytics).omit({
  id: true,
  timestamp: true,
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  capturedAt: true,
  updatedAt: true,
});

// Types
export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;

export type Workspace = typeof workspaces.$inferSelect;
export type InsertWorkspace = z.infer<typeof insertWorkspaceSchema>;

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type CardTemplate = typeof cardTemplates.$inferSelect;
export type InsertCardTemplate = z.infer<typeof insertCardTemplateSchema>;

export type DigitalCard = typeof digitalCards.$inferSelect;
export type InsertDigitalCard = z.infer<typeof insertDigitalCardSchema>;

export type CardAnalytic = typeof cardAnalytics.$inferSelect;
export type InsertCardAnalytic = z.infer<typeof insertCardAnalyticSchema>;

export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

export const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  fullName: z.string().min(2, "Nome completo é obrigatório"),
  companyName: z.string().min(2, "Nome da empresa é obrigatório"),
  language: z.enum(['pt', 'en', 'es']).default('pt'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
