import { db } from "./db";
import { cardTemplates } from "@shared/schema";

const templates = [
  {
    name: "Executive Modern",
    description: "Template moderno e profissional para executivos e líderes empresariais",
    category: "professional",
    structure: {
      theme: "modern",
      colors: {
        primary: "#4F46E5",
        secondary: "#10B981",
        background: "#FFFFFF",
      },
      sections: [
        { type: "header", enabled: true, fields: ["photo", "name", "title"] },
        { type: "contact", enabled: true, fields: ["email", "phone", "whatsapp"] },
        { type: "social", enabled: true, fields: ["linkedin", "twitter", "instagram"] },
        { type: "about", enabled: true },
        { type: "cta", enabled: true, button: "Vamos conversar" },
      ],
    },
    previewUrl: "https://via.placeholder.com/400x600/4F46E5/ffffff?text=Executive+Modern",
    isPublic: true,
    companyId: null,
  },
  {
    name: "Professional Blue",
    description: "Template elegante em tons de azul para profissionais de vendas e marketing",
    category: "professional",
    structure: {
      theme: "professional",
      colors: {
        primary: "#3B82F6",
        secondary: "#0EA5E9",
        background: "#F8FAFC",
      },
      sections: [
        { type: "header", enabled: true, fields: ["photo", "name", "title", "company"] },
        { type: "contact", enabled: true, fields: ["email", "phone", "website"] },
        { type: "social", enabled: true, fields: ["linkedin", "facebook", "instagram"] },
        { type: "services", enabled: true },
        { type: "testimonials", enabled: false },
        { type: "cta", enabled: true, button: "Solicitar Orçamento" },
      ],
    },
    previewUrl: "https://via.placeholder.com/400x600/3B82F6/ffffff?text=Professional+Blue",
    isPublic: true,
    companyId: null,
  },
  {
    name: "Tech Minimal",
    description: "Design minimalista e clean para desenvolvedores e profissionais de tech",
    category: "tech",
    structure: {
      theme: "minimal",
      colors: {
        primary: "#6366F1",
        secondary: "#8B5CF6",
        background: "#09090B",
        text: "#FAFAFA",
      },
      sections: [
        { type: "header", enabled: true, fields: ["name", "title"] },
        { type: "contact", enabled: true, fields: ["email", "github", "linkedin"] },
        { type: "skills", enabled: true },
        { type: "portfolio", enabled: true },
        { type: "cta", enabled: true, button: "Ver Projetos" },
      ],
    },
    previewUrl: "https://via.placeholder.com/400x600/6366F1/ffffff?text=Tech+Minimal",
    isPublic: true,
    companyId: null,
  },
  {
    name: "Creative Gradient",
    description: "Template vibrante com gradientes para designers e criativos",
    category: "creative",
    structure: {
      theme: "creative",
      colors: {
        primary: "#EC4899",
        secondary: "#8B5CF6",
        background: "#FFFFFF",
      },
      sections: [
        { type: "header", enabled: true, fields: ["photo", "name", "title"] },
        { type: "contact", enabled: true, fields: ["email", "instagram", "behance", "dribbble"] },
        { type: "portfolio", enabled: true },
        { type: "about", enabled: true },
        { type: "cta", enabled: true, button: "Contratar Serviços" },
      ],
    },
    previewUrl: "https://via.placeholder.com/400x600/EC4899/ffffff?text=Creative+Gradient",
    isPublic: true,
    companyId: null,
  },
  {
    name: "Corporate Elegant",
    description: "Template corporativo elegante para consultores e prestadores de serviços",
    category: "corporate",
    structure: {
      theme: "elegant",
      colors: {
        primary: "#0F172A",
        secondary: "#64748B",
        background: "#FFFFFF",
        accent: "#F59E0B",
      },
      sections: [
        { type: "header", enabled: true, fields: ["logo", "name", "title", "company"] },
        { type: "contact", enabled: true, fields: ["email", "phone", "address"] },
        { type: "social", enabled: true, fields: ["linkedin", "twitter"] },
        { type: "services", enabled: true },
        { type: "certifications", enabled: true },
        { type: "cta", enabled: true, button: "Agendar Reunião" },
      ],
    },
    previewUrl: "https://via.placeholder.com/400x600/0F172A/ffffff?text=Corporate+Elegant",
    isPublic: true,
    companyId: null,
  },
];

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Insert templates
    for (const template of templates) {
      const existing = await db.query.cardTemplates.findFirst({
        where: (templates, { eq }) => eq(templates.name, template.name),
      });

      if (!existing) {
        await db.insert(cardTemplates).values(template);
        console.log(`✓ Created template: ${template.name}`);
      } else {
        console.log(`⊘ Template already exists: ${template.name}`);
      }
    }

    console.log("✅ Seeding completed successfully!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    throw error;
  }
}

export { seed };

// Run seed if called directly
seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
