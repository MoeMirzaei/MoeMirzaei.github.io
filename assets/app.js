// Fills the page from data/*.json. data/orcid.json is refreshed daily by the GitHub Action.
const ORCID_ID = "0000-0002-8083-2653";

const ICONS = {
  scholar: '<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#4285F4"/><path fill="#fff" d="M12 4 3 10.5l3.7 2.7A6 6 0 0 1 12 10a6 6 0 0 1 5.3 3.2L21 10.5z"/><circle cx="12" cy="16" r="4" fill="#fff"/></svg>',
  orcid: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#A6CE39"/><path fill="#fff" d="M7.5 6.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zM6.8 9.6h1.4v7.9H6.8zM10 9.6h3.3c3.1 0 4.5 2.2 4.5 3.95 0 1.9-1.5 3.95-4.5 3.95H10zm1.4 1.25v5.4h1.9c2.4 0 3-1.8 3-2.7 0-1.5-1-2.7-3-2.7z"/></svg>',
  wos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg>',
  researchgate: '<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#00CCBB"/><text x="11" y="17" font-family="Georgia,serif" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">R</text><text x="17.5" y="11" font-family="Georgia,serif" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">G</text></svg>',
  linkedin: '<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#0A66C2"/><path fill="#fff" d="M6.2 9.4h2.6V18H6.2zM7.5 5.3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM10.4 9.4h2.5v1.2c.4-.7 1.3-1.4 2.6-1.4 2.7 0 3.2 1.8 3.2 4.1V18h-2.6v-4.2c0-1 0-2.3-1.4-2.3s-1.7 1.1-1.7 2.2V18h-2.6z"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.8 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>',
};
const LABELS = { scholar: "Google Scholar", orcid: "ORCID", wos: "Web of Science", researchgate: "ResearchGate", linkedin: "LinkedIn", github: "GitHub" };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function getJSON(url, opts) {
  try {
    const r = await fetch(url, opts);
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

const CV_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14"/></svg>';

const MAIL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';

// One row: CV, LinkedIn, Email, GitHub, then academic profiles (wraps as needed).
function renderLinks(links, el, cv, email) {
  const btn = (k) => links[k] ? `<a class="btn" href="${esc(links[k])}" target="_blank" rel="noopener">${ICONS[k] || ""}${LABELS[k] || k}</a>` : "";
  const row1 = (cv ? `<a class="btn btn-cv" href="${esc(cv)}" target="_blank" rel="noopener">${CV_ICON}Download CV</a>` : "") +
    btn("linkedin") +
    (email ? `<a class="btn" href="mailto:${esc(email)}">${MAIL_ICON}Email</a>` : "") +
    btn("github");
  const row2 = ["orcid", "scholar", "wos", "researchgate"].map(btn).join("");
  el.innerHTML = `<div class="link-row">${row1}${row2}</div>`;
}

// Turn advisor names into links to their pages (names come from profile.json "people").
function linkPeople(html, people) {
  for (const [name, url] of Object.entries(people || {})) {
    html = html.split(esc(name)).join(`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`);
  }
  return html;
}

// Photo viewer for News galleries
const LB = { list: [], i: 0 };
function lbShow() {
  $("lb-img").src = LB.list[LB.i];
  $("lb-count").textContent = LB.list.length > 1 ? `${LB.i + 1} / ${LB.list.length}` : "";
}
function lbOpen(list, i) { LB.list = list; LB.i = i; lbShow(); $("lightbox").hidden = false; document.body.style.overflow = "hidden"; }
function lbClose() { $("lightbox").hidden = true; document.body.style.overflow = ""; }
function lbStep(d) { LB.i = (LB.i + d + LB.list.length) % LB.list.length; lbShow(); }
document.addEventListener("keydown", (e) => {
  if ($("lightbox").hidden) return;
  if (e.key === "Escape") lbClose(); else if (e.key === "ArrowLeft") lbStep(-1); else if (e.key === "ArrowRight") lbStep(1);
});

function renderNews(p) {
  const posts = p.news || [], shown = p.newsShown || 3;
  if (!posts.length) { $("news").hidden = true; return; }
  if (p.linkedinActivity) $("li-activity").href = p.linkedinActivity;
  const post = (n, k) => {
    const imgs = n.images || [], vis = imgs.slice(0, 4), extra = imgs.length - vis.length;
    const gal = vis.map((src, i) => `<button type="button" data-post="${k}" data-i="${i}" aria-label="Open photo ${i + 1} of ${imgs.length}"><img src="${esc(src)}" alt="" loading="lazy">${i === 3 && extra > 0 ? `<span class="plus">+${extra}</span>` : ""}${i === 0 && imgs.length > 1 ? `<span class="plus plus-m">+${imgs.length - 1}</span>` : ""}</button>`).join("");
    return `<li class="post${imgs.length ? "" : " no-img"}" id="news-${esc(n.id || "")}">
      ${imgs.length ? `<div class="gallery n${vis.length}">${gal}</div>` : ""}
      <div class="post-body">
        <span class="when">${esc(n.when)}</span>
        <h3>${esc(n.title)}</h3>
        <p>${linkPeople(esc(n.text), p.people)}</p>
        ${n.link ? `<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(n.linkLabel || "Read on LinkedIn →")}</a>` : ""}
        <div class="tags">${(n.tags || []).map((t) => `<span>#${esc(t)}</span>`).join("")}</div>
      </div>
    </li>`;
  };
  const draw = (all) => { $("news-list").innerHTML = (all ? posts : posts.slice(0, shown)).map(post).join(""); };
  draw(false);
  $("news-list").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-post]"); if (!b) return;
    lbOpen(posts[+b.dataset.post].images, +b.dataset.i);
  });
  let open = false;
  const btn = $("news-more");
  const setOpen = (v) => { open = v; draw(open); btn.textContent = open ? "Show fewer" : `See all ${posts.length} updates`; };
  if (posts.length > shown) { btn.hidden = false; setOpen(false); btn.onclick = () => setOpen(!open); }
  // Jump from a talk/poster card to its news post
  window.goToNews = (id) => {
    if (!open && posts.length > shown) setOpen(true);
    const el = document.getElementById(`news-${id}`); if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-news]"); if (!a) return;
    e.preventDefault(); window.goToNews(a.dataset.news);
  });
  const lb = $("lightbox");
  lb.querySelector(".lb-close").onclick = lbClose;
  lb.querySelector(".lb-prev").onclick = () => lbStep(-1);
  lb.querySelector(".lb-next").onclick = () => lbStep(1);
  lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
}

document.addEventListener("click", (ev) => {
  const b = ev.target.closest("button.exp-img"); if (!b) return;
  lbOpen(JSON.parse(b.dataset.imgs), 0);
});

function renderProfile(p) {
  renderNews(p);
  $("name").textContent = p.name;
  $("tagline").textContent = p.tagline;
  if (p.photo) $("photo").src = p.photo;
  $("interests").innerHTML = p.interests.map((i) => `<li>${esc(i)}</li>`).join("");
  renderLinks(p.links, $("links"), p.cv, p.email);
  renderLinks(p.links, $("links-footer"), p.cv, p.email);
  $("contact-linkedin").href = p.links.linkedin;
  const sk = p.skills || [];
  $("skills").innerHTML = Array.isArray(sk)
    ? sk.map((s) => `<li>${esc(s)}</li>`).join("")
    : Object.entries(sk).map(([cat, items]) => `<li class="skill-group"><span class="skill-cat">${esc(cat)}</span><ul class="chips chips-quiet">${items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></li>`).join("");
  const L = (t) => linkPeople(esc(t), p.people);
  const card = (l) => `<li><b>${esc(l.role)}</b><span class="org">${L(l.org)}</span>${l.file ? `<a class="view" href="${esc(l.file)}" target="_blank" rel="noopener">${esc(l.fileLabel || "View certificate →")}</a>` : ""}${l.verify ? `<a class="view" href="${esc(l.verify)}" target="_blank" rel="noopener">Verify online →</a>` : ""}${l.news ? `<a class="view" href="#news-${esc(l.news)}" data-news="${esc(l.news)}">See photos in News →</a>` : ""}<span class="when">${esc(l.when)}</span></li>`;
  $("teaching").innerHTML = (p.teaching || []).map(card).join("");
  const badgeCard = (l) => `<li><span class="badge">${esc(l.badge || l.role.slice(0, 3))}</span><div class="badge-body"><b>${esc(l.role)}</b><span class="org">${L(l.org)}</span><span class="when">${esc(l.when)}</span>${l.file ? `<a class="view" href="${esc(l.file)}" target="_blank" rel="noopener">${esc(l.fileLabel || "View →")}</a>` : ""}${l.news ? `<a class="view" href="#news-${esc(l.news)}" data-news="${esc(l.news)}">See photos in News →</a>` : ""}</div></li>`;
  $("leadership").innerHTML = (p.leadership || []).map(badgeCard).join("");
  $("talks").innerHTML = (p.talks || []).map(card).join("");
  $("awards").innerHTML = (p.awards || []).map(card).join("");
  if (!(p.awards || []).length) $("awards-sec").hidden = true;
  $("memberships").innerHTML = (p.memberships || []).map(badgeCard).join("");
  const certs = p.certificates || [], shown = p.certificatesShown || 3;
  const drawCerts = (all) => { $("certificates").innerHTML = (all ? certs : certs.slice(0, shown)).map(card).join(""); };
  drawCerts(false);
  if (certs.length > shown) {
    const btn = $("cert-more"); btn.hidden = false; let open = false;
    btn.textContent = `See all ${certs.length} certificates`;
    btn.onclick = () => { open = !open; drawCerts(open); btn.textContent = open ? "Show fewer" : `See all ${certs.length} certificates`; };
  }
  $("edu").innerHTML = (p.education || []).map((e) => `
    <li>
      <div><h3>${esc(e.degree)}</h3><div class="school">${esc(e.school)}</div>${e.note ? `<div class="note">${linkPeople(esc(e.note), p.people)}</div>` : ""}${e.file ? `<a class="edu-file" href="${esc(e.file)}" target="_blank" rel="noopener">${esc(e.fileLabel || "View document →")}</a>` : ""}</div>
      <div class="when">${esc(e.when)}</div>
    </li>`).join("");
  if (p.email) { $("contact-email").href = `mailto:${p.email}`; $("contact-email").textContent = p.email; }
  if (p.languages) $("languages").textContent = p.languages;

  $("timeline").innerHTML = p.experience.map((e) => `
    <li class="item${e.image || e.images ? "" : " no-img"}">
      <div>
        ${e.when ? `<div class="when">${esc(e.when)}</div>` : ""}
        <h3>${esc(e.role)}</h3>
        <div class="org">${linkPeople(esc(e.org), p.people)}</div>
        <p>${esc(e.text)}</p>
        ${e.link ? `<a class="more" href="${esc(e.link.url)}" target="_blank" rel="noopener">${esc(e.link.label)} →</a>` : ""}
      </div>
      ${(() => { const imgs = e.images || (e.image ? [e.image] : []); if (!imgs.length) return "";
        return `<button type="button" class="exp-img" data-imgs="${esc(JSON.stringify(imgs))}" aria-label="Open photos"><img src="${esc(imgs[0])}" alt="" loading="lazy">${imgs.length > 1 ? `<span class="plus plus-c">+${imgs.length - 1}</span>` : ""}</button>`; })()}
    </li>`).join("");
}

// Fallback: read ORCID directly in the browser if the saved file is empty.
async function liveOrcidWorks() {
  const d = await getJSON(`https://pub.orcid.org/v3.0/${ORCID_ID}/works`, { headers: { Accept: "application/json" } });
  if (!d) return null;
  return (d.group || []).map((g) => {
    const s = (g["work-summary"] || [])[0] || {};
    const ids = s["external-ids"]?.["external-id"] || [];
    const doi = ids.find((i) => i["external-id-type"] === "doi")?.["external-id-value"];
    return {
      title: s.title?.title?.value || "Untitled",
      venue: s["journal-title"]?.value || "",
      year: s["publication-date"]?.year?.value || "",
      type: (s.type || "").replace(/-/g, " "),
      doi,
      url: doi ? `https://doi.org/${doi}` : s.url?.value,
    };
  }).sort((a, b) => (b.year || "0").localeCompare(a.year || "0"));
}

// ORCID titles typed in ALL CAPS read badly; show them in sentence case.
const fixCase = (t) => (t && t === t.toUpperCase() && /[A-Z]{4}/.test(t))
  ? t.toLowerCase().replace(/(^|[:.?!]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase())
  : t;

function applyOverrides(works, overrides) {
  (works || []).forEach((w) => {
    const o = (overrides || []).find((o) => w.title.toLowerCase().startsWith(o.match.toLowerCase()));
    if (o) ["type", "venue", "year", "url", "links"].forEach((k) => { if (o[k]) w[k] = o[k]; });
  });
  return (works || []).sort((a, b) => String(b.year || "0").localeCompare(String(a.year || "0")));
}

function renderReviews(pr, names, docs = []) {
  if (!pr || !pr.total) return;   // hidden until ORCID lists at least one review
  names = names || {};
  const kinds = { journal: { n: 0, v: [] }, conference: { n: 0, v: [] } };
  (pr.venueList || []).forEach((v) => {
    const info = names[v.groupId] || names[v.id] || {};
    const k = info.kind === "conference" ? "conference" : "journal";
    kinds[k].n += v.count;
    kinds[k].v.push(`${info.name || v.name || v.groupId.replace("issn:", "ISSN ")} (${v.count})`);
  });
  const years = Object.keys(pr.byYear || {}).sort((a, b) => b - a);
  const span = years.length ? (years.length > 1 ? `${years[years.length - 1]}–${years[0]}` : years[0]) : "";
  const stat = (n, label, sub) => `<div class="stat"><b>${esc(n)}</b><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
  $("review-stats").innerHTML = `<div class="stat-total"><b>${esc(pr.total)}</b><span>total reviews</span></div>` +
    (span ? stat(span, "active years") : "") +
    (kinds.journal.n ? stat(kinds.journal.n, "journal reviews", kinds.journal.v.join(" · ")) : "") +
    (kinds.conference.n ? stat(kinds.conference.n, "conference reviews", kinds.conference.v.join(" · ")) : "");
  $("review-meta").innerHTML = `Verified via <a href="https://orcid.org/${ORCID_ID}" target="_blank" rel="noopener">ORCID</a> and Web of Science`;
  if (docs.length) $("review-meta").innerHTML += docs.map((d) => `<br>📄 <a href="${esc(d.file)}" target="_blank" rel="noopener">${esc(d.label)}</a>${d.url ? ` · <a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.urlLabel || "Source")}</a>` : ""}`).join("");
  $("reviews").hidden = false;
}

function renderPubs(works, updated) {
  (works || []).forEach((w) => { w.title = fixCase(w.title); });
  const list = $("pubs");
  const meta = $("pub-meta");
  if (!works || !works.length) {
    meta.textContent = "";
    list.innerHTML = `<li class="empty">Publications will appear here once they are on <a href="https://orcid.org/${ORCID_ID}">ORCID</a>.</li>`;
    return;
  }
  meta.innerHTML = `${works.length} item${works.length > 1 ? "s" : ""} · from <a href="https://orcid.org/${ORCID_ID}" target="_blank" rel="noopener">ORCID</a>`;
  if (updated) $("updated").textContent = `Last sync ${updated}`;

  const draw = (type) => {
    const shown = type === "all" ? works : works.filter((w) => w.type === type);
    list.innerHTML = shown.map((w) => `
      <li class="pub">
        <div class="pub-year">${esc(w.year)}</div>
        <div>
          <div class="pub-title">${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.title)}</a>` : esc(w.title)}</div>
          <div class="pub-venue">${esc(w.venue)}${w.type ? `<span class="tag">${esc(w.type)}</span>` : ""}</div>
          ${(w.links || []).length ? `<div class="pub-links">${w.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>` : ""}
        </div>
      </li>`).join("");
  };

  const types = [...new Set(works.map((w) => w.type).filter(Boolean))];
  if (types.length > 1) {
    const f = $("pub-filters");
    f.hidden = false;
    f.innerHTML = ["all", ...types].map((t, i) => `<button type="button" data-t="${esc(t)}" aria-pressed="${i === 0}">${esc(t)}</button>`).join("");
    f.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      f.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      draw(b.dataset.t);
    });
  }
  draw("all");
}

