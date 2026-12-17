import { NextResponse } from "next/server";
import { config } from "@/lib/config";

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface GitHubLanguage {
  name: string;
  percentage: number;
  color: string;
}

export interface GitHubPinnedRepo {
  name: string;
  description: string;
  url: string;
  stars: number;
  language: string;
}

export interface GitHubResponseData {
  isAvailable: boolean;
  totalContributions?: number | null;
  followers?: number | null;
  following?: number | null;
  repositories?: number | null;
  totalStars?: number | null;
  languages?: GitHubLanguage[];
  pinnedRepositories?: GitHubPinnedRepo[];
  pinnedRepos?: GitHubPinnedRepo[];
  contributionCalendar?: GitHubContributionDay[];
  heatmap?: GitHubContributionDay[];
  error?: string;
  details?: unknown;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
};

const githubCache = new Map<
  string,
  { data: GitHubResponseData; timestamp: number }
>();

const DEFAULT_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseCompactCount(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/,/g, "");
  if (!cleaned) return null;
  if (cleaned.endsWith("k")) {
    const n = parseFloat(cleaned.slice(0, -1));
    return Number.isFinite(n) ? Math.round(n * 1000) : null;
  }
  const n = parseInt(cleaned, 10);
  return Number.isFinite(n) ? n : null;
}

/** Scrapes public GitHub profile HTML when REST API hits anonymous IP rate limits (HTTP 403). */
async function fetchPublicProfileHtml(username: string): Promise<{
  followers: number | null;
  following: number | null;
  repositories: number | null;
  pinnedRepositories: GitHubPinnedRepo[];
  totalStars: number | null;
}> {
  const result: {
    followers: number | null;
    following: number | null;
    repositories: number | null;
    pinnedRepositories: GitHubPinnedRepo[];
    totalStars: number | null;
  } = {
    followers: null,
    following: null,
    repositories: null,
    pinnedRepositories: [],
    totalStars: null,
  };

  try {
    const res = await fetch(`https://github.com/${encodeURIComponent(username)}`, {
      headers: {
        "User-Agent": DEFAULT_USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
      },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return result;

    const html = await res.text();

    const repoMatch = html.match(
      /data-tab-item="repositories"[\s\S]*?<span[^>]*class="[^"]*Counter[^"]*"[^>]*title="([^"]+)"/
    ) ?? html.match(
      /tab=repositories"[\s\S]*?<span[^>]*class="[^"]*Counter[^"]*"[^>]*>([^<]+)<\/span>/
    );
    if (repoMatch) {
      result.repositories = parseCompactCount(repoMatch[1]);
    }

    const followersMatch = html.match(
      /tab=followers"[^>]*>\s*[\s\S]*?<span[^>]*class="[^"]*text-bold[^"]*"[^>]*>([^<]+)<\/span>/
    );
    if (followersMatch) {
      result.followers = parseCompactCount(followersMatch[1]);
    }

    const followingMatch = html.match(
      /tab=following"[^>]*>\s*[\s\S]*?<span[^>]*class="[^"]*text-bold[^"]*"[^>]*>([^<]+)<\/span>/
    );
    if (followingMatch) {
      result.following = parseCompactCount(followingMatch[1]);
    }

    const itemRegex =
      /<li[^>]*class="[^"]*pinned-item-list-item[^"]*"[\s\S]*?<\/li>/g;
    let starsSum = 0;
    let match: RegExpExecArray | null;
    while ((match = itemRegex.exec(html)) !== null) {
      const card = match[0];
      const nameHref = card.match(
        /href="\/[^/]+\/([^"?#/]+)"[\s\S]*?<span[^>]*class="[^"]*repo[^"]*"[^>]*>([\s\S]*?)<\/span>/
      );
      const repoName = nameHref ? stripHtml(nameHref[2] || nameHref[1]) : "";
      if (!repoName) continue;

      const descMatch = card.match(
        /<p[^>]*class="[^"]*pinned-item-desc[^"]*"[^>]*>([\s\S]*?)<\/p>/
      );
      const langMatch = card.match(
        /itemprop="programmingLanguage">([^<]+)<\/span>/
      );
      const starMatch = card.match(
        /href="\/[^/]+\/[^/]+\/stargazers"[^>]*>[\s\S]*?<\/svg>\s*([0-9.,kK]+)/
      );
      const stars = starMatch ? (parseCompactCount(starMatch[1]) ?? 0) : 0;
      starsSum += stars;

      result.pinnedRepositories.push({
        name: repoName,
        description: descMatch ? stripHtml(descMatch[1]) : "",
        url: `https://github.com/${username}/${repoName}`,
        stars,
        language: langMatch ? stripHtml(langMatch[1]) : "TypeScript",
      });
    }

    if (result.pinnedRepositories.length > 0) {
      result.totalStars = starsSum;
    }
  } catch {
    // Soft fallback only
  }

  return result;
}

