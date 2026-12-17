const DEFAULT_USERNAME = "govinddangi4564";

function getAttr(tag, name) {
  const match = new RegExp(`\\b${name}="([^"]*)"`, "i").exec(tag);
  return match ? match[1] : "";
}

function parseContributionHtml(html) {
  const tooltipCounts = new Map();
  const tooltipRe = /<tool-tip\b[^>]*>([^<]*)<\/tool-tip>/gi;
  let tooltipMatch;

  while ((tooltipMatch = tooltipRe.exec(html)) !== null) {
    const fullTag = tooltipMatch[0];
    const text = (tooltipMatch[1] || "").trim();
    const targetId = getAttr(fullTag, "for");
    if (!targetId) continue;

    if (/^no contributions/i.test(text)) {
      tooltipCounts.set(targetId, 0);
    } else {
      const countMatch = /(\d+)\s+contribution/i.exec(text);
      tooltipCounts.set(targetId, countMatch ? Number.parseInt(countMatch[1], 10) : 0);
    }
  }

  const contributions = [];
  const tdRe = /<td\b[^>]*data-date="\d{4}-\d{2}-\d{2}"[^>]*>/gi;
  let tdMatch;

  while ((tdMatch = tdRe.exec(html)) !== null) {
    const tag = tdMatch[0];
    const date = getAttr(tag, "data-date");
    const id = getAttr(tag, "id");
    const rawLevel = Number.parseInt(getAttr(tag, "data-level"), 10);
    const level =
      Number.isFinite(rawLevel) && rawLevel >= 0 && rawLevel <= 4 ? rawLevel : 0;
    const count = tooltipCounts.has(id) ? tooltipCounts.get(id) : 0;

    if (date) {
      contributions.push({ date, count, level });
    }
  }

  contributions.sort((a, b) => a.date.localeCompare(b.date));

  const total = contributions.reduce((sum, day) => sum + day.count, 0);
  return { total, contributions };
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const response = await fetch(
      `https://github.com/users/${DEFAULT_USERNAME}/contributions`,
      {
        headers: {
          "User-Agent": "PortfolioApp",
          Accept: "text/html",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub returned status ${response.status}`);
    }

    const html = await response.text();
    const data = parseContributionHtml(html);

    if (data.contributions.length === 0) {
      throw new Error("Could not parse contribution cells");
    }

    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({
      username: DEFAULT_USERNAME,
      ...data,
    });
  } catch (err) {
    console.error("GitHub contributions fetch failed:", err?.message || err);
    return res.status(502).json({
      error: "Unable to load GitHub contribution graph right now.",
    });
  }
}
