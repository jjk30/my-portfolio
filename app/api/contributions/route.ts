// Goes to app/api/contributions/route.ts
// Reads the public contribution graph on github.com/jjk30 and returns it as JSON for the 3D board.
// No token needed: this is the same page any visitor can open.
const SOURCE = "https://github.com/users/jjk30/contributions";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const res = await fetch(SOURCE, {
      cache: "no-store",
      headers: { "User-Agent": "jj30.it.com portfolio", "Accept-Language": "en-US" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const html = await res.text();

    const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

    // Tooltips hold the exact number: "5 contributions on May 30th." or "No contributions on ..."
    const countById = new Map<string, number>();
    for (const [, open, text] of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)</g)) {
      const id = attr(open, "for");
      const n = text.trim().match(/^(No|[\d,]+) contributions?\b/);
      if (id && n) countById.set(id, n[1] === "No" ? 0 : Number(n[1].replace(/,/g, "")));
    }

    const days = [...html.matchAll(/<td\b[^>]*>/g)]
      .map(([tag]) => ({ date: attr(tag, "data-date"), level: attr(tag, "data-level"), count: countById.get(attr(tag, "id") ?? "") }))
      .filter((d): d is { date: string; level: string; count: number | undefined } => !!d.date && /^[0-4]$/.test(d.level ?? ""))
      .sort((a, b) => a.date.localeCompare(b.date));

    if (days.length < 300 || days.length > 378 || days.some((d) => d.count === undefined)) {
      throw new Error("GitHub's page has changed shape");
    }

    const total = days.reduce((sum, d) => sum + (d.count as number), 0);
    if (days.length > 371) days.splice(0, 7); // the board has room for 53 weeks
    const counts = days.map((d) => d.count as number);
    return Response.json(
      { start: days[0].date, levels: days.map((d) => d.level).join(""), counts, total },
      // Vercel's edge keeps one copy for a minute, so GitHub gets at most about one request a minute per region.
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } },
    );
  } catch (error) {
    console.error("contributions:", error);
    // The board keeps its saved copy when this fails.
    return Response.json({ error: "unavailable" }, { status: 502, headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } });
  }
}