async function fetchPublicContributions(username: string): Promise<{
  totalContributions: number | null;
  contributionCalendar: GitHubContributionDay[];
}> {
  try {
    const contribRes = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      {
        headers: { "User-Agent": DEFAULT_USER_AGENT, Accept: "application/json" },
        next: { revalidate: 3600 },
      }
    );
    if (contribRes.ok) {
      const contribJson = (await contribRes.json()) as {
        total?: { lastYear?: number };
        contributions?: Array<{ date: string; count: number; level: number }>;
      };
      if (Array.isArray(contribJson.contributions)) {
        const contributionCalendar = contribJson.contributions.map((d) => ({
          date: d.date,
          count: d.count ?? 0,
          level: Math.min(Math.max(0, d.level ?? 0), 4),
        }));
        const totalContributions =
          typeof contribJson.total?.lastYear === "number"
            ? contribJson.total.lastYear
            : contributionCalendar.reduce((sum, d) => sum + d.count, 0);
        return { totalContributions, contributionCalendar };
      }
    }
  } catch {
    // Soft fallback only
  }

  return { totalContributions: null, contributionCalendar: [] };
}

export async function GET() {
  const username = process.env.GITHUB_USERNAME || config.github.username;
  const token = process.env.GITHUB_TOKEN;

  if (!username || username === "TODO") {
    return NextResponse.json<GitHubResponseData>(
      {
        isAvailable: false,
        error: "GitHub username is not configured.",
      },
      { status: 400 }
    );
  }

  const cached = githubCache.get(username);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.data.isAvailable) {
    return NextResponse.json<GitHubResponseData>(cached.data, { headers: CACHE_HEADERS });
  }

  const headers: Record<string, string> = {
    "User-Agent": DEFAULT_USER_AGENT,
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  // Only hit GraphQL when authenticated; unauthenticated GraphQL always returns 401/403
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;

    const query = `
      query getGitHubData($username: String!) {
        user(login: $username) {
          followers { totalCount }
          following { totalCount }
          repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
            totalCount
            nodes {
              name
              stargazerCount
              primaryLanguage { name color }
            }
          }
          pinnedItems(first: 6, types: REPOSITORY) {
            nodes {
              ... on Repository {
                name
                description
                url
                stargazerCount
                primaryLanguage { name }
              }
            }
          }
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                  contributionLevel
                }
              }
            }
          }
        }
      }
    `;

    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers,
        body: JSON.stringify({ query, variables: { username } }),
        next: { revalidate: 3600 },
      });

      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            user?: {
              followers?: { totalCount?: number };
              following?: { totalCount?: number };
              repositories?: {
                totalCount?: number;
                nodes?: Array<{
                  name?: string;
                  stargazerCount?: number;
                  primaryLanguage?: { name?: string; color?: string };
                }>;
              };
              pinnedItems?: {
                nodes?: Array<{
                  name?: string;
                  description?: string;
                  url?: string;
                  stargazerCount?: number;
                  primaryLanguage?: { name?: string };
                }>;
              };
              contributionsCollection?: {
                contributionCalendar?: {
                  totalContributions?: number;
                  weeks?: Array<{
                    contributionDays?: Array<{
                      date: string;
                      contributionCount: number;
                      contributionLevel: string;
                    }>;
                  }>;
                };
              };
            };
          };
          errors?: Array<{ message: string }>;
        };

        const user = json.data?.user;
        if (user && !json.errors?.length) {
          const followers = user.followers?.totalCount ?? 0;
          const following = user.following?.totalCount ?? 0;
          const repositories = user.repositories?.totalCount ?? 0;

          let totalStars = 0;
          const languageCounts: Record<string, { count: number; color: string }> = {};
          const repoNodes = user.repositories?.nodes ?? [];

          for (const repo of repoNodes) {
            totalStars += repo.stargazerCount ?? 0;
            if (repo.primaryLanguage?.name) {
              const langName = repo.primaryLanguage.name;
              const color = repo.primaryLanguage.color ?? "#64748B";
              if (!languageCounts[langName]) {
                languageCounts[langName] = { count: 0, color };
              }
              languageCounts[langName].count += 1;
            }
          }

          const totalLangCount = Object.values(languageCounts).reduce(
            (acc, curr) => acc + curr.count,
            0
          );
          const languages: GitHubLanguage[] = Object.entries(languageCounts)
            .sort((a, b) => b[1].count - a[1].count)
            .slice(0, 5)
            .map(([name, data]) => ({
              name,
              percentage:
                totalLangCount > 0 ? Math.round((data.count / totalLangCount) * 100) : 0,
              color: data.color,
            }));

          const pinnedNodes = user.pinnedItems?.nodes ?? [];
          let pinnedRepositories: GitHubPinnedRepo[] = pinnedNodes.map((repo) => ({
            name: repo.name ?? "",
            description: repo.description ?? "",
            url: repo.url ?? `https://github.com/${username}/${repo.name ?? ""}`,
            stars: repo.stargazerCount ?? 0,
            language: repo.primaryLanguage?.name ?? "TypeScript",
          }));

          if (pinnedRepositories.length === 0 && repoNodes.length > 0) {
            pinnedRepositories = repoNodes.slice(0, 4).map((repo) => ({
              name: repo.name ?? "",
              description: "",
              url: `https://github.com/${username}/${repo.name ?? ""}`,
              stars: repo.stargazerCount ?? 0,
              language: repo.primaryLanguage?.name ?? "TypeScript",
            }));
          }

          const levelMap: Record<string, number> = {
            NONE: 0,
            FIRST_QUARTILE: 1,
            SECOND_QUARTILE: 2,
            THIRD_QUARTILE: 3,
            FOURTH_QUARTILE: 4,
          };

          const contributionCalendar: GitHubContributionDay[] = [];
          const weeks = user.contributionsCollection?.contributionCalendar?.weeks ?? [];
          let calculatedContributions = 0;
          for (const week of weeks) {
            for (const day of week.contributionDays ?? []) {
              const count = day.contributionCount ?? 0;
              calculatedContributions += count;
              const level =
                levelMap[day.contributionLevel] ??
                (count > 8 ? 4 : count > 5 ? 3 : count > 2 ? 2 : count > 0 ? 1 : 0);
              contributionCalendar.push({ date: day.date, count, level });
            }
          }

          const totalContributions =
            user.contributionsCollection?.contributionCalendar?.totalContributions ??
            calculatedContributions;

          const data: GitHubResponseData = {
            isAvailable: true,
            totalContributions,
            followers,
            following,
            repositories,
            totalStars,
            languages,
            pinnedRepositories,
            pinnedRepos: pinnedRepositories,
            contributionCalendar,
            heatmap: contributionCalendar,
          };
          githubCache.set(username, { data, timestamp: Date.now() });
          return NextResponse.json<GitHubResponseData>(data, { headers: CACHE_HEADERS });
        }
      }
    } catch {
      // Fall through cleanly to public REST / HTML fallback
    }
  }

  return await fetchFallbackGitHubData(username, headers, cached?.data);
}

