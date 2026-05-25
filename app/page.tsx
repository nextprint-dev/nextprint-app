"use client";

import { useState } from "react";
import Image from "next/image";

const MOCKUP_OPTIONS = [
  "Round Neck",
  "V-Neck",
  "Full Sleeves",
  "Half Sleeves",
  "Polo",
  "Sleeveless",
  "Chinese Collar",
  "Polo Collar",
  "V-Shape Collar",
  "Hoodie",
  "Zip Collar",
  "Racer Back",
] as const;

type MockupOption = (typeof MOCKUP_OPTIONS)[number];

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
type PlayerSize = (typeof SIZES)[number];

const MIN_PLAYER_NUMBER = 1;
const MAX_PLAYER_NUMBER = 500;

type TeamPlayer = {
  id: string;
  name: string;
  number: string;
  size: PlayerSize;
};

function createPlayer(): TeamPlayer {
  return {
    id: crypto.randomUUID(),
    name: "",
    number: "",
    size: "M",
  };
}

export default function Home() {
  const [selectedMockup, setSelectedMockup] =
    useState<MockupOption>("Round Neck");
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTeamOrder, setShowTeamOrder] = useState(false);

  async function handleGenerate() {
    if (!prompt.trim()) {
      setError("Please describe your design idea before generating.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    setGeneratedImage(null);
    setShowTeamOrder(false);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          mockupType: selectedMockup,
        }),
      });

      const data = (await response.json()) as {
        imageUrl?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Failed to generate design. Please try again.");
        return;
      }

      if (!data.imageUrl) {
        setError("No image was returned. Please try again.");
        return;
      }

      setGeneratedImage(data.imageUrl);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="min-h-full bg-white text-black">
      <header className="border-b border-black">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-6 py-8 sm:flex-row sm:justify-between sm:py-10">
          <div className="text-center sm:text-left">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              NextPrint
            </h1>
            <p className="mt-1 text-sm font-medium uppercase tracking-[0.2em] text-neutral-600">
              Design Your Own Jersey
            </p>
          </div>
          <div
            className="hidden h-12 w-12 items-center justify-center rounded-full border-2 border-black sm:flex"
            aria-hidden
          >
            <span className="text-lg font-bold">NP</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <section className="space-y-8">
            <div>
              <h2 className="text-lg font-semibold">Jersey Style</h2>
              <p className="mt-1 text-sm text-neutral-600">
                Choose a mockup to base your design on.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {MOCKUP_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedMockup(option)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                      selectedMockup === option
                        ? "border-black bg-black text-white"
                        : "border-neutral-300 bg-white text-black hover:border-black"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="design-prompt"
                className="text-lg font-semibold"
              >
                Your Design Idea
              </label>
              <p className="mt-1 text-sm text-neutral-600">
                Describe colors, patterns, text, logos, or any details you want
                on the jersey.
              </p>
              <textarea
                id="design-prompt"
                rows={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Black and white striped jersey with team name 'Eagles' on the back, number 7 in bold..."
                className="mt-4 w-full resize-none rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm leading-relaxed text-black placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full rounded-lg bg-black px-6 py-4 text-sm font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[220px]"
            >
              {isGenerating ? "Generating…" : "Generate Design"}
            </button>

            {error && (
              <p className="text-sm text-neutral-700" role="alert">
                {error}
              </p>
            )}

            {generatedImage && !showTeamOrder && (
              <div className="border-t border-neutral-200 pt-8">
                <h2 className="text-lg font-semibold">Team Order</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Happy with your design? Order matching jerseys for your full
                  team.
                </p>
                <button
                  type="button"
                  onClick={() => setShowTeamOrder(true)}
                  className="mt-4 w-full rounded-lg border-2 border-black bg-white px-6 py-4 text-sm font-semibold uppercase tracking-wider text-black transition-colors hover:bg-black hover:text-white sm:w-auto sm:min-w-[220px]"
                >
                  Order for Team
                </button>
              </div>
            )}

            {showTeamOrder && generatedImage && (
              <TeamOrderForm
                onClose={() => setShowTeamOrder(false)}
                mockupType={selectedMockup}
                prompt={prompt}
                imageUrl={generatedImage}
              />
            )}
          </section>

          <section>
            <h2 className="text-lg font-semibold">Preview</h2>
            <p className="mt-1 text-sm text-neutral-600">
              {selectedMockup} · Your generated design will appear below.
            </p>

            <div className="mt-4 flex min-h-[360px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-8 sm:min-h-[420px]">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-300 border-t-black" />
                  <p className="text-sm font-medium text-neutral-600">
                    Creating your jersey design…
                  </p>
                </div>
              ) : generatedImage ? (
                <div className="relative h-full w-full">
                  <Image
                    src={generatedImage}
                    alt={`Generated ${selectedMockup} jersey design`}
                    width={1024}
                    height={1024}
                    className="mx-auto h-auto max-h-[400px] w-auto rounded-lg object-contain"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="flex max-w-xs flex-col items-center gap-4 text-center">
                  <JerseyPlaceholder />
                  <p className="text-sm text-neutral-500">
                    Enter your idea and click Generate Design to see your
                    custom jersey preview.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-neutral-200">
        <div className="mx-auto max-w-6xl px-6 py-6 text-center text-xs text-neutral-500">
          © {new Date().getFullYear()} NextPrint. Custom jersey printing.
        </div>
      </footer>
    </div>
  );
}

const inputClassName =
  "w-full rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-1 focus:ring-black";

