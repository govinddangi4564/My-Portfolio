import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Star, GitFork, Users, BookOpen, ExternalLink } from "lucide-react";

const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  TypeScript: "#3178c6",
  Python: "#3572A5",
};

const LEVEL_COLORS = {
  dark: ["#161b26", "#0e4429", "#006d32", "#26a641", "#39d353"],
  light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
};

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const FALLBACK_STATS = {
  stars: null,
  repos: null,
  followers: null,
  following: null,
  languages: [],
};

const CACHE_TTL_MS = 2 * 60 * 60 * 1000;

function formatDateLabel(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

function ContributionHeatmap({ contributions, total, status, theme, username }) {
  const [hovered, setHovered] = useState(null);
  const palette = LEVEL_COLORS[theme] || LEVEL_COLORS.dark;

  const { weeks, monthLabels } = useMemo(() => {
    if (!contributions?.length) return { weeks: [], monthLabels: [] };

    const firstDate = new Date(`${contributions[0].date}T00:00:00Z`);
    const leadingBlanks = firstDate.getUTCDay(); // 0 = Sun ... 6 = Sat
    const padded = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...contributions,
    ];

    const grouped = [];
    for (let i = 0; i < padded.length; i += 7) {
      grouped.push(padded.slice(i, i + 7));
    }

    const labels = [];
    let lastMonth = -1;
    grouped.forEach((week, weekIdx) => {
      const firstReal = week.find(Boolean);
      if (!firstReal) return;
      const month = Number(firstReal.date.split("-")[1]) - 1;
      if (month !== lastMonth) {
        if (labels.length === 0 || weekIdx - labels[labels.length - 1].weekIdx >= 2) {
          labels.push({ weekIdx, label: MONTH_NAMES[month] });
        }
        lastMonth = month;
      }
    });

    return { weeks: grouped, monthLabels: labels };
  }, [contributions]);

  if (status === "loading") {
    return (
      <div className="py-10 text-center font-mono text-xs text-muted animate-pulse">
        Loading GitHub contribution graph...
      </div>
    );
  }

  if (!weeks.length) {
    return (
      <div className="py-8 text-center space-y-2">
        <p className="font-mono text-xs text-muted">
          Contribution graph is temporarily unavailable.
        </p>
        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
        >
          View contributions directly on GitHub <ExternalLink size={12} />
        </a>
      </div>
    );
  }

  const cellSize = 11;
  const cellGap = 3;
  const step = cellSize + cellGap;

  return (
    <div className="w-full space-y-3">
      <div className="w-full overflow-x-auto pb-2 -mx-1 px-1">
        <div
          className="relative mx-auto"
          style={{ width: `${weeks.length * step - cellGap}px`, minWidth: "fit-content" }}
        >
          {/* Month Labels */}
          <div className="relative h-4 mb-1 font-mono text-[10px] text-dimmed">
            {monthLabels.map(({ weekIdx, label }) => (
              <span
                key={`${label}-${weekIdx}`}
                className="absolute top-0 whitespace-nowrap"
                style={{ left: `${weekIdx * step}px` }}
              >
                {label}
              </span>
            ))}
          </div>

          {/* Grid */}
          <div className="flex" style={{ gap: `${cellGap}px` }}>
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col" style={{ gap: `${cellGap}px` }}>
                {Array.from({ length: 7 }).map((_, dIdx) => {
                  const day = week[dIdx];
                  if (!day) {
                    return (
                      <span
                        key={dIdx}
                        style={{ width: cellSize, height: cellSize }}
                      />
                    );
                  }
                  const label = `${day.count} ${
                    day.count === 1 ? "contribution" : "contributions"
                  } on ${formatDateLabel(day.date)}`;

                  return (
                    <button
                      key={day.date}
                      type="button"
                      aria-label={label}
                      title={label}
                      onMouseEnter={() => setHovered({ ...day, label })}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered({ ...day, label })}
                      onBlur={() => setHovered(null)}
                      className="rounded-[2px] border border-black/5 dark:border-white/[0.04] transition-transform hover:scale-125 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
                      style={{
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: palette[day.level] || palette[0],
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: Total + Active Hover Readout + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[0.68rem] text-muted">
        <span className="truncate">
          {hovered ? (
            <span className="text-text font-medium">{hovered.label}</span>
          ) : (
            <>
              <strong className="text-text">{total}</strong> contributions in the last year
            </>
          )}
        </span>

        <div className="inline-flex items-center gap-1.5 text-[10px] text-dimmed">
          <span>Less</span>
          {palette.map((color, idx) => (
            <span
              key={idx}
              className="w-2.5 h-2.5 rounded-[2px] border border-black/5 dark:border-white/[0.05]"
              style={{ backgroundColor: color }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

export default function GithubStats({ theme = "dark" }) {
  const username = "govinddangi4564";

  const [state, setState] = useState(() => {
    try {
      const cached = localStorage.getItem(`github_stats_${username}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.timestamp < CACHE_TTL_MS && parsed.data) {
          return { data: parsed.data, status: "cached" };
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return { data: FALLBACK_STATS, status: "loading" };
  });

  const [graphState, setGraphState] = useState(() => {
    try {
      const cached = localStorage.getItem(`github_contributions_${username}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (
          Date.now() - parsed.timestamp < CACHE_TTL_MS &&
          Array.isArray(parsed.data?.contributions) &&
          parsed.data.contributions.length > 0
        ) {
          return {
            contributions: parsed.data.contributions,
            total: parsed.data.total || 0,
            status: "cached",
          };
        }
      }
    } catch {
      // Ignore storage errors
    }
    return { contributions: [], total: 0, status: "loading" };
  });

  useEffect(() => {
    let isMounted = true;

    const fetchGitHubData = async () => {
      try {
        const cached = localStorage.getItem(`github_stats_${username}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.timestamp < CACHE_TTL_MS && parsed.data) {
            if (isMounted) setState({ data: parsed.data, status: "cached" });
            return;
          }
        }

        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`),
          fetch(`https://api.github.com/users/${username}/repos?per_page=100`),
        ]);

        if (!userRes.ok || !reposRes.ok) {
          throw new Error("GitHub API rate-limited or unavailable");
        }

        const userData = await userRes.json();
        const reposData = await reposRes.json();

        let totalStars = 0;
        const langCounts = {};
        let totalLangs = 0;

        reposData.forEach((repo) => {
          totalStars += repo.stargazers_count || 0;
          if (repo.language) {
            langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
            totalLangs += 1;
          }
        });

        const topLanguages = Object.entries(langCounts)
          .map(([name, count]) => ({
            name,
            percentage: totalLangs > 0 ? Math.round((count / totalLangs) * 100) : 0,
            color: LANGUAGE_COLORS[name] || "#8b949e",
          }))
          .sort((a, b) => b.percentage - a.percentage)
          .slice(0, 4);

        const newStats = {
          stars: totalStars,
          repos: userData.public_repos ?? 0,
          followers: userData.followers ?? 0,
          following: userData.following ?? 0,
          languages: topLanguages,
        };

        try {
          localStorage.setItem(
            `github_stats_${username}`,
            JSON.stringify({ data: newStats, timestamp: Date.now() })
          );
        } catch {
          // Ignore storage quota errors
        }

        if (isMounted) setState({ data: newStats, status: "live" });
      } catch {
        if (isMounted) {
          setState((prev) => ({
            data: prev.data,
            status: prev.data.repos !== null ? "cached" : "unavailable",
          }));
        }
      }
    };

    const fetchContributions = async () => {
      try {
        const cached = localStorage.getItem(`github_contributions_${username}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (
            Date.now() - parsed.timestamp < CACHE_TTL_MS &&
            Array.isArray(parsed.data?.contributions) &&
            parsed.data.contributions.length > 0
          ) {
            if (isMounted) {
              setGraphState({
                contributions: parsed.data.contributions,
                total: parsed.data.total || 0,
                status: "cached",
              });
            }
            return;
          }
        }

        const res = await fetch("/api/github-contributions");
        if (!res.ok) throw new Error("Contribution API unavailable");
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Invalid contribution payload");
        }
        const json = await res.json();
        if (!Array.isArray(json?.contributions) || json.contributions.length === 0) {
          throw new Error("Empty contributions");
        }

        try {
          localStorage.setItem(
            `github_contributions_${username}`,
            JSON.stringify({ data: json, timestamp: Date.now() })
          );
        } catch {
          // Ignore storage quota errors
        }

        if (isMounted) {
          setGraphState({
            contributions: json.contributions,
            total: json.total || 0,
            status: "live",
          });
        }
      } catch {
        if (isMounted) {
          setGraphState((prev) => ({
            ...prev,
            status: prev.contributions.length > 0 ? "cached" : "unavailable",
          }));
        }
      }
    };

    fetchGitHubData();
    fetchContributions();
    return () => {
      isMounted = false;
    };
  }, []);

  const { data: stats, status } = state;
  const formatVal = (val) => {
    if (status === "loading") return "—";
    if (val === null || val === undefined) return "N/A";
    return val;
  };

  return (
    <section id="github" className="section-container relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="section-eyebrow mb-2">
          <span className="w-2 h-2 rounded-full bg-accent-secondary" />
          <span>06. Open Source Activity</span>
        </div>
        <h2 className="section-heading">GitHub Activity &amp; Repositories</h2>
        <p className="font-body text-[0.95rem] sm:text-[1.02rem] text-muted mt-2 max-w-2xl">
          Public repositories, language breakdown, and contribution history pulled
          directly from GitHub.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-4 sm:gap-5 mb-5">
        {/* Profile + Stats */}
        <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={`https://github.com/${username}.png`}
                alt={`${username} avatar`}
                width={44}
                height={44}
                loading="lazy"
                className="w-11 h-11 rounded-xl border border-[var(--border-strong)] shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-syne font-bold text-text text-sm sm:text-base truncate">
                    @{username}
                  </h3>
                  <span className="font-mono text-[0.58rem] uppercase px-2 py-0.5 rounded-full bg-accent-secondary/10 border border-accent-secondary/30 text-accent-secondary shrink-0">
                    {status === "live"
                      ? "Live"
                      : status === "cached"
                        ? "Cached"
                        : status === "loading"
                          ? "Syncing"
                          : "Offline"}
                  </span>
                </div>
                <p className="font-mono text-[0.66rem] text-dimmed truncate">
                  GitHub Public Profile
                </p>
              </div>
            </div>

            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl cta-primary font-mono text-[0.7rem] font-bold uppercase tracking-wide"
            >
              <span>Profile</span>
              <ExternalLink size={12} />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: "Total Stars", val: formatVal(stats.stars), icon: Star, color: "text-amber-500" },
              { label: "Public Repos", val: formatVal(stats.repos), icon: BookOpen, color: "text-accent" },
              { label: "Followers", val: formatVal(stats.followers), icon: Users, color: "text-accent-secondary" },
              { label: "Following", val: formatVal(stats.following), icon: GitFork, color: "text-muted" },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3.5 rounded-xl bg-surface-elevated border border-[var(--border)] text-center"
              >
                <item.icon className={`${item.color} mx-auto mb-1.5`} size={15} />
                <div className="font-syne text-xl font-bold text-text leading-tight">
                  {item.val}
                </div>
                <div className="font-mono text-[0.6rem] uppercase tracking-wider text-dimmed mt-0.5">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--border)]">
            <h4 className="font-mono text-[0.66rem] uppercase tracking-wider text-dimmed font-semibold mb-2.5">
              GitHub Profile Badges
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                {
                  name: "Pull Shark (x2)",
                  src: "https://github.githubassets.com/images/modules/profile/achievements/pull-shark-default.png",
                },
                {
                  name: "YOLO",
                  src: "https://github.githubassets.com/images/modules/profile/achievements/yolo-default.png",
                },
                {
                  name: "Quickdraw",
                  src: "https://github.githubassets.com/images/modules/profile/achievements/quickdraw-default.png",
                },
              ].map((ach) => (
                <div
                  key={ach.name}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-surface-elevated border border-[var(--border)]"
                >
                  <img
                    src={ach.src}
                    alt={ach.name}
                    width={24}
                    height={24}
                    loading="lazy"
                    className="w-6 h-6 rounded-md object-cover"
                  />
                  <span className="font-mono text-[0.66rem] text-text font-medium">
                    {ach.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Languages */}
        <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--border)]">
              <h3 className="font-syne font-bold text-text text-sm sm:text-base">
                Top Repository Languages
              </h3>
              <span className="font-mono text-[0.64rem] text-dimmed">
                By Repo Count
              </span>
            </div>

            {status === "loading" ? (
              <div className="py-8 text-center font-mono text-xs text-muted animate-pulse">
                Loading language breakdown...
              </div>
            ) : stats.languages.length > 0 ? (
              <div className="space-y-3.5">
                {stats.languages.map((lang) => (
                  <div key={lang.name}>
                    <div className="flex justify-between font-mono text-xs mb-1.5">
                      <span className="inline-flex items-center gap-2 text-text font-medium">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: lang.color }}
                        />
                        {lang.name}
                      </span>
                      <span className="text-muted font-semibold">
                        {lang.percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-elevated border border-[var(--border)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${lang.percentage}%`,
                          backgroundColor: lang.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center font-mono text-xs text-muted">
                Language data temporarily unavailable (GitHub API rate limit).
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
            <span className="font-mono text-[0.68rem] text-dimmed">
              Primary Focus
            </span>
            <span className="accent-badge">AI + Java Full Stack</span>
          </div>
        </div>
      </div>

      {/* Contribution Calendar (direct GitHub data via /api/github-contributions) */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border)]">
          <h3 className="font-syne font-bold text-text text-sm sm:text-base">
            Contribution Calendar
          </h3>
          <span className="font-mono text-[0.62rem] sm:text-[0.64rem] text-accent-secondary bg-accent-secondary/10 border border-accent-secondary/25 px-2.5 py-0.5 rounded-full">
            {graphState.status === "live"
              ? "Live from GitHub"
              : graphState.status === "cached"
                ? "Cached"
                : "Last 12 Months"}
          </span>
        </div>
        <p className="lg:hidden font-mono text-[0.62rem] text-dimmed mb-2.5">
          Swipe horizontally to view full year →
        </p>

        <ContributionHeatmap
          contributions={graphState.contributions}
          total={graphState.total}
          status={graphState.status}
          theme={theme}
          username={username}
        />
      </div>
    </section>
  );
}
