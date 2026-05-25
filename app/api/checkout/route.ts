import { NextResponse } from "next/server";

const STORE_DOMAIN = "yogireddy.myshopify.com";
const VARIANT_ID = "46182418055364";

type PlayerInput = {
  name: string;
  number: string;
  size: string;
};

type CheckoutBody = {
  teamName?: string;
  players?: PlayerInput[];
  mockupType?: string;
  prompt?: string;
  imageUrl?: string | null;
};

function formatImageUrlForNote(imageUrl: string | null | undefined): string {
  if (!imageUrl) return "N/A";
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  if (
    imageUrl === "inline-base64-design" ||
    imageUrl.startsWith("data:")
  ) {
    return "Custom design generated in NextPrint designer (base64 preview — contact store for design file)";
  }
  return imageUrl.slice(0, 500);
}

function buildOrderNote({
  mockupType,
  prompt,
  imageUrl,
  teamName,
  players,
}: {
  mockupType: string;
  prompt: string;
  imageUrl: string | null | undefined;
  teamName: string;
  players: PlayerInput[];
}): string {
  const playerLines = players.map(
    (p, i) =>
      `${i + 1}. ${p.name.trim()} | #${p.number.trim()} | Size ${p.size}`
  );

  const note = [
    "NextPrint Custom Jersey Order",
    "---",
    `Jersey Style: ${mockupType}`,
    `Design Prompt: ${prompt}`,
    `Generated Image: ${formatImageUrlForNote(imageUrl)}`,
    `Team Name: ${teamName}`,
    "---",
    "Players:",
    ...playerLines,
    "---",
    `Total Jerseys: ${players.length}`,
  ].join("\n");

  return note.length > 5000 ? `${note.slice(0, 4997)}...` : note;
}

function buildCartCheckoutUrl({
  quantity,
  note,
  mockupType,
  prompt,
  teamName,
}: {
  quantity: number;
  note: string;
  mockupType: string;
  prompt: string;
  teamName: string;
}): string {
  const params = new URLSearchParams();
  params.set("note", note);
  params.set("attributes[jersey_style]", mockupType);
  params.set("attributes[design_prompt]", prompt);
  params.set("attributes[team_name]", teamName);

  return `https://${STORE_DOMAIN}/cart/${VARIANT_ID}:${quantity}?${params.toString()}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutBody;
    const { teamName, players, mockupType, prompt, imageUrl } = body;

    if (!teamName?.trim()) {
      return NextResponse.json(
        { error: "Team name is required." },
        { status: 400 }
      );
    }

    if (!players?.length) {
      return NextResponse.json(
        { error: "At least one player is required." },
        { status: 400 }
      );
    }

    const incomplete = players.some(
      (p) => !p.name?.trim() || !p.number?.trim() || !p.size
    );
    if (incomplete) {
      return NextResponse.json(
        { error: "Every player must have a name, number, and size." },
        { status: 400 }
      );
    }

    if (!mockupType?.trim()) {
      return NextResponse.json(
        { error: "Jersey style is required." },
        { status: 400 }
      );
    }

    if (!prompt?.trim()) {
      return NextResponse.json(
        { error: "Design prompt is required." },
        { status: 400 }
      );
    }

    const normalizedPlayers = players.map((p) => ({
      name: p.name.trim(),
      number: p.number.trim(),
      size: p.size,
    }));

    const note = buildOrderNote({
      mockupType: mockupType.trim(),
      prompt: prompt.trim(),
      imageUrl,
      teamName: teamName.trim(),
      players: normalizedPlayers,
    });

    const checkoutUrl = buildCartCheckoutUrl({
      quantity: normalizedPlayers.length,
      note,
      mockupType: mockupType.trim(),
      prompt: prompt.trim(),
      teamName: teamName.trim(),
    });

    return NextResponse.json({ checkoutUrl });
  } catch (error) {
    console.error("Checkout error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
