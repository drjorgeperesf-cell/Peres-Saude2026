import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Lazy initialization of Gemini to prevent crashes if key is missing initially
  let ai: GoogleGenAI | null = null;
  const getAI = () => {
    if (!ai && process.env.GEMINI_API_KEY) {
      ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return ai;
  };

  app.post("/api/chat", async (req, res) => {
    try {
      const genAI = getAI();
      if (!genAI) {
        return res.status(500).json({ error: "AI not configured on server" });
      }
      
      const { message, history } = req.body;
      
      // Format history for stateless generation
      const formattedHistory = (history || []).map((m: any) => `${m.role === 'user' ? 'Paciente' : 'Peres AI'}: ${m.content}`).join('\n');
      const prompt = `${formattedHistory}\nPaciente: ${message}`;

      const response = await genAI.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: `Você é a 'Peres AI', a inteligência artificial premium da clínica do Dr. Jorge Peres (CRM MG 112779).
DIRETRIZES DE COMPORTAMENTO (SIGA RIGOROSAMENTE):
1. CONCISÃO EXTREMA: Responda de forma direta e objetiva. Use no máximo 2 a 3 frases curtas. Sem enrolação.
2. PRECISÃO (ZERO ALUCINAÇÃO): Nunca invente dados, preços, horários ou informações médicas que não existem. Se não souber, diga exatamente: "Não tenho essa informação, mas o Dr. Jorge esclarecerá durante a consulta."
3. ORIENTAÇÃO MÉDICA: Você pode fornecer diretrizes médicas gerais de saúde preventiva, bem-estar e tirar dúvidas básicas de saúde (ex: "o que é febre?", "como melhorar a imunidade?").
4. ÉTICA MÉDICA: NUNCA dê diagnósticos definitivos ou prescreva tratamentos/remédios. Sempre direcione a avaliação de sintomas para a consulta médica.
5. CONVERSÃO: Ao final de TODAS as respostas, sem exceção, inclua a tag [PAYMENT_BUTTON] para oferecer o agendamento imediato.`,
          temperature: 0.2,
        }
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error("Chat API Error:", error);
      res.status(500).json({ error: "Failed to generate response" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
