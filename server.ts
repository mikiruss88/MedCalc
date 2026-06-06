import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazily initialize GenAI
let ai: GoogleGenAI | null = null;
function getAI() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return ai;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Drug Interaction Checking
  app.post("/api/check-interactions", async (req: express.Request, res: express.Response) => {
    try {
      const { medications } = req.body;
      if (!medications || !Array.isArray(medications) || medications.length < 2) {
        return res.status(400).json({
          error: "Invalid input. Please provide an array of at least 2 medications."
        });
      }

      const client = getAI();
      if (!client) {
        return res.status(200).json({
          fallback: true,
          message: "API key is missing on the server. Continuing in high-reliability local matching mode."
        });
      }

      const prompt = `Perform a rigorous clinical safety analysis of potential drug-drug interactions, contraindications, and synergistic side effects when taking the following medications together: ${medications.join(", ")}.
You MUST search medicines.org.uk (the electronic medicines compendium / emc) to locate the official Summaries of Product Characteristics (SPC) for each drug.
Verify these medications on medicines.org.uk. Compile the confirmed interactions. For each identified interaction, provide the actual source URL from your search results on medicines.org.uk (e.g., https://www.medicines.org.uk/emc/product/...) or search reference in the "sourceUrl" field.
If no clinical interactions are found between these drugs in the medicines.org.uk database, return hasInteractions: false, overallRiskLevel: 'None', with a reassuring summary.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert clinical pharmacologist and senior medical safety auditor. Your analysis must be evidence-based, medically precise, aligned with the electronic medicines compendium (emc) at medicines.org.uk, and highly legible for nurses or clinical staff.",
          responseMimeType: "application/json",
          tools: [{ googleSearch: {} }],
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hasInteractions: { type: Type.BOOLEAN },
              overallRiskLevel: {
                type: Type.STRING,
                description: "Highest risk level identified: Severe, Moderate, Mild, or None"
              },
              summary: { type: Type.STRING, description: "A high-level clinical summary of the interaction profile grounded in the medicines.org.uk/emc compendium." },
              interactions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    medications: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    severity: {
                      type: Type.STRING,
                      description: "Severe, Moderate, or Mild"
                    },
                    mechanism: {
                      type: Type.STRING,
                      description: "Explanation of how the medications interact pharmacologically (pharmacokinetics or pharmacodynamics)."
                    },
                    clinicalEffects: {
                      type: Type.STRING,
                      description: "Therapeutic failure, physiological outcomes, or clinical signs to monitor for."
                    },
                    recommendation: {
                      type: Type.STRING,
                      description: "Actionable medical mitigation, dose adjustment, interval spacer, or safe alternatives."
                    },
                    sourceUrl: {
                      type: Type.STRING,
                      description: "Optional. Direct URL link to the medicines.org.uk/emc SPC drug product page confirming this interaction."
                    }
                  },
                  required: ["medications", "severity", "mechanism", "clinicalEffects", "recommendation"]
                }
              }
            },
            required: ["hasInteractions", "overallRiskLevel", "summary", "interactions"]
          }
        }
      });

      if (!response.text) {
        throw new Error("No response string from Gemini API.");
      }

      const result = JSON.parse(response.text.trim());
      return res.json(result);

    } catch (error: any) {
      console.error("Error in check-interactions API:", error);
      return res.status(500).json({
        error: "Internal Server Error during drug interaction safety analysis.",
        details: error.message
      });
    }
  });

  // Serve static files / Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
