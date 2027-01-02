// Star counts as of this visit. The built-in ones stay if GitHub cannot be reached.
// Live site only, so tests and local builds do not use up GitHub's limit of 10 requests a minute.
if (location.hostname === new URL(import.meta.env.SITE).hostname) {
  const shown = [...document.querySelectorAll<HTMLElement>('[data-stars]')];
  const query = [...new Set(shown.map((e) => `repo:abhiTronix/${e.dataset.stars}`))].join('+');
  fetch(`https://api.github.com/search/repositories?q=${query}`)
    .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
    .then(({ items }: { items: { name: string; stargazers_count: number }[] }) => {
      const stars = new Map(items.map((r) => [r.name, r.stargazers_count]));
      for (const e of shown) {
        const count = stars.get(e.dataset.stars!);
        if (count) e.textContent = count.toLocaleString('en-US');
      }
    })
    .catch(() => {});
}
