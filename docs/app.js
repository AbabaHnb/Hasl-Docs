// Hasl Documentation — Minimalist Synapse / GitBook SPA
(function () {
  const DATA = window.HASL_DOCS;
  const PAGES = DATA.pages;
  let lang = detectLang();
  let currentSlug = "introduction";
  let permMask = 5;
  let modalIdx = 0;
  let modalHits = [];

  const ICONS = {
    sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  function detectLang() {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "zh") return q;
    const saved = localStorage.getItem("hasl-docs-lang");
    if (saved === "en" || saved === "zh") return saved;
    return (navigator.language || "zh").toLowerCase().startsWith("zh") ? "zh" : "en";
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(name) {
    return name.split("/")[0].trim().replace(/[^A-Za-z0-9_.-]+/g, "-").toLowerCase();
  }

  // Render inline `code` spans inside descriptions
  function renderProse(text) {
    return esc(text).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  // Highlight Synapse-style `<returnType> func(<paramType> param)` signature
  function highlightSig(sig) {
    const out = [];
    let i = 0;
    const n = sig.length;
    while (i < n) {
      if (sig[i] === "<") {
        let depth = 1;
        let j = i + 1;
        while (j < n && depth > 0) {
          if (sig[j] === "<") depth++;
          else if (sig[j] === ">") depth--;
          j++;
        }
        out.push('<span class="t-type">' + esc(sig.slice(i, j)) + "</span>");
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(sig[i])) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_.:]/.test(sig[j])) j++;
        const word = sig.slice(i, j);
        if (sig[j] === "(") {
          out.push('<span class="t-fn">' + esc(word) + "</span>");
        } else {
          out.push(esc(word));
        }
        i = j;
        continue;
      }
      if (/[(),.]/.test(sig[i])) {
        out.push('<span class="t-op">' + esc(sig[i]) + "</span>");
        i++;
        continue;
      }
      out.push(esc(sig[i]));
      i++;
    }
    return out.join("");
  }

  // Highlight Luau code examples
  const KW = new Set(["local", "function", "end", "if", "then", "else", "elseif", "for", "in", "do", "while", "repeat", "until", "return", "break", "continue", "and", "or", "not"]);
  const BOOLS = new Set(["true", "false", "nil"]);

  function highlightLuau(code) {
    const out = [];
    let i = 0;
    const n = code.length;
    while (i < n) {
      if (code[i] === "-" && code[i + 1] === "-") {
        const end = code.indexOf("\n", i);
        const stop = end === -1 ? n : end;
        out.push('<span class="t-com">' + esc(code.slice(i, stop)) + "</span>");
        i = stop;
        continue;
      }
      if (code[i] === '"' || code[i] === "'") {
        const q = code[i];
        let j = i + 1;
        while (j < n && code[j] !== q) {
          if (code[j] === "\\") j++;
          j++;
        }
        const stop = Math.min(n, j + 1);
        out.push('<span class="t-str">' + esc(code.slice(i, stop)) + "</span>");
        i = stop;
        continue;
      }
      if (/[0-9]/.test(code[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(code[i - 1]))) {
        let j = i;
        if (code[j] === "0" && (code[j + 1] === "x" || code[j + 1] === "X")) {
          j += 2;
          while (j < n && /[0-9a-fA-F]/.test(code[j])) j++;
        } else {
          while (j < n && /[0-9.]/.test(code[j])) j++;
        }
        out.push('<span class="t-num">' + esc(code.slice(i, j)) + "</span>");
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(code[i])) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        const prev = i > 0 ? code[i - 1] : "";
        if (KW.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="t-kw">' + esc(word) + "</span>");
        } else if (BOOLS.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="t-bool">' + esc(word) + "</span>");
        } else if (code[j] === "(") {
          out.push('<span class="t-fn">' + esc(word) + "</span>");
        } else {
          out.push(esc(word));
        }
        i = j;
        continue;
      }
      out.push(esc(code[i]));
      i++;
    }
    return out.join("");
  }

  function openDrawer() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("backdrop").classList.add("open");
    document.body.classList.add("lock-scroll");
  }

  function closeDrawer() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("backdrop").classList.remove("open");
    document.body.classList.remove("lock-scroll");
  }

  function renderSidebar() {
    const sb = document.getElementById("sidebar");
    const groups = [];
    PAGES.forEach((p) => {
      const key = p.group;
      let g = groups.find((x) => x.key === key);
      if (!g) {
        g = { key, label: lang === "zh" ? p.group_zh : p.group, items: [] };
        groups.push(g);
      }
      g.items.push(p);
    });

    sb.innerHTML =
      `<div class="drawer-top">
        <span class="brand"><img class="brand-logo" src="hasl-logo.svg" width="22" height="22" alt="Hasl"><span>Hasl</span></span>
        <button class="ctrl-btn" id="drawer-close" type="button" aria-label="Close">${ICONS.close}</button>
      </div>` +
      groups
        .map(
          (g) => `
        <div class="nav-section">
          <div class="nav-heading">${esc(g.label)}</div>
          ${g.items
            .map((p) => {
              const isMono = p.slug.startsWith("hasl-") && p.slug !== "hasl-devtools";
              return `<a class="nav-item ${isMono ? "mono" : ""} ${p.slug === currentSlug ? "active" : ""}" href="#/${p.slug}">${esc(p.title[lang])}</a>`;
            })
            .join("")}
        </div>`
        )
        .join("");

    const closeBtn = document.getElementById("drawer-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  }

  function renderPermPanel() {
    const presets = [
      { m: 5, l: "Default (5)" },
      { m: 7, l: "Scene (7)" },
      { m: 39, l: "Scene + FS (39)" },
      { m: 255, l: "All (255)" },
      { m: 0, l: "None (0)" }
    ];
    const items = DATA.permissions
      .map(
        (p) => `
      <label class="perm-item">
        <input type="checkbox" value="${p.bit}" ${(permMask & p.bit) !== 0 ? "checked" : ""}>
        <code>${p.name}</code>
        <span>${esc(p[lang])}</span>
      </label>`
      )
      .join("");
    const hex = "0x" + permMask.toString(16).toUpperCase().padStart(2, "0");
    const code = `hasl_sandbox.set_default_perms(${permMask}) -- ${hex}`;
    return `
      <div class="perm-panel" id="perm-panel">
        <div class="perm-bar">
          <span>${lang === "zh" ? "权限位掩码" : "Permission Bitmask"}: <code id="perm-val">${permMask} (${hex})</code></span>
          <div class="perm-presets">
            ${presets.map((x) => `<button class="perm-chip" type="button" data-mask="${x.m}">${x.l}</button>`).join("")}
          </div>
        </div>
        <div class="perm-grid">${items}</div>
        <div class="code-frame" style="margin:0">
          <div class="code-scroll" id="perm-code">${highlightLuau(code)}</div>
          <button class="copy-icon-btn" type="button" id="perm-copy" data-copy="${esc(code)}">${ICONS.copy}</button>
        </div>
      </div>`;
  }

  function renderIntro(page) {
    const zh = lang === "zh";
    const envPages = PAGES.filter((p) => p.group === "Environment");
    const haslPages = PAGES.filter((p) => p.group === "Hasl Libraries");

    const renderCards = (list) =>
      list
        .map((p) => {
          const isMono = p.slug.startsWith("hasl-") && p.slug !== "hasl-devtools";
          return `
          <a class="index-card" href="#/${p.slug}">
            <span class="index-card-title ${isMono ? "mono" : ""}">${esc(p.title[lang])}</span>
            <span class="index-card-desc">${renderProse(p.lead[lang])}</span>
          </a>`;
        })
        .join("");

    return `
      <div class="doc-group">${esc(zh ? page.group_zh : page.group)}</div>
      <h1 class="doc-title">${esc(page.title[lang])}</h1>
      <p class="doc-lead">${renderProse(page.lead[lang])}</p>
      <hr class="doc-rule">

      <h2 class="sec-h2">${zh ? "执行环境" : "Environment"}</h2>
      <div class="index-grid">${renderCards(envPages)}</div>

      <h2 class="sec-h2">${zh ? "Hasl 库" : "Hasl Libraries"}</h2>
      <div class="index-grid">${renderCards(haslPages)}</div>`;
  }

  function renderEntry(e) {
    const id = slugify(e.name);
    const aliases =
      e.aliases && e.aliases.length
        ? `<div class="entry-aliases"><span>${lang === "zh" ? "别名:" : "Aliases:"}</span>${e.aliases
            .map((a) => `<span class="alias-tag">${esc(a)}</span>`)
            .join("")}</div>`
        : "";
    const example = e.example
      ? `<div class="code-frame example">
          <div class="code-scroll">${highlightLuau(e.example)}</div>
          <button class="copy-icon-btn" type="button" data-copy="${esc(e.example)}">${ICONS.copy}</button>
         </div>`
      : "";
    return `
      <section class="entry" id="${esc(id)}">
        <div class="entry-head">
          <h2 class="entry-name">${esc(e.name)}</h2>
          <a class="entry-link" href="#/${currentSlug}#${esc(id)}">#</a>
        </div>
        <div class="code-frame">
          <div class="code-scroll">${highlightSig(e.sig)}</div>
          <button class="copy-icon-btn" type="button" data-copy="${esc(e.sig)}">${ICONS.copy}</button>
        </div>
        <p class="entry-desc">${renderProse(e[lang])}</p>
        ${example}
        ${aliases}
      </section>`;
  }

  function renderPage(slug, anchor) {
    const idx = PAGES.findIndex((p) => p.slug === slug);
    const page = idx >= 0 ? PAGES[idx] : PAGES[0];
    currentSlug = page.slug;
    const zh = lang === "zh";
    document.getElementById("mob-toc-panel").classList.remove("open");

    let html = "";
    if (page.slug === "introduction") {
      html = renderIntro(page);
    } else {
      html = `
        <div class="doc-group">${esc(zh ? page.group_zh : page.group)}</div>
        <h1 class="doc-title">${esc(page.title[lang])}</h1>
        <p class="doc-lead">${renderProse(page.lead[lang])}</p>
        <hr class="doc-rule">
        ${page.hasPermCalc ? renderPermPanel() : ""}
        ${page.entries.map(renderEntry).join("")}`;
    }

    const prev = idx > 0 ? PAGES[idx - 1] : null;
    const next = idx >= 0 && idx < PAGES.length - 1 ? PAGES[idx + 1] : null;
    html += `
      <nav class="pager">
        ${
          prev
            ? `<a class="pager-link" href="#/${prev.slug}">
                <span class="pager-label">${zh ? "上一页" : "Previous"}</span>
                <span class="pager-name">${esc(prev.title[lang])}</span>
               </a>`
            : "<div></div>"
        }
        ${
          next
            ? `<a class="pager-link next" href="#/${next.slug}">
                <span class="pager-label">${zh ? "下一页" : "Next"}</span>
                <span class="pager-name">${esc(next.title[lang])}</span>
               </a>`
            : "<div></div>"
        }
      </nav>`;

    document.getElementById("doc-root").innerHTML = html;
    renderSidebar();
    renderToc(page);
    bindWidgets();

    if (anchor) {
      const target = document.getElementById(anchor);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.classList.remove("flash");
        void target.offsetWidth;
        target.classList.add("flash");
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  let spy = null;
  function renderToc(page) {
    const toc = document.getElementById("toc-root");
    const mobPanel = document.getElementById("mob-toc-panel");
    const mobBar = document.getElementById("mob-toc-bar");
    document.getElementById("mob-toc-label").textContent = lang === "zh" ? "本页目录" : "On this page";
    if (spy) spy.disconnect();

    const entries = Array.from(document.querySelectorAll("#doc-root .entry"));
    document.body.classList.toggle("no-toc", !entries.length);
    if (!entries.length) {
      toc.innerHTML = "";
      mobPanel.innerHTML = "";
      return;
    }

    const items = entries.map((el) => ({
      id: el.id,
      name: el.querySelector(".entry-name").textContent
    }));

    toc.innerHTML =
      `<div class="toc-head">${lang === "zh" ? "本页目录" : "On this page"}</div>` +
      `<div class="toc-items">${items
        .map((it) => `<a class="toc-a" href="#/${page.slug}#${esc(it.id)}" data-id="${esc(it.id)}">${esc(it.name)}</a>`)
        .join("")}</div>`;

    mobPanel.innerHTML = items
      .map((it) => `<a href="#/${page.slug}#${esc(it.id)}">${esc(it.name)}</a>`)
      .join("");
    mobPanel.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => mobPanel.classList.remove("open"));
    });

    const links = Array.from(toc.querySelectorAll(".toc-a"));
    spy = new IntersectionObserver(
      (list) => {
        list.forEach((e) => {
          if (e.isIntersecting) {
            links.forEach((a) => a.classList.toggle("active", a.dataset.id === e.target.id));
          }
        });
      },
      { rootMargin: "-12% 0px -78% 0px" }
    );
    entries.forEach((el) => spy.observe(el));
  }

  function bindWidgets() {
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigator.clipboard.writeText(btn.dataset.copy || "").then(() => {
          btn.innerHTML = ICONS.check;
          btn.classList.add("done");
          setTimeout(() => {
            btn.innerHTML = ICONS.copy;
            btn.classList.remove("done");
          }, 1100);
        });
      });
    });

    const panel = document.getElementById("perm-panel");
    if (panel) {
      const refresh = () => {
        let m = 0;
        panel.querySelectorAll('input[type="checkbox"]').forEach((c) => {
          if (c.checked) m |= Number(c.value);
        });
        permMask = m;
        const hex = "0x" + m.toString(16).toUpperCase().padStart(2, "0");
        const code = `hasl_sandbox.set_default_perms(${m}) -- ${hex}`;
        document.getElementById("perm-val").textContent = `${m} (${hex})`;
        document.getElementById("perm-code").innerHTML = highlightLuau(code);
        document.getElementById("perm-copy").dataset.copy = code;
      };
      panel.querySelectorAll('input[type="checkbox"]').forEach((c) => c.addEventListener("change", refresh));
      panel.querySelectorAll("[data-mask]").forEach((b) => {
        b.addEventListener("click", () => {
          const target = Number(b.dataset.mask);
          panel.querySelectorAll('input[type="checkbox"]').forEach((c) => {
            c.checked = (target & Number(c.value)) !== 0;
          });
          refresh();
        });
      });
    }
  }

  function buildIndex() {
    const out = [];
    PAGES.forEach((p) => {
      p.entries.forEach((e) => {
        out.push({
          slug: p.slug,
          anchor: slugify(e.name),
          name: e.name,
          cat: p.title[lang],
          desc: e[lang].replace(/`/g, ""),
          hay: (e.name + " " + e.sig + " " + (e.aliases || []).join(" ") + " " + e.en + " " + e.zh).toLowerCase()
        });
      });
    });
    return out;
  }

  function initSearch() {
    const modal = document.getElementById("search-modal");
    const input = document.getElementById("modal-input");
    const list = document.getElementById("modal-list");

    function updateList() {
      const q = (input.value || "").trim().toLowerCase();
      const all = buildIndex();
      modalHits = q ? all.filter((x) => x.hay.includes(q)).slice(0, 28) : all.slice(0, 12);
      modalIdx = Math.min(modalIdx, Math.max(0, modalHits.length - 1));

      if (!modalHits.length) {
        list.innerHTML = `<div class="modal-empty">${lang === "zh" ? "未找到匹配函数" : "No matching functions"}</div>`;
        return;
      }

      list.innerHTML = modalHits
        .map(
          (h, i) => `
        <a class="modal-row ${i === modalIdx ? "sel" : ""}" data-i="${i}" href="#/${h.slug}#${h.anchor}">
          <div class="modal-row-head">
            <span class="modal-row-fn">${esc(h.name)}</span>
            <span class="modal-row-cat">${esc(h.cat)}</span>
          </div>
          <div class="modal-row-desc">${esc(h.desc)}</div>
        </a>`
        )
        .join("");

      list.querySelectorAll(".modal-row").forEach((el) => {
        el.addEventListener("click", closeSearch);
        el.addEventListener("mouseenter", () => {
          modalIdx = Number(el.dataset.i);
          list.querySelectorAll(".modal-row").forEach((r, k) => r.classList.toggle("sel", k === modalIdx));
        });
      });
    }

    function openSearch() {
      closeDrawer();
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      input.placeholder = lang === "zh" ? "搜索函数或别名..." : "Search functions or aliases...";
      input.value = "";
      modalIdx = 0;
      updateList();
      setTimeout(() => input.focus(), 10);
    }

    function closeSearch() {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    }

    document.getElementById("search-btn").addEventListener("click", openSearch);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeSearch(); });
    input.addEventListener("input", () => { modalIdx = 0; updateList(); });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        modal.classList.contains("open") ? closeSearch() : openSearch();
      } else if (e.key === "/" && !modal.classList.contains("open") && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        openSearch();
      } else if (modal.classList.contains("open")) {
        if (e.key === "Escape") closeSearch();
        else if (e.key === "ArrowDown") {
          e.preventDefault();
          modalIdx = (modalIdx + 1) % Math.max(1, modalHits.length);
          updateList();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          modalIdx = (modalIdx - 1 + Math.max(1, modalHits.length)) % Math.max(1, modalHits.length);
          updateList();
        } else if (e.key === "Enter" && modalHits[modalIdx]) {
          e.preventDefault();
          const h = modalHits[modalIdx];
          closeSearch();
          window.location.hash = `#/${h.slug}#${h.anchor}`;
        }
      }
    });
  }

  function syncChrome() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.getElementById("search-label").textContent = lang === "zh" ? "搜索..." : "Search...";
    document.getElementById("lang-btn").textContent = lang === "zh" ? "EN" : "中文";
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    document.getElementById("theme-btn").innerHTML = isLight ? ICONS.moon : ICONS.sun;
  }

  function route() {
    const raw = (window.location.hash || "#/introduction").replace(/^#\/?/, "");
    const [slug, anchor] = raw.split("#");
    if (slug === currentSlug && anchor && document.getElementById(anchor)) {
      const el = document.getElementById(anchor);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
      return;
    }
    renderPage(slug || "introduction", anchor || "");
  }

  function init() {
    const savedTheme = localStorage.getItem("hasl-docs-theme");
    if (savedTheme === "light" || (!savedTheme && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches)) {
      document.documentElement.setAttribute("data-theme", "light");
    }

    document.getElementById("theme-btn").addEventListener("click", () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("hasl-docs-theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("hasl-docs-theme", "light");
      }
      syncChrome();
    });

    document.getElementById("lang-btn").addEventListener("click", () => {
      lang = lang === "zh" ? "en" : "zh";
      localStorage.setItem("hasl-docs-lang", lang);
      syncChrome();
      renderPage(currentSlug, "");
    });

    document.getElementById("menu-btn").addEventListener("click", openDrawer);
    document.getElementById("backdrop").addEventListener("click", closeDrawer);
    document.getElementById("sidebar").addEventListener("click", (e) => {
      if (e.target.closest(".nav-item")) closeDrawer();
    });

    document.getElementById("mob-toc-btn").addEventListener("click", () => {
      document.getElementById("mob-toc-panel").classList.toggle("open");
    });

    window.addEventListener("hashchange", route);
    initSearch();
    syncChrome();
    route();
  }

  init();
})();
