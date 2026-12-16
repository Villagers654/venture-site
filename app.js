// Renders the charts and game grid from data.js, and the download section from release.json
// (written by the Pages workflow from the GitHub Releases API).
(() => {
  const ALL = window.VENTURE_DATA;
  // Only the compatibility grid switches platforms. FPS charts use Windows.
  const PLAT = {
    // ran: competitor j reached gameplay; tried: it was attempted (counts toward that runtime's total).
    // list: the grid's games; testing: not yet validated on this platform (shown muted, left out of the totals).
    windows: { runtimes: ALL.runtimes, h2h: ALL.h2h, hw: null, fps: (g) => g[2], list: ALL.games, testing: () => false,
      ran: (g, j) => g[3] && g[3][j], tried: (g, j) => !g[3] || g[3][j] !== null },
    linux: { runtimes: ALL.linux.runtimes, h2h: ALL.linux.h2h, hw: ALL.linux.hw,
      testing: (g) => ALL.linux.testing.includes(g[1]),
      list: [...ALL.games, ...ALL.linux.extra].sort((a, b) => ALL.linux.testing.includes(a[1]) - ALL.linux.testing.includes(b[1])),
      fps: (g) => (ALL.linux.games[g[1]] || [null])[0], ran: (g, j) => j === 0 && (ALL.linux.games[g[1]] || [])[1],
      tried: () => true },  // Refract Waydroid was attempted on every Linux title
  };
  // Grid order (data.js "order"); on Linux the games still being tested go last.
  const rank = (g) => ALL.order.indexOf(g[1]);
  PLAT.windows.list = [...PLAT.windows.list].sort((a, b) => rank(a) - rank(b));
  PLAT.linux.list = [...PLAT.linux.list].sort((a, b) => PLAT.linux.testing(a) - PLAT.linux.testing(b) || rank(a) - rank(b));
  let D = PLAT.windows, metric = "fps";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const marks = (m) => (m ? `<sup>${[...m].map((c) => (c === "*" ? esc(c) : `<small>${esc(c)}</small>`)).join("")}</sup>` : "");

  const hwDefault = $("hw").textContent;
  // A cell is [fps, low, marks] or null (did not run).
  const ran = (x) => Array.isArray(x);
  const best = (g, k) => Math.max(...g.v.slice(1).filter(ran).map((x) => x[k]));

  // Performance chart with a metric toggle.
  const MARKS = { "*": "fewer pixels", "†": "modified to run", "‡": "configuration changed to run", "§": "different field of view" };
  const TITLE = { fps: "Fastest in <em>every</em> game.", low: "Always <em>smooth.</em>" };
  const SUB = {
    fps: "Average fps. Higher is better.",
    low: "Slowest 1% of frames. Higher is better.",
  };
  // Both headlines share one height (the taller one) so the toggle below never moves.
  function fitTitle() {
    const h = $("metric-title"), cur = h.innerHTML;
    h.style.minHeight = "";
    const tall = Math.max(...Object.values(TITLE).map((t) => { h.innerHTML = t; return h.offsetHeight; }));
    h.innerHTML = cur; h.style.minHeight = tall + "px";
  }
  addEventListener("resize", fitTitle);
  document.fonts.ready.then(fitTitle);
  function chart() {
    const D = PLAT.windows;
    $("legend").innerHTML = D.runtimes.map((r, i) => `<span><i class="${i ? "c" + i : "v"}"></i>${esc(r)}</span>`).join("");
    $("hw").textContent = hwDefault;
    const k = metric === "low" ? 1 : 0;
    const max = Math.max(...D.h2h.flatMap((g) => g.v.filter(ran).map((x) => x[k])));
    // Sort by Venture’s result for the selected metric.
    const games = [...D.h2h].sort((a, b) => a.v[0][k] - b.v[0][k]);
    // Always one row; past 30 bars (5 games of 5 runtimes) the bars, gaps and labels tighten.
    $("chart").style.setProperty("--n", games.length);
    $("chart").classList.toggle("dense", games.length * D.runtimes.length > 30);
    $("chart").innerHTML = games.map((g) => {
      const b = best(g, k), ratio = g.v[0][k] / b;
      const gmax = Math.max(...g.v.filter(ran).map((x) => x[k]));
      // Each bar sits in a slot with its runtime's name (shown only by the phone layout's horizontal rows).
      const cols = g.v.map((x, i) => `<div class="slot"><span class="rn">${esc(D.runtimes[i])}</span>${x
        ? `<div class="col ${i ? "c" + i : "v"}" style="--h:${(x[k] / max) * 100}%;--g:${(x[k] / gmax) * 100}%" title="${esc(D.runtimes[i])}: ${x[k]}"><b>${x[k]}${marks(x[2])}</b></div>`
        : `<div class="col dnf" title="${esc(D.runtimes[i])}: did not run"><b>DNF</b></div>`}</div>`).join("");
      return `<div class="group"><div class="cols">${cols}</div><div class="gname">${esc(g.short)}<span>${b > 0 ? ratio.toFixed(1) + "× faster" : "Only on Venture"}</span></div></div>`;
    }).join("");
    // Footnotes: only the marks this platform's chart uses.
    const used = D.h2h.flatMap((g) => g.v).filter(ran).map((x) => x[2] || "").join("");
    $("marks").innerHTML = Object.entries(MARKS).filter(([m]) => used.includes(m)).map(([m, t]) => `<b>${m}</b> ${t}`).join(" · ");
    $("metric-sub").textContent = SUB[metric];
    $("metric-title").innerHTML = TITLE[metric];
  }
  document.querySelectorAll("[data-metric]").forEach((btn) => btn.addEventListener("click", () => {
    document.querySelectorAll("[data-metric]").forEach((b) => b.setAttribute("aria-selected", b === btn));
    metric = btn.dataset.metric; chart();
  }));

  // Compatibility totals and grid.
  function games() {
    $("hw-games").textContent = D.hw || hwDefault;
    const G = D.list.filter((g) => !D.testing(g)), comp = D.runtimes.slice(1).map((r, j) => j);
    const total = [G.length, ...comp.map((j) => G.filter((g) => D.ran(g, j)).length)];
    const tried = [G.length, ...comp.map((j) => G.filter((g) => D.tried(g, j)).length)];
    $("totals").innerHTML = D.runtimes.map((r, i) => {
      return `<div class="t${i ? "" : " v"}"><span>${esc(r)}</span><div class="tb"><i style="width:${(total[i] / tried[i]) * 100}%"></i></div><b>${total[i]} / ${tried[i]}</b></div>`;
    }).join("");
    // Games no competitor ran (at least one attempted it).
    const only = G.filter((g) => comp.some((j) => D.tried(g, j)) && !comp.some((j) => D.ran(g, j))).length;
    $("only").hidden = !only; $("only-n").textContent = only;
    $("grid").innerHTML = D.list.map((g) => {
      const fps = D.fps(g), test = D.testing(g), img = g[1];
      return `<figure class="tile${test ? " testing" : ""}"><img src="assets/games/${img}.${img==="h3vr2"?"webp":"jpg"}" alt="" loading="lazy" width="640" height="360">
      <figcaption><span>${esc(g[0])}</span><b>${test ? "Testing" : fps == null ? "Runs" : fps + "<small>fps</small>"}</b></figcaption></figure>`;
    }).join("");
    fitGrid();
  }
  // Every grid row holds the same number of games: of the column counts that divide the count, the one
  // whose tiles come closest to 1.4x --tile-min, never narrower than 0.6x.
  function fitGrid() {
    const grid = $("grid"), css = getComputedStyle(grid), n = grid.children.length;
    const min = parseFloat(css.getPropertyValue("--tile-min")), gap = parseFloat(css.columnGap) || 0;
    let cols = 1, best = Infinity;
    for (let d = 1; d <= n; d++) {
      const w = (grid.clientWidth - gap * (d - 1)) / d, off = Math.abs(Math.log(w / (1.4 * min)));
      if (n % d || w < 0.6 * min) continue;
      if (off < best) { best = off; cols = d; }
    }
    grid.style.setProperty("--cols", cols);
  }
  addEventListener("resize", fitGrid);
  document.querySelectorAll("[data-platform]").forEach((btn) => btn.addEventListener("click", () => {
    document.querySelectorAll("[data-platform]").forEach((b) => b.setAttribute("aria-selected", b.dataset.platform === btn.dataset.platform));
    D = PLAT[btn.dataset.platform]; games();
    // The Linux machine is much slower: say so the first time a visit switches to Linux.
    const note = $("linux-note");
    if (D === PLAT.linux && !note.dataset.seen && note.showModal) { note.dataset.seen = "1"; note.showModal(); }
  }));
  // A click outside the box (on the backdrop) closes it too.
  $("linux-note").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close();
  });
  chart(); games();

  // Repository links: from release.json, else the Venture repo named on <html data-repo>.
  const repoUrl = (rel) => "https://github.com/" + ((rel && rel.repo) || document.documentElement.dataset.repo);

  // The visitor's platform: Android, Linux (x86-64 or Arm), else Windows. Chromium reports every Linux as
  // x86_64 in its user agent and gives the real processor only through userAgentData; Firefox names it.
  const uaText = navigator.userAgent || "";
  const uaPlat = (navigator.userAgentData && navigator.userAgentData.platform) || uaText;
  const LABEL = { windows: "Windows", "linux-x86_64": "Linux x64", "linux-aarch64": "Linux Arm", android: "Android" };
  let target = /android/i.test(uaText) ? "android"
    : /linux/i.test(uaPlat) ? (/aarch64|arm64|armv8/i.test(uaText) ? "linux-aarch64" : "linux-x86_64") : "windows";
  let release = null;
  const label = () => {
    const p = release && release.platforms && release.platforms[target];
    // A platform only an alpha has a package for (Linux Arm and Android before 0.3.0) says so.
    document.querySelector("[data-dl-label]").textContent =
      "Download for " + LABEL[target] + (p && p.prerelease && !(release && release.prerelease) ? " (alpha)" : "");
  };
  label();

  // Each platform's button downloads its package from release.json's platforms (Windows: the installer;
  // Linux: the AppImage; Android: the APK). No package for it: that release's page, else the releases page.
  function render(rel) {
    release = rel;
    const repo = repoUrl(rel);
    document.querySelectorAll("[data-repo]").forEach((a) => (a.href = repo));
    document.querySelectorAll("[data-releases], [data-dl]").forEach((a) => (a.href = repo + "/releases"));
    document.querySelectorAll("[data-issues]").forEach((a) => (a.href = repo + "/issues"));
    const pick = rel && rel.platforms && rel.platforms[target];
    const href = pick ? pick.url : rel && rel.html_url;
    if (href) document.querySelectorAll("[data-dl]").forEach((a) => (a.href = href));
    label();
  }
  if (target === "linux-x86_64" && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues)
    navigator.userAgentData.getHighEntropyValues(["architecture"]).then((v) => {
      if (/arm/i.test(v.architecture || "")) { target = "linux-aarch64"; if (release) render(release); else label(); }
    }).catch(() => {});

  // Download counter: the app packages of every published release (installer, zip, Linux packages, APK), not
  // checksums or the layoutlib zips the launcher fetches itself. GitHub counts every download, not unique people.
  // The build's number from release.json shows first; the page then asks the GitHub API itself and again every
  // minute while visible. Unchanged answers come back 304 (the browser revalidates by ETag), which GitHub does not
  // count against its 60-an-hour limit.
  const PACKAGE = /(setup\.exe|\.zip|\.appimage|\.tar\.gz|\.flatpak|\.deb|\.rpm|\.apk)$/i;
  const isPackage = (name) => PACKAGE.test(name) && !/layoutlib/i.test(name);
  let shown = 0;
  function showTotal(n) {
    if (!(n > 0) || n === shown) return;
    const el = document.querySelector("[data-dl-total]"), from = shown, t0 = performance.now();
    const fmt = (v) => Math.round(v).toLocaleString("en-US");
    shown = n; $("dl-count").hidden = false;
    // Counts up from the last number (from 0 only when no number showed yet and motion is allowed).
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(n); return; }
    const step = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = fmt(from + (n - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  async function liveTotal(repo) {
    let total = 0;
    for (let page = 1; page <= 10; page++) {
      const r = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`, { cache: "no-cache" });
      if (!r.ok) return 0;
      const list = await r.json();
      for (const rel of list) if (!rel.draft) for (const a of rel.assets || []) if (isPackage(a.name)) total += a.download_count || 0;
      if (list.length < 100) return total;
    }
    return total;
  }

  fetch("release.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((rel) => {
    render(rel);
    showTotal(rel && rel.downloads);
    const repo = (rel && rel.repo) || document.documentElement.dataset.repo;
    const poll = () => { if (!document.hidden) liveTotal(repo).catch(() => 0).then(showTotal); };
    poll(); setInterval(poll, 60000);
    document.addEventListener("visibilitychange", poll);
  });
})();
