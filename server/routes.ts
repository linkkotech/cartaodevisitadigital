import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage, hashPassword, verifyPassword } from "./storage";
import { qualifyLead } from "./lib/openai";
import {
  loginSchema,
  registerSchema,
  insertDigitalCardSchema,
  insertLeadSchema,
  insertWorkspaceSchema,
  insertCardAnalyticSchema,
} from "@shared/schema";
import * as crypto from "crypto";

// Cryptographically secure token generation
function generateSecureToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// In-memory session storage (for MVP - in production, use Redis or database)
const sessions = new Map<string, { userId: string; companyId: string; createdAt: Date }>();

// Clean expired sessions (older than 24 hours)
setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (now - session.createdAt.getTime() > 24 * 60 * 60 * 1000) {
      sessions.delete(token);
    }
  }
}, 60 * 60 * 1000); // Run every hour

function requireAuth(req: Request, res: Response, next: Function) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.user = sessions.get(token)!;
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Authentication Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);

      // Check if user exists
      const existingUser = await storage.getProfileByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email já está em uso" });
      }

      // Create company
      const company = await storage.createCompany({
        name: data.companyName,
        brandSettings: {},
        isActive: true,
      });

      // Create headquarters workspace
      const workspace = await storage.createWorkspace({
        companyId: company.id,
        name: "Matriz",
        type: "headquarters",
        settings: {},
        isActive: true,
      });

      // Create user profile
      const profile = await storage.createProfile({
        email: data.email,
        passwordHash: hashPassword(data.password),
        fullName: data.fullName,
        companyId: company.id,
        workspaceId: workspace.id,
        role: "owner",
        language: data.language,
        preferences: {},
      });

      // Create secure session
      const token = generateSecureToken();
      sessions.set(token, { userId: profile.id, companyId: company.id, createdAt: new Date() });

      res.json({
        token,
        user: {
          id: profile.id,
          email: profile.email,
          fullName: profile.fullName,
          role: profile.role,
          companyId: company.id,
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);

      const profile = await storage.getProfileByEmail(data.email);
      if (!profile || !verifyPassword(data.password, profile.passwordHash)) {
        return res.status(401).json({ error: "Credenciais inválidas" });
      }

      const token = generateSecureToken();
      sessions.set(token, { userId: profile.id, companyId: profile.companyId, createdAt: new Date() });

      res.json({
        token,
        user: {
          id: profile.id,
          email: profile.email,
          fullName: profile.fullName,
          role: profile.role,
          companyId: profile.companyId,
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/auth/profile", requireAuth, async (req, res) => {
    try {
      const profile = await storage.getProfile(req.user.userId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      const { passwordHash, ...profileData } = profile;
      res.json(profileData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Digital Cards Routes
  app.get("/api/cards", requireAuth, async (req, res) => {
    try {
      const cards = await storage.getDigitalCardsByCompany(req.user.companyId);
      res.json(cards);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/cards", requireAuth, async (req, res) => {
    try {
      const data = insertDigitalCardSchema.parse(req.body);

      const card = await storage.createDigitalCard({
        ...data,
        userId: req.user.userId,
        companyId: req.user.companyId,
      });

      res.status(201).json(card);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/cards/:id", requireAuth, async (req, res) => {
    try {
      const card = await storage.getDigitalCard(req.params.id);
      if (!card || card.companyId !== req.user.companyId) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json(card);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/cards/:id", requireAuth, async (req, res) => {
    try {
      const card = await storage.getDigitalCard(req.params.id);
      if (!card || card.companyId !== req.user.companyId) {
        return res.status(404).json({ error: "Card not found" });
      }

      const updated = await storage.updateDigitalCard(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/cards/:id", requireAuth, async (req, res) => {
    try {
      const card = await storage.getDigitalCard(req.params.id);
      if (!card || card.companyId !== req.user.companyId) {
        return res.status(404).json({ error: "Card not found" });
      }

      await storage.deleteDigitalCard(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Public card view (no auth required)
  app.get("/api/public/cards/:url", async (req, res) => {
    try {
      const card = await storage.getDigitalCardByUrl(req.params.url);
      if (!card || !card.isActive) {
        return res.status(404).json({ error: "Card not found" });
      }

      // Increment view count
      await storage.incrementCardViews(card.id);

      // Track analytics
      await storage.createAnalytic({
        cardId: card.id,
        eventType: "view",
        visitorData: {},
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
        referrer: req.headers.referer,
      });

      res.json(card);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Leads Routes
  app.get("/api/leads", requireAuth, async (req, res) => {
    try {
      const leads = await storage.getLeadsByCompany(req.user.companyId);
      res.json(leads);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const data = insertLeadSchema.parse(req.body);

      const card = await storage.getDigitalCard(data.cardId);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }

      // Qualify lead with AI
      const qualification = await qualifyLead({
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
        formData: data.formData,
      });

      const lead = await storage.createLead({
        ...data,
        companyId: card.companyId,
        aiQualification: qualification,
        score: qualification.score,
        status: qualification.fitLevel === "high" ? "qualified" : "new",
      });

      // Track analytics
      await storage.createAnalytic({
        cardId: card.id,
        eventType: "lead_captured",
        visitorData: { leadId: lead.id },
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      res.status(201).json(lead);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/leads/:id", requireAuth, async (req, res) => {
    try {
      const lead = await storage.getLead(req.params.id);
      if (!lead || lead.companyId !== req.user.companyId) {
        return res.status(404).json({ error: "Lead not found" });
      }
      res.json(lead);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/leads/:id", requireAuth, async (req, res) => {
    try {
      const lead = await storage.getLead(req.params.id);
      if (!lead || lead.companyId !== req.user.companyId) {
        return res.status(404).json({ error: "Lead not found" });
      }

      const updated = await storage.updateLead(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Workspaces Routes
  app.get("/api/workspaces", requireAuth, async (req, res) => {
    try {
      const workspaces = await storage.getWorkspacesByCompany(req.user.companyId);
      res.json(workspaces);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/workspaces", requireAuth, async (req, res) => {
    try {
      const profile = await storage.getProfile(req.user.userId);
      if (!profile || !["owner", "admin"].includes(profile.role)) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const data = insertWorkspaceSchema.parse(req.body);
      const workspace = await storage.createWorkspace({
        ...data,
        companyId: req.user.companyId,
      });

      res.status(201).json(workspace);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Card Templates Routes
  app.get("/api/templates", requireAuth, async (req, res) => {
    try {
      const templates = await storage.getCardTemplates(req.user.companyId);
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Analytics Routes
  app.get("/api/analytics/cards/:cardId", requireAuth, async (req, res) => {
    try {
      const card = await storage.getDigitalCard(req.params.cardId);
      if (!card || card.companyId !== req.user.companyId) {
        return res.status(404).json({ error: "Card not found" });
      }

      const analytics = await storage.getAnalyticsByCard(req.params.cardId, 1000);
      res.json(analytics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/analytics/company", requireAuth, async (req, res) => {
    try {
      const startDate = req.query.startDate
        ? new Date(req.query.startDate as string)
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Last 30 days

      const analytics = await storage.getAnalyticsByCompany(req.user.companyId, startDate);
      res.json(analytics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; companyId: string };
    }
  }
}
