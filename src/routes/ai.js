const { Router } = require("express");
const auth = require("../middleware/auth");
const { connectDB } = require("../db");

const router = Router();

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// GET /api/ai/chat — load persisted chat history
router.get("/chat", auth, async (req, res, next) => {
  try {
    const db = await connectDB();
    const chatLogs = await db
      .collection("chat_history")
      .find({ userId: req.user.id })
      .sort({ createdAt: 1 })
      .toArray();

    const formatted = chatLogs.map((log) => ({
      role: log.role,
      content: log.content,
      id: log._id.toString(),
    }));

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

// POST /api/ai/chat — persist a single chat message
router.post("/chat", auth, async (req, res, next) => {
  try {
    const { role, content } = req.body;
    if (!role || !content)
      return res.status(400).json({ error: "Missing role or content" });

    const db = await connectDB();
    await db.collection("chat_history").insertOne({
      userId: req.user.id,
      role,
      content,
      createdAt: new Date(),
    });

    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// POST /api/ai — unified AI actions
// body: { action: "estimate-calories" | "chat" | "generate-routine", ...params }
router.post("/", auth, async (req, res, next) => {
  try {
    const { action } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.json(fallbackResponse(action, req.body));
    }

    if (action === "estimate-calories") {
      return res.json(await estimateCalories(req.body.foodName, apiKey));
    }
    if (action === "chat") {
      return res.json(
        await handleChat(
          req.body.message,
          req.body.history,
          req.body.profile,
          apiKey
        )
      );
    }
    if (action === "generate-routine") {
      return res.json(
        await generateRoutine(
          req.body.goal,
          req.body.focus,
          req.body.duration,
          apiKey
        )
      );
    }

    return res.status(400).json({ error: "Invalid action" });
  } catch (err) {
    next(err);
  }
});

// ─── Gemini helpers ───────────────────────────────────────────────────────────

async function callGemini(prompt, apiKey, temperature = 0.3) {
  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Gemini API error:", errText);
    throw new Error("Gemini API call failed");
  }

  const json = await response.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  return JSON.parse(text);
}

async function estimateCalories(foodName, apiKey) {
  const prompt = `You are a professional nutritionist. Estimate the calories, macronutrients (carbs, protein, fat in grams), and give a short 1-2 sentence ingredient breakdown for: "${foodName}".
Respond ONLY with a JSON object matching this schema:
{
  "calories": number,
  "breakdown": "string",
  "macros": { "carbs": number, "protein": number, "fat": number }
}`;
  return callGemini(prompt, apiKey, 0.2);
}

async function handleChat(message, history = [], profile = {}, apiKey) {
  const profileContext = `User Profile:
- Height: ${profile.height} cm
- Weight: ${profile.weight} kg
- Age: ${profile.age} years old
- Fitness Goal: ${profile.goal}
- Activity Level: ${profile.activityLevel}
- Daily Calorie Target: ${profile.calorieTarget} kcal`;

  const chatHistoryContext = history
    .slice(-10)
    .map((h) => `${h.role === "user" ? "User" : "Coach"}: ${h.content}`)
    .join("\n");

  const prompt = `You are FitTrack AI, a personal workout, health, and fitness coach.
${profileContext}

Recent chat history:
${chatHistoryContext}
User: ${message}

If the user explicitly asks to build/create/save a routine, use the create_routine tool.
Respond ONLY with a JSON object:
{
  "reply": "your answer",
  "toolCall": {
    "name": "create_routine",
    "arguments": {
      "name": "string",
      "description": "string",
      "exercises": [{ "name": "string", "description": "string", "category": "strength|yoga|cardio|hiit", "duration": number, "calories": number, "instructions": ["string"] }]
    }
  } (or null if no routine needed)
}`;
  return callGemini(prompt, apiKey, 0.3);
}

async function generateRoutine(goal, focus, duration, apiKey) {
  const prompt = `Generate a customized workout routine focusing on: "${focus}" body parts, goal: "${goal}", target duration: ${duration} minutes.
Respond ONLY with a JSON object:
{
  "name": "string",
  "description": "string",
  "exercises": [{ "name": "string", "description": "string", "category": "strength|yoga|cardio|hiit", "duration": number, "calories": number, "instructions": ["string"] }]
}`;
  return callGemini(prompt, apiKey, 0.5);
}

// ─── Offline fallback (no API key) ───────────────────────────────────────────

function fallbackResponse(action, body) {
  console.warn("GEMINI_API_KEY not set — using offline mock mode.");

  if (action === "estimate-calories") {
    const food = (body.foodName || "").toLowerCase();
    if (food.includes("egg"))
      return { calories: 140, breakdown: "2 large eggs: ~140 kcal.", macros: { carbs: 1, protein: 13, fat: 10 } };
    if (food.includes("banana"))
      return { calories: 105, breakdown: "1 medium banana: ~105 kcal.", macros: { carbs: 27, protein: 1, fat: 0 } };
    if (food.includes("pizza"))
      return { calories: 580, breakdown: "2 slices pepperoni pizza: ~580 kcal.", macros: { carbs: 64, protein: 26, fat: 22 } };
    return { calories: 250, breakdown: "Estimated based on average portions.", macros: { carbs: 30, protein: 12, fat: 8 } };
  }

  if (action === "chat") {
    const msg = (body.message || "").toLowerCase();
    if (msg.includes("save") || msg.includes("create") || msg.includes("routine")) {
      return {
        reply: "I've designed a quick routine for you!",
        toolCall: {
          name: "create_routine",
          arguments: {
            name: "AI Demo Workout",
            description: "A quick AI-designed workout routine.",
            exercises: [
              { name: "Jumping Jacks", description: "Warm-up.", category: "cardio", duration: 5, calories: 45, instructions: ["Jump and spread arms", "Return"] },
              { name: "Plank Hold", description: "Core stability.", category: "hiit", duration: 2, calories: 15, instructions: ["Support on forearms", "Hold"] },
            ],
          },
        },
      };
    }
    return { reply: `Demo mode (set GEMINI_API_KEY for real AI). You said: "${body.message}"`, toolCall: null };
  }

  if (action === "generate-routine") {
    return {
      name: `AI ${body.focus || "Full Body"} Architect`,
      description: `Focusing on ${body.focus} for ${body.goal} goal.`,
      exercises: [{ name: "AI Guided Squats", description: "Lower body.", category: "strength", duration: 10, calories: 80, instructions: ["Lower hips parallel", "Push back up"] }],
    };
  }

  return { error: "Invalid action" };
}

module.exports = router;
