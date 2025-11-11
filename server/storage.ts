// Reference: javascript_database blueprint
import { eq, desc, and, sql } from "drizzle-orm";
import { db } from "./db";
import {
  companies,
  workspaces,
  profiles,
  digitalCards,
  cardTemplates,
  leads,
  cardAnalytics,
  type Company,
  type InsertCompany,
  type Workspace,
  type InsertWorkspace,
  type Profile,
  type InsertProfile,
  type DigitalCard,
  type InsertDigitalCard,
  type CardTemplate,
  type InsertCardTemplate,
  type Lead,
  type InsertLead,
  type CardAnalytic,
  type InsertCardAnalytic,
} from "@shared/schema";
import * as crypto from "crypto";

export interface IStorage {
  // Companies
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, data: Partial<InsertCompany>): Promise<Company | undefined>;

  // Workspaces
  getWorkspacesByCompany(companyId: string): Promise<Workspace[]>;
  createWorkspace(workspace: InsertWorkspace): Promise<Workspace>;
  getWorkspace(id: string): Promise<Workspace | undefined>;

  // Profiles/Users
  getProfile(id: string): Promise<Profile | undefined>;
  getProfileByEmail(email: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(id: string, data: Partial<InsertProfile>): Promise<Profile | undefined>;
  getProfilesByCompany(companyId: string): Promise<Profile[]>;

  // Digital Cards
  getDigitalCard(id: string): Promise<DigitalCard | undefined>;
  getDigitalCardByUrl(customUrl: string): Promise<DigitalCard | undefined>;
  getDigitalCardsByUser(userId: string): Promise<DigitalCard[]>;
  getDigitalCardsByCompany(companyId: string): Promise<DigitalCard[]>;
  createDigitalCard(card: InsertDigitalCard): Promise<DigitalCard>;
  updateDigitalCard(id: string, data: Partial<InsertDigitalCard>): Promise<DigitalCard | undefined>;
  deleteDigitalCard(id: string): Promise<boolean>;
  incrementCardViews(cardId: string): Promise<void>;

  // Card Templates
  getCardTemplates(companyId?: string): Promise<CardTemplate[]>;
  createCardTemplate(template: InsertCardTemplate): Promise<CardTemplate>;

  // Leads
  getLead(id: string): Promise<Lead | undefined>;
  getLeadsByCard(cardId: string): Promise<Lead[]>;
  getLeadsByCompany(companyId: string): Promise<Lead[]>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined>;

  // Analytics
  createAnalytic(analytic: InsertCardAnalytic): Promise<CardAnalytic>;
  getAnalyticsByCard(cardId: string, limit?: number): Promise<CardAnalytic[]>;
  getAnalyticsByCompany(companyId: string, startDate?: Date): Promise<CardAnalytic[]>;
}