async function fetchFallbackGitHubData(
  username: string,
  headers: Record<string, string>,
  staleData?: GitHubResponseData
): Promise<NextResponse<GitHubResponseData>> {
  const [{ totalContributions, contributionCalendar }, userRes, reposRes] = await Promise.all([
    fetchPublicContributions(username),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers,
      next: { revalidate: 3600 },
    }).catch(() => null),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, {
      headers,
      next: { revalidate: 3600 },
    }).catch(() => null),
  ]);

  let followers: number | null = null;
  let following: number | null = null;
  let repositories: number | null = null;
  let totalStars: number | null = null;
  let pinnedRepositories: GitHubPinnedRepo[] = [];

  if (userRes?.ok) {
    try {
      const userData = await userRes.json();
      followers = userData.followers ?? null;
      following = userData.following ?? null;
      repositories = userData.public_repos ?? null;
    } catch {
      // Ignore parse failure and rely on HTML fallback
    }
  }

  if (reposRes?.ok) {
    try {
      const reposData = (await reposRes.json()) as Array<{
        name: string;
        description: string | null;
        html_url: string;
        stargazers_count: number;
        language: string | null;
      }>;
      if (Array.isArray(reposData)) {
        totalStars = reposData.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
        if (repositories === null) repositories = reposData.length;
        pinnedRepositories = reposData.slice(0, 4).map((repo) => ({
          name: repo.name,
          description: repo.description ?? "",
          url: repo.html_url,
          stars: repo.stargazers_count ?? 0,
          language: repo.language ?? "TypeScript",
        }));
      }
    } catch {
      // Ignore parse failure
    }
  }

  // If GitHub REST API was rate-limited (403/429), scrape public github.com HTML without API limits
  if (repositories === null || pinnedRepositories.length === 0 || followers === null) {
    const htmlProfile = await fetchPublicProfileHtml(username);
    if (followers === null) followers = htmlProfile.followers;
    if (following === null) following = htmlProfile.following;
    if (repositories === null) repositories = htmlProfile.repositories;
    if (totalStars === null) totalStars = htmlProfile.totalStars;
    if (pinnedRepositories.length === 0 && htmlProfile.pinnedRepositories.length > 0) {
      pinnedRepositories = htmlProfile.pinnedRepositories;
    }
  }

  const hasAnyData =
    contributionCalendar.length > 0 ||
    repositories !== null ||
    followers !== null ||
    pinnedRepositories.length > 0;

  if (!hasAnyData) {
    if (staleData?.isAvailable) {
      return NextResponse.json<GitHubResponseData>(staleData, { headers: CACHE_HEADERS });
    }
    return NextResponse.json<GitHubResponseData>(
      {
        isAvailable: false,
        error: "GitHub stats are temporarily unavailable.",
      },
      { status: 503 }
    );
  }

  const data: GitHubResponseData = {
    isAvailable: true,
    totalContributions,
    followers,
    following,
    repositories,
    totalStars,
    languages: [],
    pinnedRepositories,
    pinnedRepos: pinnedRepositories,
    contributionCalendar,
    heatmap: contributionCalendar,
  };

  githubCache.set(username, { data, timestamp: Date.now() });
  return NextResponse.json<GitHubResponseData>(data, { headers: CACHE_HEADERS });
}
