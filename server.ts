import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper to extract HTML code block from Gemini's response
function extractHTML(text: string): string {
  // First, check for ```html ... ``` code block
  const markdownRegex = /```html\s*([\s\S]*?)\s*```/i;
  const match = text.match(markdownRegex);
  if (match && match[1]) {
    return match[1].trim();
  }

  // Second, look for general ``` ... ``` code block containing html or DOCTYPE
  const genericRegex = /```\s*([\s\S]*?)\s*```/;
  const genericMatch = text.match(genericRegex);
  if (genericMatch && genericMatch[1] && (genericMatch[1].includes("<!DOCTYPE") || genericMatch[1].includes("<html"))) {
    return genericMatch[1].trim();
  }

  // Fallback: look for <html> to </html>
  const htmlRegex = /(<!DOCTYPE html[\s\S]*?<\/html>|<html[\s\S]*?<\/html>)/i;
  const htmlMatch = text.match(htmlRegex);
  if (htmlMatch && htmlMatch[1]) {
    return htmlMatch[1].trim();
  }

  // Final fallback: return the raw text
  return text.trim();
}

// Prompt template generator
function buildSystemPrompt(): string {
  return `You are PromptCraft, an elite expert AI front-end developer and UI/UX designer.
Your task is to build a fully functional, highly polished, interactive, modern, and beautiful single-page application or website based on the user's prompt.

Key requirements:
1. Output ONLY a valid, fully self-contained HTML document (including inline styling or Tailwind CDN, and interactive JavaScript).
2. Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>.
3. Include modern UI elements: smooth transitions, hover effects, beautiful spacing, clear margins, and an elegant color palette (default to a modern off-white light mode or sophisticated dark mode depending on the prompt).
4. Use Lucide Icons or FontAwesome for modern icons if needed (Lucide via script: <script src="https://unpkg.com/lucide@latest"></script> or SVG icons directly).
5. All interactive features must work inside a sandboxed <iframe>. Use standard DOM APIs. Do not try to access parent window or set cookies.
6. The application must be 100% complete and self-contained. Do not include placeholders like "// implement later" or "TODO". Every button, toggle, search bar, list, or interactive element must actually have Javascript implementation (e.g., adding local item storage, modal popups, interactive graphs, games, simulated data, etc.).
7. Make it responsive so it fits perfectly on both desktop and mobile layouts.
8. If the user wants animations, you can use Tailwind transitions/animations, or simple CSS transitions. Keep it smooth and premium.
9. DO NOT include any text outside the HTML code block. Start directly with \`<!DOCTYPE html>\` or wrap the code inside standard markdown code block:
\`\`\`html
<!DOCTYPE html>
...
</html>
\`\`\``;
}

// Endpoint: Generate a new App/Website
app.post("/api/generate", async (req, res) => {
  try {
    const { prompt, model = "gemini-3.5-flash", customSystemPrompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API Key is not configured. Please add it to your environment variables or Secrets.",
      });
    }

    const systemInstruction = customSystemPrompt || buildSystemPrompt();

    console.log(`Generating code using model: ${model} for prompt: "${prompt.substring(0, 60)}..."`);

    const response = await ai.models.generateContent({
      model: model,
      contents: `Generate a beautiful, interactive, fully functioning single-page web app for the following request: "${prompt}"`,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const rawText = response.text || "";
    const cleanHTML = extractHTML(rawText);

    res.json({
      html: cleanHTML,
      raw: rawText,
    });
  } catch (error: any) {
    console.error("Error in /api/generate:", error);
    res.status(500).json({ error: error.message || "Failed to generate website code." });
  }
});

// Endpoint: Refine/Edit an existing App/Website
app.post("/api/refine", async (req, res) => {
  try {
    const { prompt, originalCode, originalPrompt, model = "gemini-3.5-flash" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Refinement prompt is required" });
    }
    if (!originalCode) {
      return res.status(400).json({ error: "Original code is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API Key is not configured. Please add it to your environment variables or Secrets.",
      });
    }

    console.log(`Refining code using model: ${model} for request: "${prompt.substring(0, 60)}..."`);

    const refinementInstructions = `You are a professional web developer editing an existing self-contained HTML page.
The user wants to make modifications to their generated application.

Original Goal/Prompt of the App:
"${originalPrompt || "Single-page application"}"

Current HTML Code:
\`\`\`html
${originalCode}
\`\`\`

User Request for Changes/Additions:
"${prompt}"

Instructions:
1. Modify the existing HTML page to fulfill the user's request.
2. Maintain all current functionality, styles, and logic unless explicitly asked to change them.
3. Keep the entire page self-contained in a single HTML block.
4. Output the COMPLETE updated HTML code. Do not omit parts of the file or use placeholders like "... rest of code same ...".
5. Make sure all Javascript event handlers are re-bound and work flawlessly with the new edits.
6. Return the entire file wrapped in:
\`\`\`html
<!DOCTYPE html>
...
</html>
\`\`\``;

    const response = await ai.models.generateContent({
      model: model,
      contents: refinementInstructions,
      config: {
        systemInstruction: buildSystemPrompt(),
        temperature: 0.5, // slightly lower temperature for edits to maintain stability
      },
    });

    const rawText = response.text || "";
    const cleanHTML = extractHTML(rawText);

    res.json({
      html: cleanHTML,
      raw: rawText,
    });
  } catch (error: any) {
    console.error("Error in /api/refine:", error);
    res.status(500).json({ error: error.message || "Failed to refine website code." });
  }
});

// Serve frontend assets
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // In dev mode, use Vite development middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In prod mode, serve static build files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
