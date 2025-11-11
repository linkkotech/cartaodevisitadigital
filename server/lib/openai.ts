// Reference: javascript_openai blueprint
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface LeadQualificationResult {
  score: number;
  summary: string;
  strengths: string[];
  concerns: string[];
  recommendations: string[];
  fitLevel: "high" | "medium" | "low";
}

export async function qualifyLead(leadData: {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  position?: string;
  message?: string;
  formData?: any;
}): Promise<LeadQualificationResult> {
  try {
    const prompt = `Você é um especialista em qualificação de leads B2B. Analise o lead abaixo e forneça uma qualificação detalhada.

Lead Information:
- Nome: ${leadData.name || "Não fornecido"}
- Email: ${leadData.email || "Não fornecido"}
- Telefone: ${leadData.phone || "Não fornecido"}
- Empresa: ${leadData.company || "Não fornecido"}
- Cargo: ${leadData.position || "Não fornecido"}
- Mensagem: ${leadData.message || "Não fornecido"}
- Dados Adicionais: ${JSON.stringify(leadData.formData || {})}

Analise e retorne um JSON com:
{
  "score": número de 0-100 indicando a qualidade do lead,
  "summary": resumo da qualificação em 1-2 frases,
  "strengths": array de 2-4 pontos fortes do lead,
  "concerns": array de 0-3 preocupações sobre o lead,
  "recommendations": array de 2-3 recomendações para abordagem,
  "fitLevel": "high", "medium" ou "low" baseado no score
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "Você é um especialista em qualificação de leads B2B. Sempre responda em JSON válido.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      score: Math.max(0, Math.min(100, result.score || 50)),
      summary: result.summary || "Lead qualificado automaticamente",
      strengths: result.strengths || [],
      concerns: result.concerns || [],
      recommendations: result.recommendations || [],
      fitLevel: result.fitLevel || (result.score >= 70 ? "high" : result.score >= 40 ? "medium" : "low"),
    };
  } catch (error) {
    console.error("Failed to qualify lead with AI:", error);
    
    // Fallback qualification based on available data
    let score = 50;
    if (leadData.email) score += 15;
    if (leadData.phone) score += 10;
    if (leadData.company) score += 15;
    if (leadData.position) score += 10;
    
    return {
      score,
      summary: "Qualificação automática baseada em dados fornecidos",
      strengths: [leadData.email ? "Email fornecido" : "", leadData.company ? "Empresa identificada" : ""].filter(Boolean),
      concerns: [],
      recommendations: ["Realizar contato inicial", "Validar necessidades"],
      fitLevel: score >= 70 ? "high" : score >= 40 ? "medium" : "low",
    };
  }
}
