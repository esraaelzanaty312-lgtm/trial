import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set higher limits for parsing multiple base64 CV files
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of Gemini client as recommended
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in the secrets/environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Full-featured screening endpoint
app.post("/api/screen", async (req, res): Promise<void> => {
  try {
    const { files, criteria } = req.body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      res.status(400).json({ error: "No CV files were provided for custom screening." });
      return;
    }

    if (!criteria) {
      res.status(400).json({ error: "Screening criteria is missing." });
      return;
    }

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Gemini client credentials error." });
      return;
    }

    // Process all CVs in parallel
    const evaluationPromises = files.map(async (file: any) => {
      try {
        const fileParts: any[] = [];
        
        if (file.type && file.type.includes("pdf") && file.base64) {
          // Send original PDF
          fileParts.push({
            inlineData: {
              mimeType: "application/pdf",
              data: file.base64
            }
          });
        } else if (file.type && (file.type.includes("image") || file.type.includes("png") || file.type.includes("jpeg")) && file.base64) {
          // Send CV Image
          fileParts.push({
            inlineData: {
              mimeType: file.type || "image/jpeg",
              data: file.base64
            }
          });
        } else {
          // Fallback to raw text or extracted text
          fileParts.push({
            text: `Document Name: ${file.name}\n\nDocument text content:\n${file.text || "No text content provided."}`
          });
        }

        const promptText = `
Role: Specialized HR Recruitment Specialist & Automated Talent Evaluation Engine.
Task: Evaluate the attached CV against the Job Screening Criteria.
Language Request: Analyze in depth, and write ALL response fields in ${criteria.evaluationLanguage === "English" ? "English" : "Arabic"}.

JOB SCREENING CRITERIA:
- Title / Role: ${criteria.title || "Not specified"}
- Required Domain / Specialty: ${criteria.domain || "Not specified"}
- Required Years of Experience: ${criteria.experience || "Not specified"}
- Required Core Skills: ${criteria.skills || "Not specified"}
- Education standard: ${criteria.education || "Any"}
- Language standard: ${criteria.language || "Any"}
- Additional specific requirements: ${criteria.customText || "None"}

Please evaluate how well the candidate fits each condition objectively. Assign precise match percentages based on genuine alignment (be realistic and strict, do not give 100/100 easily unless they are exactly matching).
Keep points for strengths (الإيجابيات) and missing gaps (الفجوات والسلبيات) professional, detailed, and extremely helpful. Mention names of missing skills in the missingSkills array, and matched ones in matchedSkills array.
If you cannot find the candidate's real name, use "${file.name}" or a guessed name.
`;

        fileParts.push({ text: promptText });

        const geminiRes = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: fileParts,
          config: {
            systemInstruction: "You are an expert HR automated resume screening analyst. You must evaluate the applicant rigorously against the required specs and save feedback as JSON.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                candidateName: { 
                  type: Type.STRING,
                  description: "Full name of the candidate found in the CV" 
                },
                overallScore: { 
                  type: Type.INTEGER,
                  description: "The overall fit score out of 100" 
                },
                experienceScore: { 
                  type: Type.INTEGER, 
                  description: "Fit score for years and type of experience (0-100)" 
                },
                skillsScore: { 
                  type: Type.INTEGER, 
                  description: "Percentage matching core skills (0-100)" 
                },
                educationScore: { 
                  type: Type.INTEGER, 
                  description: "Alignment with preferred education standards (0-100)" 
                },
                summary: { 
                  type: Type.STRING, 
                  description: "A professional robust summary of matching findings (3-4 sentences)" 
                },
                pros: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Detailed list of strength markers and relevant wins" 
                },
                cons: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Concrete gaps, lacking years of practice, or missing criteria points" 
                },
                recommendation: { 
                  type: Type.STRING, 
                  description: "A clear short decision. E.g. for Arabic: 'ترشيح قوي' (Strong Recommend), 'مقابلة' (Interview), 'مراجعة لاحقة' (Review Later), 'مستبعد' (Rejected). Corresponding English terms if language is English." 
                },
                matchedSkills: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "List of technical or core skills matched with requirements" 
                },
                missingSkills: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "List of required skills/tools explicitly missing from CV" 
                }
              },
              required: [
                "candidateName", 
                "overallScore", 
                "experienceScore", 
                "skillsScore", 
                "educationScore", 
                "summary", 
                "pros", 
                "cons", 
                "recommendation",
                "matchedSkills",
                "missingSkills"
              ]
            }
          }
        });

        const textOutput = geminiRes.text;
        if (!textOutput) {
          throw new Error("Returned empty response from evaluation model.");
        }

        const parsedContent = JSON.parse(textOutput.trim());
        return {
          fileName: file.name,
          status: "success",
          evaluation: parsedContent
        };
      } catch (err: any) {
        console.error(`Error screening file ${file.name}:`, err);
        return {
          fileName: file.name,
          status: "failed",
          error: err.message || "An error occurred during evaluation."
        };
      }
    });

    const results = await Promise.all(evaluationPromises);
    res.json({ results });
  } catch (error: any) {
    console.error("Critical server error in /api/screen endpoint:", error);
    res.status(500).json({ error: error.message || "Internal server processing error." });
  }
});

// Configure Vite or serve static assets based on environment
async function initDevOrProd() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware loaded successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static assets from dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully running on host 0.0.0.0, port ${PORT}`);
  });
}

initDevOrProd().catch((err) => {
  console.error("Failed to start Express-Vite backend:", err);
});
