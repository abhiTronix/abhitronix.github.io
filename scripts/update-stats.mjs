// Refreshes src/data/github.json: pinned repos, stars and download counts.
// Needs GITHUB_TOKEN, or a signed-in gh CLI. Fails without touching the file if any source is down.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const token = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
const get = async (url, init) => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};
const repo = '... on Repository { name description url homepageUrl stargazerCount forkCount createdAt primaryLanguage { name } licenseInfo { spdxId } }';
const { data, errors } = await get('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `Bearer ${token}` },
  body: JSON.stringify({
    query: `{ user(login: "abhiTronix") {
      pinnedItems(first: 6, types: REPOSITORY) { nodes { ${repo} } }
      toolchains: repository(name: "raspberry-pi-cross-compilers") { ${repo} }
    } }`,
  }),
});
if (errors) throw new Error(JSON.stringify(errors));
const pypi = async (name) => (await get(`https://pepy.tech/api/v2/projects/${name}`)).total_downloads;
const today = new Date().toISOString().slice(0, 10);
const sourceforge = async (name) =>
  (await get(`https://sourceforge.net/projects/${name}/files/stats/json?start_date=2018-01-01&end_date=${today}`)).total;

const downloads = {
  vidgear: await pypi('vidgear'),
  deffcode: await pypi('deffcode'),
  'raspberry-pi-cross-compilers': await sourceforge('raspberry-pi-cross-compilers'),
};
const { pinnedItems, toolchains } = data.user;
if (!pinnedItems.nodes.length || Object.values(downloads).some((n) => !(n > 0))) throw new Error('Incomplete data');
writeFileSync(
  new URL('../src/data/github.json', import.meta.url),
  `${JSON.stringify({ updated: today, downloads, toolchains, pinned: pinnedItems.nodes }, null, 2)}\n`,
);
