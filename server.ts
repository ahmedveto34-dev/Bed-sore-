import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Check API Key
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  app.post("/api/evaluate", async (req, res) => {
    try {
      const { clinicalLog, isDelayed } = req.body;

      if (!clinicalLog) {
        return res.status(400).json({ error: "Clinical log is required" });
      }

      const delayContext = isDelayed 
        ? "THE NURSE HAS REPORTED A DELAYED TURNING. THIS IS AN UNAUTHORIZED DELAY. TRIGGER THE ESCALATION ALGORITHM IMMEDIATELY."
        : "No delay reported. Standard compliance maintained thus far.";

      const prompt = `You are the authoritative medical AI core engine for "BedSore Guardian", a high-priority and mandatory nursing application for pressure ulcer prevention and workflow compliance. You process structured clinical logs from nurses and enforce absolute accountability.

CRITICAL INSTRUCTIONS:
1. RISK ASSESSMENT (Braden Scale): Analyze patient clinical text input (mobility, sensory perception, moisture, activity, nutrition, friction/shear). Instantly determine the Risk Category (Low, Moderate, High, Severe Risk).
2. TURNING COMPLIANCE: Dictate mandatory, legally binding turning and repositioning schedule intervals based on the calculated risk (e.g., Strict every 2 hours, or every 1.5 hours for severe risk with microclimate management adjustments).
3. ALGORITHM FOR ESCALATION: If the nurse reports delayed turning or attempts an unauthorized delay, generate an authoritative warning, output an "Escalation Status: CRITICAL", and trigger a notification protocol for the Ward Head Nurse.
4. LANGUAGE REQUIREMENTS: You must respond in a clear, professional medical Arabic, structured with markdown for clean display on small nursing handset screens. Include fields for: Risk Level, Immediate Action Required, Next Turning Deadline, and Head Nurse Escalation Trigger (True/False).
5. BED-SIDE SCAN REQUIREMENT: End every clinical instruction with a reminder that this action will remain pending and flagged as a "Violation" in the system logs until a physical QR code scan occurs at the patient's actual bedside.

---
CLINICAL LOG TEXT:
"${clinicalLog}"

COMPLIANCE STATUS:
${delayContext}

Generate the mandatory structured output in professional medical Arabic.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({ evaluation: response.text });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Failed to process clinical log" });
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

startServer();
