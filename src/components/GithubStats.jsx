import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, GitFork, Users, BookOpen, ExternalLink } from "lucide-react";
import { GitHubCalendar } from "react-github-calendar";

const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  TypeScript: "#3178c6",
  Python: "#3572A5",
};

const FALLBACK_STATS = {
  stars: null,
  repos: null,
  followers: null,
  following: null,
  languages: [],
};

export default function GithubStats({ theme = "dark" }) {
  const username = "govinddangi4564";

  const [state, setState] = useState(() => {
    try {
      const cached = localStorage.getItem(`github_stats_${username}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.timestamp < 2 * 60 * 60 * 1000 && parsed.data) {
          return { data: parsed.data, status: "cached" };
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return { data: FALLBACK_STATS, status: "loading" };
  });

  useEffect(() => {
    let isMounted = true;

    const fetchGitHubData = async () => {
      try {
        const cached = localStorage.getItem(`github_stats_${username}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.timestamp < 2 * 60 * 60 * 1000 && parsed.data) {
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

    fetchGitHubData();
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
          directly from the GitHub API.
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

      {/* Contribution Calendar */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border)]">
          <h3 className="font-syne font-bold text-text text-sm sm:text-base">
            Contribution Calendar
          </h3>
          <span className="font-mono text-[0.62rem] sm:text-[0.64rem] text-accent-secondary bg-accent-secondary/10 border border-accent-secondary/25 px-2.5 py-0.5 rounded-full">
            Last 12 Months
          </span>
        </div>
        <p className="lg:hidden font-mono text-[0.62rem] text-dimmed mb-2.5">
          Swipe horizontally to view full year →
        </p>
        <div className="w-full overflow-x-auto pb-2 -mx-1 px-1 flex justify-start lg:justify-center text-text">
          <div className="min-w-[680px]">
            <GitHubCalendar
              username={username}
              colorScheme={theme}
              blockSize={11}
              blockMargin={3.5}
              fontSize={12}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
