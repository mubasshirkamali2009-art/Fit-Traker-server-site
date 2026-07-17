import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();
    
    const chatLogs = await db
      .collection("chat_history")
      .find({ userId: session.user.id })
      .sort({ createdAt: 1 })
      .toArray();

    // Format for frontend
    const formatted = chatLogs.map(log => ({
      role: log.role,
      content: log.content,
      id: log._id.toString()
    }));

    return NextResponse.json(formatted);
  } catch (error: any) {
    console.error("GET /api/ai/chat error:", error);
    return NextResponse.json([], { status: 200 }); // Graceful fallback
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { role, content } = body;

    if (!role || !content) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    await db.collection("chat_history").insertOne({
      userId: session.user.id,
      role,
      content,
      createdAt: new Date()
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("POST /api/ai/chat error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
