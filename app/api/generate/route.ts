import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "OpenAI API key is not configured. Add OPENAI_API_KEY to .env.local.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { prompt, mockupType } = body as {
      prompt?: string;
      mockupType?: string;
    };

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Design prompt is required." },
        { status: 400 }
      );
    }

    if (!mockupType || typeof mockupType !== "string") {
      return NextResponse.json(
        { error: "Mockup type is required." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const fullPrompt = `Professional custom sports jersey design mockup, ${mockupType} collar and sleeve style. Front-facing flat lay product photo on a clean white background, high-quality photorealistic apparel render suitable for a custom print shop. Design details: ${prompt.trim()}`;

    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt: fullPrompt,
      n: 1,
      size: "1024x1024",
      quality: "high",
      background: "opaque",
      output_format: "png",
    });

    const b64Json = response.data?.[0]?.b64_json;
    if (!b64Json) {
      return NextResponse.json(
        { error: "No image was returned from OpenAI." },
        { status: 500 }
      );
    }

    const imageUrl = `data:image/png;base64,${b64Json}`;
    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate image.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
