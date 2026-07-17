import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Graceful demo fallback mode when API key is unconfigured
      return handleFallback(action, body);
    }

    if (action === "estimate-calories") {
      return await estimateCalories(body.foodName, apiKey);
    } else if (action === "chat") {
      return await handleChat(body.message, body.history, body.profile, apiKey);
    } else if (action === "generate-routine") {
      return await generateRoutine(body.goal, body.focus, body.duration, apiKey);
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error: any) {
    console.error("API /api/ai error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Calorie Estimator
async function estimateCalories(foodName: string, apiKey: string) {
  const prompt = `You are a professional nutritionist. Estimate the calories, macronutrients (carbs, protein, fat in grams), and give a short 1-2 sentence ingredient breakdown for: "${foodName}".
Respond ONLY with a JSON object matching this schema:
{
  "calories": number (integer total kcal),
  "breakdown": "string describing the ingredient calorie breakdown",
  "macros": {
    "carbs": number (integer grams),
    "protein": number (integer grams),
    "fat": number (integer grams)
  }
}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.2
    }
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Gemini API error in calorie estimator:", errText);
    throw new Error("Failed calling Gemini API");
  }

  const resJson = await response.json();
  const textResponse = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
  return NextResponse.json(JSON.parse(textResponse));
}

// Chat Coach Agent
async function handleChat(message: string, history: any[], profile: any, apiKey: string) {
  const profileContext = `User Profile:
- Height: ${profile.height} cm
- Weight: ${profile.weight} kg
- Age: ${profile.age} years old
- Fitness Goal: ${profile.goal} (e.g. bulk, cut, maintain)
- Activity Level: ${profile.activityLevel} (e.g. low, moderate, high)
- Daily Calorie Target: ${profile.calorieTarget} kcal`;

  const chatHistoryContext = history
    .slice(-10)
    .map(h => `${h.role === "user" ? "User" : "Coach"}: ${h.content}`)
    .join("\n");

  const prompt = `You are FitTrack AI, a personal workout, health, and fitness coach.
Here is the biometrics of the user you are talking to:
${profileContext}

Here is the recent chat history:
${chatHistoryContext}
User: ${message}

You have the ability to execute the tool "create_routine" on behalf of the user. If the user explicitly asks you to build, create, design, save, or structure a custom workout routine or stretch sequence, use the tool.
Respond ONLY with a JSON object matching this schema:
{
  "reply": "your encouraging and professional conversational answer to the user",
  "toolCall": {
    "name": "create_routine",
    "arguments": {
      "name": "short descriptive name of the routine (e.g. AI Upper Body Blast)",
      "description": "1-2 sentence description explaining the target of the routine",
      "exercises": [
        {
          "name": "name of exercise (e.g. Push-ups)",
          "description": "brief description of how to do it",
          "category": "strength" | "yoga" | "cardio" | "hiit",
          "duration": number (duration of exercise in minutes),
          "calories": number (estimated calories burned),
          "instructions": [
            "step 1 instruction",
            "step 2 instruction",
            ...
          ]
        }
      ]
    }
  } (or null if no routine needs to be created/saved)
}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.3
    }
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Gemini API error in chat coach:", errText);
    throw new Error("Failed calling Gemini API");
  }

  const resJson = await response.json();
  const textResponse = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
  return NextResponse.json(JSON.parse(textResponse));
}

// Dynamic Content Generation (for routine architect)
async function generateRoutine(goal: string, focus: string, duration: number, apiKey: string) {
  const prompt = `Generate a customized workout routine for a user focusing on: "${focus}" body parts, with the primary fitness goal: "${goal}", and a target duration of: ${duration} minutes.
Respond ONLY with a JSON object matching this schema:
{
  "name": "descriptive name (e.g. AI Core Shred)",
  "description": "description of the target muscles and cardio impact",
  "exercises": [
    {
      "name": "exercise name",
      "description": "brief explanation",
      "category": "strength" | "yoga" | "cardio" | "hiit",
      "duration": number (minutes, sum must roughly equal ${duration}),
      "calories": number (calories burned),
      "instructions": [
        "step 1",
        "step 2"
      ]
    }
  ]
}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.5
    }
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Gemini API error in routine content generator:", errText);
    throw new Error("Failed calling Gemini API");
  }

  const resJson = await response.json();
  const textResponse = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
  return NextResponse.json(JSON.parse(textResponse));
}

// Graceful fallback for local developer sessions when API Key is missing
function handleFallback(action: string, body: any) {
  console.warn("GEMINI_API_KEY is not defined. Using offline mock agent mode.");

  if (action === "estimate-calories") {
    const food = body.foodName.toLowerCase();
    let calories = 250;
    let breakdown = "Estimated based on normal portions.";
    let macros = { carbs: 30, protein: 12, fat: 8 };

    if (food.includes("egg")) {
      calories = 140;
      breakdown = "2 large eggs: ~140 kcal. Rich in protein.";
      macros = { carbs: 1, protein: 13, fat: 10 };
    } else if (food.includes("banana")) {
      calories = 105;
      breakdown = "1 medium banana: ~105 kcal. Rich in potassium.";
      macros = { carbs: 27, protein: 1, fat: 0 };
    } else if (food.includes("pizza")) {
      calories = 580;
      breakdown = "2 medium slices of pepperoni pizza: ~580 kcal.";
      macros = { carbs: 64, protein: 26, fat: 22 };
    } else if (food.includes("salad")) {
      calories = 180;
      breakdown = "Green salad with olive oil dressing: ~180 kcal.";
      macros = { carbs: 8, protein: 2, fat: 14 };
    }

    return NextResponse.json({ calories, breakdown, macros });
  }

  if (action === "chat") {
    const msg = body.message.toLowerCase();
    let reply = `I am your FitTrack AI Coach. Currently running in demo mode (configure GEMINI_API_KEY for pure AI). You asked: "${body.message}". Try asking me to "save a yoga routine" or "create a core blast routine" to see my tool usage capabilities!`;
    let toolCall = null;

    if (msg.includes("save") || msg.includes("create") || msg.includes("routine") || msg.includes("make")) {
      reply = "I've structured a custom training set based on your request. I will now trigger my routine tool to insert this directly into your routine vault!";
      toolCall = {
        name: "create_routine",
        arguments: {
          name: "AI Demo Workout",
          description: "A quick AI-designed workout routine generated from your message.",
          exercises: [
            {
              name: "Jumping Jacks",
              description: "Full body warm-up exercise.",
              category: "cardio" as const,
              duration: 5,
              calories: 45,
              instructions: ["Stand with feet together", "Jump while spreading arms and legs", "Return to start"]
            },
            {
              name: "Plank Hold",
              description: "Isometric core stability exercise.",
              category: "hiit" as const,
              duration: 2,
              calories: 15,
              instructions: ["Support weight on forearms and toes", "Keep body in a straight line", "Hold position"]
            }
          ]
        }
      };
    }

    return NextResponse.json({ reply, toolCall });
  }

  if (action === "generate-routine") {
    return NextResponse.json({
      name: `AI ${body.focus || "Body"} Architect`,
      description: `A customized workout routine focusing on ${body.focus} targeting your ${body.goal} goal.`,
      exercises: [
        {
          name: "AI Guided Squats",
          description: "Lower body squat intervals.",
          category: "strength",
          duration: 10,
          calories: 80,
          instructions: ["Lower hips until thighs are parallel to ground", "Keep chest upright", "Push back to standing"]
        }
      ]
    });
  }

  return NextResponse.json({ error: "Invalid action fallback" }, { status: 400 });
}
