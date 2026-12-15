import { GoogleGenAI } from "@google/genai";
import { GOVIND_SYSTEM_INSTRUCTION } from "./_knowledge.js";

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_HISTORY_ITEMS = 8;
const MAX_MESSAGE_CHARS = 500;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;

const requestLog = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter(
    (time) => now - time < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLog.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  requestLog.set(ip, timestamps);

  // Prevent unbounded map growth across warm serverless invocations
  if (requestLog.size > 500) {
    for (const [key, list] of requestLog.entries()) {
      if (!list.length || now - list[list.length - 1] > RATE_LIMIT_WINDOW_MS) {
        requestLog.delete(key);
      }
    }
  }
  return true;
}

function getClientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function normalizeSteps(messages) {
  const trimmed = messages.slice(-MAX_HISTORY_ITEMS);
  const steps = [];

  for (const item of trimmed) {
    if (!item || typeof item.text !== "string") continue;
    const text = item.text.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text) continue;
    const role = item.role === "assistant" ? "model_output" : "user_input";
    steps.push({
      type: role,
      content: [{ type: "text", text }],
    });
  }

  return steps;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      code: "NOT_CONFIGURED",
      error:
        "The AI assistant isn't configured yet. Add GEMINI_API_KEY in Vercel Environment Variables to enable live answers.",
    });
  }

  const clientIp = getClientIp(req);
  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({
      error: "Too many questions sent in a short time. Please wait a minute and try again.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
  }

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const steps = normalizeSteps(messages);

  if (steps.length === 0 || steps[steps.length - 1].type !== "user_input") {
    return res.status(400).json({ error: "Please provide a valid question." });
  }

  try {
    const calLink = (process.env.VITE_CAL_LINK || "").trim();
    const systemInstruction = calLink
      ? `${GOVIND_SYSTEM_INSTRUCTION}\n- Direct 15-min call booking (Cal.com): ${calLink}`
      : GOVIND_SYSTEM_INSTRUCTION;

    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: DEFAULT_MODEL,
      store: false,
      system_instruction: systemInstruction,
      input: steps,
      generation_config: {
        max_output_tokens: 450,
      },
    });

    const reply =
      interaction?.output_text?.trim() ||
      "I couldn't generate an answer right now. Please try rephrasing your question or contact Govind directly.";

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Portfolio assistant error:", err?.message || err);
    return res.status(502).json({
      error:
        "Unable to reach the AI service right now. Please try again shortly or reach out via email or WhatsApp.",
    });
  }
}