function TeamOrderForm({
  onClose,
  mockupType,
  prompt,
  imageUrl,
}: {
  onClose: () => void;
  mockupType: string;
  prompt: string;
  imageUrl: string;
}) {
  const [teamName, setTeamName] = useState("");
  const [players, setPlayers] = useState<TeamPlayer[]>(() => [createPlayer()]);
  const [orderMessage, setOrderMessage] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  function updatePlayer(
    id: string,
    field: keyof Omit<TeamPlayer, "id">,
    value: string
  ) {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  }

  function addPlayer() {
    setPlayers((prev) => [...prev, createPlayer()]);
  }

  function removePlayer(id: string) {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  }

  async function handleProceed() {
    if (!teamName.trim()) {
      setOrderMessage("Please enter a team name.");
      return;
    }
    if (players.length === 0) {
      setOrderMessage("Please add at least one player.");
      return;
    }
    const incomplete = players.some(
      (p) => !p.name.trim() || !p.number.trim()
    );
    if (incomplete) {
      setOrderMessage("Please fill in every player's name and number.");
      return;
    }

    setOrderMessage(null);
    setIsCheckingOut(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamName: teamName.trim(),
          players: players.map((p) => ({
            name: p.name.trim(),
            number: p.number.trim(),
            size: p.size,
          })),
          mockupType,
          prompt: prompt.trim(),
          imageUrl:
            imageUrl.startsWith("http://") || imageUrl.startsWith("https://")
              ? imageUrl
              : "inline-base64-design",
        }),
      });

      const data = (await response.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.checkoutUrl) {
        setOrderMessage(
          data.error ?? "Could not start checkout. Please try again."
        );
        return;
      }

      window.location.href = data.checkoutUrl;
    } catch {
      setOrderMessage("Something went wrong. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <div className="border-t border-neutral-200 pt-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Team Order</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Add players one at a time for your team jersey order.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 text-sm font-medium text-neutral-600 underline-offset-2 hover:text-black hover:underline"
        >
          Close
        </button>
      </div>

      <div className="mt-6 space-y-6">
        <div>
          <label htmlFor="team-name" className="text-sm font-semibold">
            Team Name
          </label>
          <input
            id="team-name"
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="e.g. Eagles FC"
            className={`mt-2 ${inputClassName}`}
          />
        </div>

        <div>
          <h3 className="text-sm font-semibold">Players</h3>
          {players.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-500">
              No players added yet. Click Add Player to start your roster.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {players.map((player, index) => (
                <li
                  key={player.id}
                  className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-end"
                >
                  <div className="grid flex-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor={`player-name-${player.id}`}
                        className="text-xs font-medium text-neutral-600"
                      >
                        Player Name
                      </label>
                      <input
                        id={`player-name-${player.id}`}
                        type="text"
                        value={player.name}
                        onChange={(e) =>
                          updatePlayer(player.id, "name", e.target.value)
                        }
                        placeholder="Name"
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`player-number-${player.id}`}
                        className="text-xs font-medium text-neutral-600"
                      >
                        Player Number
                      </label>
                      <input
                        id={`player-number-${player.id}`}
                        type="number"
                        min={MIN_PLAYER_NUMBER}
                        max={MAX_PLAYER_NUMBER}
                        value={player.number}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === "") {
                            updatePlayer(player.id, "number", "");
                            return;
                          }
                          const num = Math.min(
                            MAX_PLAYER_NUMBER,
                            Math.max(MIN_PLAYER_NUMBER, Number(val))
                          );
                          updatePlayer(player.id, "number", String(num));
                        }}
                        placeholder="1–500"
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`player-size-${player.id}`}
                        className="text-xs font-medium text-neutral-600"
                      >
                        Size
                      </label>
                      <select
                        id={`player-size-${player.id}`}
                        value={player.size}
                        onChange={(e) =>
                          updatePlayer(
                            player.id,
                            "size",
                            e.target.value as PlayerSize
                          )
                        }
                        className={`mt-1 ${inputClassName}`}
                      >
                        {SIZES.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePlayer(player.id)}
                    aria-label={`Remove player ${index + 1}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-full border border-red-200 bg-white text-lg font-bold text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white sm:mb-0.5"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={addPlayer}
            className="mt-3 w-full rounded-lg border-2 border-dashed border-neutral-300 bg-white px-4 py-3 text-sm font-semibold text-black transition-colors hover:border-black sm:w-auto"
          >
            + Add Player
          </button>
        </div>

        <p className="text-sm font-semibold">
          Total players:{" "}
          <span className="font-bold">{players.length}</span>
        </p>

        {orderMessage && (
          <p className="text-sm text-neutral-700" role="status">
            {orderMessage}
          </p>
        )}

        <button
          type="button"
          onClick={handleProceed}
          disabled={isCheckingOut}
          className="w-full rounded-lg bg-black px-6 py-4 text-sm font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[220px]"
        >
          {isCheckingOut ? "Redirecting to Checkout…" : "Proceed to Order"}
        </button>
      </div>
    </div>
  );
}

function JerseyPlaceholder() {
  return (
    <svg
      viewBox="0 0 120 140"
      className="h-32 w-auto text-neutral-300"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M40 28 L60 20 L80 28 L95 45 L105 42 L100 55 L88 52 L88 130 L32 130 L32 52 L20 55 L15 42 L25 45 Z" />
      <path d="M60 20 L60 52" strokeDasharray="4 4" />
      <ellipse cx="60" cy="75" rx="18" ry="22" strokeDasharray="3 3" />
    </svg>
  );
}