(async () => {
  $("year").textContent = new Date().getFullYear();
  const [profile, orcid] = await Promise.all([getJSON("data/profile.json"), getJSON("data/orcid.json")]);
  if (profile) renderProfile(profile);

  let works = orcid?.works;
  if (!works || !works.length) works = await liveOrcidWorks();
  renderPubs(applyOverrides(works, profile?.pubOverrides), orcid?.updated);
  renderReviews(orcid?.peerReviews, profile?.reviewVenues, profile?.reviewDocs || []);
})();


// ===== Progress bar, active dock icon, theme switch, animated hero =====
(function () {
  const bar = document.getElementById("progress");
  const links = [...document.querySelectorAll("#dock a")];
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let cur = "top";
    for (const a of links) {
      const el = a.dataset.sec === "top" ? null : document.getElementById(a.dataset.sec);
      if (el && !el.hidden && el.getBoundingClientRect().top < innerHeight * 0.4) cur = a.dataset.sec;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = "contact";
    links.forEach((a) => a.classList.toggle("active", a.dataset.sec === cur));
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  setTimeout(onScroll, 300);

  // Light / dark switch (remembers the choice on this browser)
  const root = document.documentElement;
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.getElementById("theme-toggle").addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });

  // Rotating research words
  const words = ["Traffic Safety", "Traffic Operations", "Intelligent Transportation Systems", "Computer Vision & AI", "Human Factors", "Connected Vehicles"];
  const rot = document.getElementById("rotator");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rot && !still) {
    let w = 0, i = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1;
      rot.textContent = word.slice(0, i);
      let wait = del ? 35 : 70;
      if (!del && i === word.length) { del = true; wait = 1800; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2200);
  }

  // Hero background: moving "traffic" dots that link up like a network
  const cv = document.getElementById("hero-bg");
  if (!cv || still) return;
  const ctx = cv.getContext("2d");
  let W, H, dots = [], dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, W * H / 14000));
    dots = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, r: 1.5 + Math.random() * 2, c: Math.random() < .5 ? "242,177,52" : "106,168,255" }));
  };
  size(); new ResizeObserver(size).observe(cv);
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  const draw = () => {
    requestAnimationFrame(draw);
    if (!visible || document.hidden) return;
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > W) d.vx *= -1;
      if (d.y < 0 || d.y > H) d.vy *= -1;
    }
    for (let a = 0; a < dots.length; a++) for (let b = a + 1; b < dots.length; b++) {
      const dx = dots[a].x - dots[b].x, dy = dots[a].y - dots[b].y, d2 = dx * dx + dy * dy;
      if (d2 < 13000) { ctx.strokeStyle = `rgba(106,140,200,${.22 * (1 - d2 / 13000)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dots[a].x, dots[a].y); ctx.lineTo(dots[b].x, dots[b].y); ctx.stroke(); }
    }
    for (const d of dots) { ctx.fillStyle = `rgba(${d.c},.55)`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill(); }
  };
  draw();
})();
