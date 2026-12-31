const MAX_PROMPT_LENGTH = 4000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitMap = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

function getFriendlyError(status) {
  if (status === 400) {
    return "Invalid request. Please check your prompt and try again.";
  }
  if (status === 429) {
    return "Too many requests. Please wait a moment before trying again.";
  }
  if (status === 503) {
    return "AI service is temporarily overloaded. Please try again in a moment.";
  }
  if (status === 504) {
    return "AI request timed out. Please try again in a moment.";
  }
  return "AI assistant is temporarily unavailable. Please try again in a moment.";
}

function extractQuizQuestions(rawText) {
  if (typeof rawText !== "string" || !rawText.trim()) return null;
  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) cleaned = fenceMatch[1].trim();

  let parsed = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const objStart = cleaned.indexOf("{");
    const objEnd = cleaned.lastIndexOf("}");
    if (objStart !== -1 && objEnd > objStart) {
      try {
        parsed = JSON.parse(cleaned.slice(objStart, objEnd + 1));
      } catch {
        return null;
      }
    }
  }

  const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.questions) ? parsed.questions : null);
  if (!list || !list.length) return null;

  const valid = list
    .map(item => {
      if (!item || typeof item.question !== "string" || !Array.isArray(item.options)) return null;
      const options = item.options.map(o => String(o).trim()).filter(Boolean);
      const ansIdx = Number(item.answerIndex);
      if (!item.question.trim() || options.length < 2 || options.length > 6 || !Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx >= options.length) {
        return null;
      }
      return {
        question: item.question.trim(),
        options,
        answerIndex: ansIdx,
        explanation: typeof item.explanation === "string" ? item.explanation.trim() : ""
      };
    })
    .filter(Boolean);

  return valid.length ? valid : null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "AI assistant is not configured on the server yet." });
  }

  const clientIp = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: getFriendlyError(429) });
  }

  try {
    const { prompt, stream = false, language, format = "markdown" } = req.body || {};
    let explanationLanguage = "English";
    if (language === "hi") explanationLanguage = "Hindi in Devanagari script";
    if (language === "hinglish") explanationLanguage = "Hinglish (a natural mix of Hindi and English in Latin script)";
    if (typeof prompt !== "string") {
      return res.status(400).json({ error: "Prompt must be a text string." });
    }
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      return res.status(400).json({ error: "Please enter a question or prompt." });
    }
    if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
      return res.status(400).json({ error: `Prompt is too long. Please keep it under ${MAX_PROMPT_LENGTH} characters.` });
    }

    const isQuiz = format === "quiz" && !stream;
    const systemText = isQuiz
      ? `You are an expert B.Tech CSE professor. Return ONLY valid JSON (no markdown fences) matching: {"questions":[{"question":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"..."}]}. Create exactly 5 multiple-choice questions with 4 options each. Write questions and explanations in ${explanationLanguage}, keeping technical terms and code in English.`
      : `You are an expert B.Tech CSE professor. Give clear, concise, exam-oriented answers formatted with clean Markdown (bold headings, bullets, code/formulas where helpful). Write explanations in ${explanationLanguage}. Keep all technical terms and code in English.`;

    const models = [
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-flash-latest"
    ];
    let lastError = "";
    let lastStatus = 500;

    for (const model of models) {
      const endpoint = stream ? "streamGenerateContent?alt=sse&" : "generateContent?";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${endpoint}key=${apiKey}`;

      // Retry up to 2 times on temporary 503/429 spikes
      for (let attempt = 1; attempt <= 2; attempt++) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        try {
          const bodyPayload = {
            contents: [{ parts: [{ text: trimmedPrompt }] }],
            systemInstruction: {
              parts: [{ text: systemText }]
            }
          };
          if (isQuiz) {
            bodyPayload.generationConfig = { responseMimeType: "application/json" };
          }

          const response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify(bodyPayload)
          });

          if (response.ok) {
            if (stream && response.body) {
              res.writeHead(200, {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-cache, no-transform",
                "Connection": "keep-alive"
              });
              const reader = response.body.getReader();
              const decoder = new TextDecoder();
              let buffer = "";
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";
                for (const line of lines) {
                  const trimmed = line.trim();
                  if (!trimmed.startsWith("data:")) continue;
                  const payload = trimmed.slice(5).trim();
                  if (!payload || payload === "[DONE]") continue;
                  try {
                    const parsed = JSON.parse(payload);
                    const chunkText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (chunkText) {
                      res.write(`data: ${JSON.stringify({ text: chunkText, model })}\n\n`);
                    }
                  } catch {
                    // Ignore partial or malformed SSE frames
                  }
                }
              }
              res.write("data: [DONE]\n\n");
              return res.end();
            }

            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
            if (isQuiz) {
              const quiz = extractQuizQuestions(text);
              return res.status(200).json({ text, quiz, model });
            }
            return res.status(200).json({ text, model });
          }

          lastStatus = response.status;
          lastError = await response.text();
          console.error(`[AI] ${model} (attempt ${attempt}) failed (${lastStatus}):`, lastError);

          if ((lastStatus === 503 || lastStatus === 429) && attempt < 2) {
            await new Promise((r) => setTimeout(r, 800));
            continue;
          }
          break;
        } catch (fetchErr) {
          if (fetchErr?.name === "AbortError") {
            lastStatus = 504;
            lastError = "Upstream request timed out";
          } else {
            lastStatus = 502;
            lastError = fetchErr?.message || "Network error";
          }
          console.error(`[AI] ${model} (attempt ${attempt}) error:`, lastError);
          break;
        } finally {
          clearTimeout(timeoutId);
        }
      }
    }

    return res.status(lastStatus).json({ error: getFriendlyError(lastStatus) });
  } catch (err) {
    console.error("[AI] Handler error:", err);
    return res.status(500).json({ error: getFriendlyError(500) });
  }
}
