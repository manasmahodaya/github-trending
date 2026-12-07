// Builds data.json from GitHub's official Search API: repositories created in each window,
// ranked by stars. This approximates GitHub Trending; it is not the github.com/trending list.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'github-trending-page/1.0' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const isoDay = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000);

async function fetchWindow(days, perPage = 25) {
  const q = `created:>=${isoDay(daysAgo(days))} archived:false fork:false`;
  const url = `https://api.github.com/search/repositories?${new URLSearchParams({ q, sort: 'stars', order: 'desc', per_page: String(perPage) })}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub search returned HTTP ${res.status} for the last ${days} days`);
  const json = await res.json();
  return json.items.map((r) => ({
    name: r.full_name,
    url: r.html_url,
    description: r.description || '',
    language: r.language || null,
    stars: r.stargazers_count,
    forks: r.forks_count,
    created: r.created_at,
    topics: (r.topics || []).slice(0, 5),
  }));
}

const data = {
  generatedAt: new Date().toISOString(),
  method: 'Repositories created in the window, ranked by stars, from the official GitHub Search API. Not the github.com/trending list.',
  windows: {
    '7': await fetchWindow(7),
    '30': await fetchWindow(30),
  },
};
await writeFile(path.join(root, 'data.json'), JSON.stringify(data, null, 2) + '\n');
console.log(`Wrote data.json: ${data.windows['7'].length} repos (7 days), ${data.windows['30'].length} repos (30 days)`);