export class DatabaseStorage implements IStorage {
  // Companies
  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const [company] = await db.insert(companies).values(insertCompany).returning();
    return company;
  }

  async updateCompany(id: string, data: Partial<InsertCompany>): Promise<Company | undefined> {
    const [updated] = await db
      .update(companies)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(companies.id, id))
      .returning();
    return updated;
  }

  // Workspaces
  async getWorkspacesByCompany(companyId: string): Promise<Workspace[]> {
    return await db.select().from(workspaces).where(eq(workspaces.companyId, companyId));
  }

  async createWorkspace(insertWorkspace: InsertWorkspace): Promise<Workspace> {
    const [workspace] = await db.insert(workspaces).values(insertWorkspace).returning();
    return workspace;
  }

  async getWorkspace(id: string): Promise<Workspace | undefined> {
    const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, id));
    return workspace;
  }

  // Profiles
  async getProfile(id: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, id));
    return profile;
  }

  async getProfileByEmail(email: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.email, email));
    return profile;
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const [profile] = await db.insert(profiles).values(insertProfile).returning();
    return profile;
  }

  async updateProfile(id: string, data: Partial<InsertProfile>): Promise<Profile | undefined> {
    const [updated] = await db
      .update(profiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(profiles.id, id))
      .returning();
    return updated;
  }

  async getProfilesByCompany(companyId: string): Promise<Profile[]> {
    return await db.select().from(profiles).where(eq(profiles.companyId, companyId));
  }

  // Digital Cards
  async getDigitalCard(id: string): Promise<DigitalCard | undefined> {
    const [card] = await db.select().from(digitalCards).where(eq(digitalCards.id, id));
    return card;
  }

  async getDigitalCardByUrl(customUrl: string): Promise<DigitalCard | undefined> {
    const [card] = await db.select().from(digitalCards).where(eq(digitalCards.customUrl, customUrl));
    return card;
  }

  async getDigitalCardsByUser(userId: string): Promise<DigitalCard[]> {
    return await db
      .select()
      .from(digitalCards)
      .where(eq(digitalCards.userId, userId))
      .orderBy(desc(digitalCards.createdAt));
  }

  async getDigitalCardsByCompany(companyId: string): Promise<DigitalCard[]> {
    return await db
      .select()
      .from(digitalCards)
      .where(eq(digitalCards.companyId, companyId))
      .orderBy(desc(digitalCards.createdAt));
  }

  async createDigitalCard(insertCard: InsertDigitalCard): Promise<DigitalCard> {
    const [card] = await db.insert(digitalCards).values(insertCard).returning();
    return card;
  }

  async updateDigitalCard(id: string, data: Partial<InsertDigitalCard>): Promise<DigitalCard | undefined> {
    const [updated] = await db
      .update(digitalCards)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(digitalCards.id, id))
      .returning();
    return updated;
  }

  async deleteDigitalCard(id: string): Promise<boolean> {
    const result = await db.delete(digitalCards).where(eq(digitalCards.id, id));
    return true;
  }

  async incrementCardViews(cardId: string): Promise<void> {
    await db
      .update(digitalCards)
      .set({ viewCount: sql`${digitalCards.viewCount} + 1` })
      .where(eq(digitalCards.id, cardId));
  }

  // Card Templates
  async getCardTemplates(companyId?: string): Promise<CardTemplate[]> {
    if (companyId) {
      return await db
        .select()
        .from(cardTemplates)
        .where(
          sql`${cardTemplates.isPublic} = true OR ${cardTemplates.companyId} = ${companyId}`
        );
    }
    return await db.select().from(cardTemplates).where(eq(cardTemplates.isPublic, true));
  }

  async createCardTemplate(insertTemplate: InsertCardTemplate): Promise<CardTemplate> {
    const [template] = await db.insert(cardTemplates).values(insertTemplate).returning();
    return template;
  }

  // Leads
  async getLead(id: string): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async getLeadsByCard(cardId: string): Promise<Lead[]> {
    return await db
      .select()
      .from(leads)
      .where(eq(leads.cardId, cardId))
      .orderBy(desc(leads.capturedAt));
  }

  async getLeadsByCompany(companyId: string): Promise<Lead[]> {
    return await db
      .select()
      .from(leads)
      .where(eq(leads.companyId, companyId))
      .orderBy(desc(leads.capturedAt));
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const [lead] = await db.insert(leads).values(insertLead).returning();
    return lead;
  }

  async updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined> {
    const [updated] = await db
      .update(leads)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(leads.id, id))
      .returning();
    return updated;
  }

  // Analytics
  async createAnalytic(insertAnalytic: InsertCardAnalytic): Promise<CardAnalytic> {
    const [analytic] = await db.insert(cardAnalytics).values(insertAnalytic).returning();
    return analytic;
  }

  async getAnalyticsByCard(cardId: string, limit: number = 100): Promise<CardAnalytic[]> {
    return await db
      .select()
      .from(cardAnalytics)
      .where(eq(cardAnalytics.cardId, cardId))
      .orderBy(desc(cardAnalytics.timestamp))
      .limit(limit);
  }

  async getAnalyticsByCompany(companyId: string, startDate?: Date): Promise<CardAnalytic[]> {
    const query = db
      .select()
      .from(cardAnalytics)
      .innerJoin(digitalCards, eq(cardAnalytics.cardId, digitalCards.id))
      .where(eq(digitalCards.companyId, companyId));

    if (startDate) {
      return await query.where(
        and(
          eq(digitalCards.companyId, companyId),
          sql`${cardAnalytics.timestamp} >= ${startDate}`
        )
      );
    }

    return await query;
  }
}

// Hash password utility
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export const storage = new DatabaseStorage();
