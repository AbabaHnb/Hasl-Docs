(function () {
  const DATA = window.HASL_DOCS;
  let currentLang = detectInitialLang();
  let activeFilter = "all";
  let currentPermMask = 5;

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "en" || q === "zh") return q;
    const saved = localStorage.getItem("hasl-docs-lang");
    if (saved === "en" || saved === "zh") return saved;
    const navLang = (navigator.language || "zh").toLowerCase();
    return navLang.startsWith("zh") ? "zh" : "en";
  }

  function t(key) {
    return DATA.ui[currentLang][key] ?? DATA.ui.zh[key] ?? key;
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Zero-dependency IDE-grade Luau syntax highlighter
  const KW = new Set([
    "local", "function", "end", "if", "then", "else", "elseif", "for", "in",
    "do", "while", "repeat", "until", "return", "break", "continue", "and", "or", "not"
  ]);
  const BOOLS = new Set(["true", "false", "nil"]);
  const BUILTINS = new Set([
    "ipairs", "pairs", "print", "warn", "assert", "tostring", "tonumber", "type",
    "typeof", "string", "math", "table", "task", "game", "Instance", "Vector2",
    "Vector3", "Color3", "CFrame", "Enum", "_G", "shared"
  ]);

  function highlightLuau(code) {
    const out = [];
    let i = 0;
    const n = code.length;
    while (i < n) {
      if (code[i] === "-" && code[i + 1] === "-") {
        const end = code.indexOf("\n", i);
        const stop = end === -1 ? n : end;
        out.push('<span class="tok-com">' + escHtml(code.slice(i, stop)) + "</span>");
        i = stop;
        continue;
      }
      if (code[i] === "[" && code[i + 1] === "[") {
        const end = code.indexOf("]]", i + 2);
        const stop = end === -1 ? n : end + 2;
        out.push('<span class="tok-str">' + escHtml(code.slice(i, stop)) + "</span>");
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
        out.push('<span class="tok-str">' + escHtml(code.slice(i, stop)) + "</span>");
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
        out.push('<span class="tok-num">' + escHtml(code.slice(i, j)) + "</span>");
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(code[i])) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        const prev = i > 0 ? code[i - 1] : "";
        if (KW.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="tok-kw">' + escHtml(word) + "</span>");
        } else if (BOOLS.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="tok-bool">' + escHtml(word) + "</span>");
        } else if (BUILTINS.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="tok-builtin">' + escHtml(word) + "</span>");
        } else if (
          word.startsWith("hasl_") ||
          word === "raknet" ||
          word === "DrawingImmediate" ||
          word === "Drawing" ||
          word === "oth" ||
          word === "syn" ||
          code[j] === "(" ||
          prev === ":"
        ) {
          out.push('<span class="tok-fn">' + escHtml(word) + "</span>");
        } else {
          out.push(escHtml(word));
        }
        i = j;
        continue;
      }
      if (/[=<>~+\-*/%#:,.()[\]{}]/.test(code[i])) {
        out.push('<span class="tok-op">' + escHtml(code[i]) + "</span>");
        i++;
        continue;
      }
      out.push(escHtml(code[i]));
      i++;
    }
    return out.join("");
  }

  // Highlight API signature rows (namespace.method(param: type) -> ReturnType)
  function highlightSig(sig) {
    let s = escHtml(sig);
    // Split off return type after ->
    const arrowIdx = s.indexOf("-&gt;");
    let main = s;
    let ret = "";
    if (arrowIdx !== -1) {
      main = s.slice(0, arrowIdx);
      ret = '<span class="sig-punct">-&gt;</span><span class="sig-ret">' + s.slice(arrowIdx + 5) + "</span>";
    }
    main = main.replace(
      /\b(hasl_[a-z]+|debug|cache|crypt|base64|syn|bit|oth|raknet|DrawingImmediate|Drawing|WebSocket|DirectoryWatcher|MessageBox|Regex|Signal)\./g,
      '<span class="sig-ns">$1</span><span class="sig-punct">.</span>'
    );
    main = main.replace(
      /:\s*([A-Za-z0-9_|{}?"\s]+?)(?=[,)]|$)/g,
      ': <span class="sig-type">$1</span>'
    );
    return main + ret;
  }

  function applyCodeBlocks() {
    document.querySelectorAll("pre[data-luau]").forEach((pre) => {
      const raw = pre.dataset.raw || pre.textContent.replace(/^\n/, "").replace(/\n\s*$/, "");
      pre.dataset.raw = raw;
      pre.innerHTML = highlightLuau(raw);
    });

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const block = btn.closest(".code-block") || btn.closest(".perm-result");
        const pre = block ? block.querySelector("pre, code") : null;
        const text = pre ? (pre.dataset.raw || pre.textContent) : "";
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
          const orig = btn.textContent;
          btn.textContent = t("copiedBtn");
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = btn.dataset.i18n ? t(btn.dataset.i18n) : orig;
            btn.classList.remove("copied");
          }, 1400);
        });
      });
    });
  }

  function renderUniqueLibs() {
    const container = document.getElementById("unique-libs-list");
    if (!container) return;
    container.innerHTML = DATA.uniqueLibs
      .map((lib) => {
        const rows = lib.methods
          .map((m) => {
            const desc = m[currentLang] || m.zh;
            const searchKey = (lib.name + " " + m.sig + " " + m.zh + " " + m.en).toLowerCase();
            return `
            <tr data-search="${escHtml(searchKey)}">
              <td class="sig-cell sig-wrap">${highlightSig(m.sig)}</td>
              <td>${escHtml(desc)}</td>
            </tr>`;
          })
          .join("");
        return `
        <div class="api-cat" id="${escHtml(lib.id)}" data-group="unique">
          <div class="api-cat-title">
            <span><code>${escHtml(lib.name)}</code> <span class="badge-unique">${escHtml(lib.tag[currentLang])}</span></span>
          </div>
          <p class="section-sub" style="margin-bottom:10px">${escHtml(lib.summary[currentLang])}</p>
          <div class="api-table-wrap">
            <table class="api-table">
              <thead><tr><th style="width:44%">${escHtml(t("thMethod"))}</th><th>${escHtml(t("thDesc"))}</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderApiCategories() {
    const container = document.getElementById("api-catalog-list");
    const navApi = document.getElementById("nav-api-cats");
    if (!container) return;

    container.innerHTML = DATA.apiCategories
      .map((cat) => {
        const catTitle = cat.title[currentLang];
        const rows = cat.items
          .map((item) => {
            const aliasHtml = item.aliases.length
              ? '<div class="alias-list">' +
                item.aliases.map((a) => `<span class="alias-pill">${escHtml(a)}</span>`).join("") +
                "</div>"
              : "";
            const uniqBadge = item.unique
              ? `<span class="badge-unique">${escHtml(t("badgeUnique"))}</span>`
              : "";
            const desc = item[currentLang] || item.zh;
            const searchStr = (
              cat.title.zh + " " + cat.title.en + " " + item.sig + " " + item.aliases.join(" ") + " " + item.zh + " " + item.en
            ).toLowerCase();
            return `
            <tr data-search="${escHtml(searchStr)}" data-unique="${item.unique ? "1" : "0"}">
              <td class="sig-cell sig-wrap">${highlightSig(item.sig)}${uniqBadge}${aliasHtml}</td>
              <td>${escHtml(desc)}</td>
            </tr>`;
          })
          .join("");
        return `
        <div class="api-cat" id="${escHtml(cat.id)}" data-group="${escHtml(cat.group)}">
          <h3 class="api-cat-title">${escHtml(catTitle)} <span class="nav-count">${cat.items.length}</span></h3>
          <div class="api-table-wrap">
            <table class="api-table">
              <thead><tr><th style="width:45%">${escHtml(t("thMethodAlias"))}</th><th>${escHtml(t("thDesc"))}</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
      })
      .join("");

    if (navApi) {
      navApi.innerHTML = DATA.apiCategories
        .map((cat) => {
          const shortTitle = cat.title[currentLang].replace(/^\d+\.\s*/, "");
          return `
          <a class="nav-link" href="#${escHtml(cat.id)}">
            <span>${escHtml(shortTitle)}</span>
            <span class="nav-count">${cat.items.length}</span>
          </a>`;
        })
        .join("");
    }
  }

  function renderPermCalculator() {
    const grid = document.getElementById("perm-grid");
    const outCode = document.getElementById("perm-snippet");
    const outBadge = document.getElementById("perm-mask-val");
    if (!grid || !outCode) return;

    grid.innerHTML = DATA.permissions
      .map(
        (p) => `
      <label class="perm-item">
        <input type="checkbox" value="${p.bit}" ${(currentPermMask & p.bit) !== 0 ? "checked" : ""}>
        <div>
          <strong>${p.name} (${p.bit} / ${p.hex})</strong>
          <span>${escHtml(p[currentLang])}</span>
        </div>
      </label>`
      )
      .join("");

    function syncOutput() {
      let mask = 0;
      const names = [];
      grid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        if (cb.checked) {
          const bit = Number(cb.value);
          mask |= bit;
          const found = DATA.permissions.find((p) => p.bit === bit);
          if (found) names.push(found.name);
        }
      });
      currentPermMask = mask;
      const hex = "0x" + mask.toString(16).toUpperCase().padStart(2, "0");
      const label = names.length ? names.join(" | ") : "None";
      const snippet = `hasl_sandbox.set_strict_mode(true); hasl_sandbox.set_default_perms(${mask}) -- ${label}`;
      outBadge.textContent = `${mask} (${hex})`;
      outCode.dataset.raw = snippet;
      outCode.innerHTML = highlightLuau(snippet);
    }

    grid.onchange = syncOutput;
    syncOutput();
  }

  function applyFilter() {
    const input = document.getElementById("global-search");
    const banner = document.getElementById("search-banner");
    const bannerText = document.getElementById("search-banner-text");
    const q = (input.value || "").trim().toLowerCase();
    let matchRows = 0;

    document.querySelectorAll(".api-cat").forEach((cat) => {
      const group = cat.dataset.group || "all";
      const groupMatch =
        activeFilter === "all" ||
        activeFilter === group ||
        (activeFilter === "unique-only" && group === "unique");

      let visibleInCat = 0;
      cat.querySelectorAll("tbody tr").forEach((tr) => {
        const hay = tr.dataset.search || tr.textContent.toLowerCase();
        const isUniqRow = tr.dataset.unique === "1" || group === "unique";
        const passFilter = activeFilter === "unique-only" ? isUniqRow : groupMatch;
        const passQuery = !q || hay.includes(q);
        const show = passFilter && passQuery;
        tr.style.display = show ? "" : "none";
        if (show) {
          visibleInCat++;
          matchRows++;
        }
      });
      cat.style.display = visibleInCat > 0 ? "" : "none";
    });

    if (q || activeFilter !== "all") {
      banner.classList.add("visible");
      bannerText.textContent = t("filterSummary")(matchRows, input.value.trim());
    } else {
      banner.classList.remove("visible");
    }
  }

  function syncThemeLabel() {
    const themeBtn = document.getElementById("theme-toggle");
    if (!themeBtn) return;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    themeBtn.textContent = isLight ? t("themeToDark") : t("themeToLight");
  }

  function applyLanguage() {
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    document.title = t("pageTitle");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.dataset.i18nHtml;
      const val = t(key);
      if (typeof val === "string") el.innerHTML = val;
    });

    const searchInput = document.getElementById("global-search");
    if (searchInput) searchInput.placeholder = t("searchPlaceholder");

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) langBtn.textContent = t("langToggle");

    syncThemeLabel();
    renderUniqueLibs();
    renderApiCategories();
    renderPermCalculator();
    applyFilter();
    setupScrollSpy();
  }

  let spyObserver = null;
  function setupScrollSpy() {
    if (spyObserver) spyObserver.disconnect();
    const links = Array.from(document.querySelectorAll(".sidebar .nav-link"));
    const targets = links
      .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
      .filter(Boolean);

    spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    targets.forEach((el) => spyObserver.observe(el));
  }

  function initInteractions() {
    // Theme initialization (saved preference -> system preference -> dark default)
    const savedTheme = localStorage.getItem("hasl-docs-theme");
    if (savedTheme === "light" || (!savedTheme && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches)) {
      document.documentElement.setAttribute("data-theme", "light");
    }

    document.getElementById("theme-toggle").addEventListener("click", () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("hasl-docs-theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("hasl-docs-theme", "light");
      }
      syncThemeLabel();
    });

    document.getElementById("lang-toggle").addEventListener("click", () => {
      currentLang = currentLang === "zh" ? "en" : "zh";
      localStorage.setItem("hasl-docs-lang", currentLang);
      applyLanguage();
    });

    // Presets
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentPermMask = Number(btn.dataset.preset);
        renderPermCalculator();
      });
    });

    // Search & Filters
    const input = document.getElementById("global-search");
    input.addEventListener("input", applyFilter);

    document.getElementById("search-clear").addEventListener("click", () => {
      input.value = "";
      activeFilter = "all";
      document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.filter === "all"));
      applyFilter();
      input.focus();
    });

    document.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter;
        document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        applyFilter();
      });
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.focus();
        input.select();
      } else if (e.key === "/" && document.activeElement !== input && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        input.focus();
      } else if (e.key === "Escape" && document.activeElement === input) {
        input.blur();
      }
    });

    // Mobile drawer
    const sidebar = document.getElementById("sidebar");
    document.getElementById("menu-toggle").addEventListener("click", () => sidebar.classList.toggle("open"));
    sidebar.addEventListener("click", (e) => {
      if (e.target.closest("a")) sidebar.classList.remove("open");
    });
  }

  initInteractions();
  applyLanguage();
  applyCodeBlocks();
})();
