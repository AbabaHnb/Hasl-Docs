// Hasl Docs — Minimalist Bilingual SPA (Desktop 3-Col + Mobile Drawer & TOC)
(function () {
  const DATA = window.HASL_DOCS;
  let lang = detectLang();
  let permMask = 5;
  let currentSlug = "introduction";
  let cmdSelected = 0;
  let cmdMatches = [];

  const SVG = {
    sun: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    close: '<svg class="ico" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    copy: '<svg class="ico" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg class="ico" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  const SHORT_SUMMARY = {
    "hasl-sandbox": {
      zh: "按 scriptId 追踪脚本资源，支持 8 位权限控制、暂停与一键回滚。",
      en: "Per-script resource tracking, 8-bit permission gates, pause/resume, and rollback."
    },
    "hasl-debug": {
      zh: "支持自写脚本单步调试与游戏内真实脚本挂钩断点。",
      en: "Step debugger for executor scripts and live breakpoint hooks for in-game scripts."
    },
    "hasl-watch": {
      zh: "表达式监视树与 __newindex 写入断点。",
      en: "Expression watch tree and __newindex write breakpoints."
    },
    "hasl-profiler": {
      zh: "Remote / Signal / RenderStep 耗时采样与泄漏统计。",
      en: "Remote, Signal, and RenderStep timing profiler with leak counters."
    },
    "hasl-snapshot": {
      zh: "Instance / 表状态快照、Diff 对比与单项还原。",
      en: "Instance and table snapshots, diffs, and single-key revert."
    },
    "hasl-hooks": {
      zh: "集中管理并按 LIFO 恢复全部活跃 Hook。",
      en: "Central hook ledger with single-entry and LIFO script restore."
    },
    "hasl-http": {
      zh: "控制 GitHub 多源 CDN 路由模式与自定义镜像。",
      en: "Configure GitHub multi-CDN failover mode and custom mirrors."
    },
    "hasl-gc": {
      zh: "原生条件筛选 GC 中的闭包与表。",
      en: "Native GC heap filter for closures and tables."
    },
    "hasl-probe": {
      zh: "3D 鼠标射线拾取实例路径、类名与坐标。",
      en: "3D mouse raycast probe for instance path, class, and position."
    },
    "hasl-dumper": {
      zh: "后台异步批量反编译并导出游戏脚本。",
      en: "Background async decompiler and dumper for all game scripts."
    }
  };

  const RECIPES = {
    "hasl-sandbox": [
      {
        title: { zh: "严格沙箱 + 审计 + 回滚", en: "Strict mode, audit & rollback" },
        code: `hasl_sandbox.set_strict_mode(true)
hasl_sandbox.set_default_perms(5) -- ReadScene | CreateInstances

for _, s in ipairs(hasl_sandbox.list()) do
    print(s.id, s.name, s.state, s.perms, "blocked:", s.blocked_count)
end

local sid = 3
for _, ev in ipairs(hasl_sandbox.blocked_events(sid)) do
    warn(ev.perm_name, ev.detail)
end

-- hasl_sandbox.unlock_live(sid)
local stats = hasl_sandbox.stop_and_rollback(sid)
print("rollback:", stats.threads, stats.connections, stats.hooks, stats.instances)`
      }
    ],
    "hasl-debug": [
      {
        title: { zh: "源码断点 + REPL + 改局部变量", en: "Source breakpoint, REPL & local edit" },
        code: `hasl_debug.clear_bps("@demo")
hasl_debug.set_bp("@demo", 4, "i={i} sum={sum}", true) -- logpoint
hasl_debug.set_bp("@demo", 5, "i == 3")                -- conditional

task.spawn(function()
    while true do
        local st = hasl_debug.state()
        if st.paused then
            print("line:", st.line, "repl:", hasl_debug.repl("sum * 10"))
            for _, loc in ipairs(st.locals) do
                if loc.name == "sum" then hasl_debug.set_local(loc.slot, "999") end
            end
            hasl_debug.continue()
            break
        end
        task.wait(0.05)
    end
end)

hasl_debug.run([[
local sum = 0
for i = 1, 5 do
    sum += i
    local x = sum * 2
    print(i, sum, x)
end
]], "@demo")`
      },
      {
        title: { zh: "游戏脚本活体日志点", en: "Live in-game script logpoint" },
        code: `local list = hasl_debug.game_scripts()
print("scripts:", #list)

local mod = game:GetService("ReplicatedStorage"):FindFirstChild("CombatModule")
if mod then
    local bpId, count = hasl_debug.attach_game_script(mod, 42, "args={arg1},{arg2}", true)
    print("bp:", bpId, "hooked:", count)
end
-- hasl_debug.detach_game_bps()`
      }
    ],
    "hasl-watch": [
      {
        title: { zh: "字段写入断点", en: "Write breakpoint" },
        code: `_G.State = { Coins = 100 }
local bpId = assert(hasl_watch.set_bp("_G.State", "Coins", false))
_G.State.Coins = 250

for _, h in ipairs(hasl_watch.hits()) do
    print(h.key, h.old, "->", h.new, "\\n" .. h.stack)
end
hasl_watch.clear_bps()`
      }
    ],
    "hasl-profiler": [
      {
        title: { zh: "热点采样", en: "Hotspot capture" },
        code: `hasl_profiler.clear()
hasl_profiler.start(3000)
task.wait(3.1)

for i, h in ipairs(hasl_profiler.hotspots()) do
    if i > 5 then break end
    print(h.kind, h.target, h.calls, string.format("%.2fms", h.total_us / 1000))
end`
      }
    ],
    "hasl-snapshot": [
      {
        title: { zh: "快照、Diff 与还原", en: "Capture, diff & revert" },
        code: `local Lighting = game:GetService("Lighting")
local s1 = hasl_snapshot.capture(Lighting, "before")
Lighting.ClockTime = 0
local s2 = hasl_snapshot.capture(Lighting, "after")

for _, d in ipairs(hasl_snapshot.diff(s1, s2)) do
    print(d.key, d.before, "->", d.after)
    if d.can_revert then hasl_snapshot.revert(s1, d.key) end
end`
      }
    ],
    "hasl-hooks": [
      {
        title: { zh: "查看与恢复 Hook", en: "List & restore hooks" },
        code: `print("count:", hasl_hooks.count())
for _, h in ipairs(hasl_hooks.list()) do
    print(h.id, h.kind, h.script_id, h.target_name)
end
-- hasl_hooks.restore_script(hasl_sandbox.current_id())`
      }
    ],
    "hasl-http": [
      {
        title: { zh: "切换 CDN 模式", en: "CDN mode" },
        code: `hasl_http.set_cdn_mode("mirror_first") -- auto | mirror_first | fallback_only | direct
print(hasl_http.get_cdn_mode())`
      }
    ],
    "hasl-gc": [
      {
        title: { zh: "筛选内存闭包", en: "Scan closures" },
        code: `local hits = hasl_gc.scan({ mode = "closures", constant = "FireServer", limit = 20 })
for _, f in ipairs(hits) do
    print(f.name, f.source, f.line)
end`
      }
    ],
    "hasl-probe": [
      {
        title: { zh: "3D 射线采样", en: "3D probe" },
        code: `hasl_probe.enable(true)
task.wait(1)
local st = hasl_probe.status()
if st.valid then print(st.path, st.class_name, st.distance, st.vec3) end
hasl_probe.enable(false)`
      }
    ],
    "hasl-dumper": [
      {
        title: { zh: "批量导出脚本", en: "Dump scripts" },
        code: `assert(hasl_dumper.start())
while true do
    local st = hasl_dumper.status()
    print(st.done .. "/" .. st.total, st.output_dir)
    if not st.running then break end
    task.wait(0.5)
end`
      }
    ],
    "cat-env": [
      {
        title: { zh: "getoriginalenv", en: "getoriginalenv" },
        code: `local clean = getoriginalenv()
local players = getoriginalenv(game:GetService("Players"))
print(players.LocalPlayer.Name, type(clean.request))`
      }
    ],
    "cat-closures": [
      {
        title: { zh: "hooksignal / hookproto", en: "hooksignal / hookproto" },
        code: `local ev = Instance.new("BindableEvent")
hooksignal(ev.Event, function(info, msg)
    if msg == "BLOCK" then return false end
end)

local function make(n) return function(x) return x + n end end
local a = make(1)
hookproto(a, function(x) return x * 10 end)
print(a(2), make(5)(2)) -- 20, 20
restoreproto(a)`
      }
    ],
    "cat-net": [
      {
        title: { zh: "raknet", en: "raknet" },
        code: `if raknet.is_enabled() then
    local id = raknet.add_send_hook(function(pkt)
        if pkt.PacketId == 0x1B then
            print(raknet.get_packet_name(pkt.PacketId), pkt.Size)
        end
    end)
    task.delay(5, function() raknet.remove_send_hook(id) end)
end`
      }
    ],
    "cat-drawing": [
      {
        title: { zh: "DrawingImmediate", en: "DrawingImmediate" },
        code: `local conn = DrawingImmediate.GetPaint(1):Connect(function()
    DrawingImmediate.FilledRectangle(Vector2.new(20, 20), Vector2.new(180, 36), Color3.fromRGB(16, 16, 18), 0.9, 6)
    DrawingImmediate.Text(Vector2.new(32, 30), DrawingImmediate.Fonts.Plex, 14, Color3.new(1, 1, 1), 1, "Hasl", false)
end)
task.delay(5, function() conn:Disconnect() end)`
      }
    ],
    "cat-fs": [
      {
        title: { zh: "DirectoryWatcher / FileDialog", en: "DirectoryWatcher / FileDialog" },
        code: `local w = DirectoryWatcher.new("scripts")
w.OnChanged:Connect(function(p) print("changed:", p) end)

local f = openfiledialog({ Title = "Open" })
if f and f:IsFile() then print(f:GetName(), #f:Read()) end`
      }
    ],
    "cat-compat": [
      {
        title: { zh: "UI 隐身保护", en: "Stealth UI protection" },
        code: `local root = createsecurefolder("UI", gethui())
local gui = Instance.new("ScreenGui")
protect_gui(gui)
gui.Parent = root`
      }
    ]
  };

  function detectLang() {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "zh") return q;
    const saved = localStorage.getItem("hasl-docs-lang");
    if (saved === "en" || saved === "zh") return saved;
    return (navigator.language || "zh").toLowerCase().startsWith("zh") ? "zh" : "en";
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(sig) {
    const clean = sig.split("(")[0].split(" ")[0].split("/")[0].trim();
    return clean.replace(/[^A-Za-z0-9_.-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "fn";
  }

  function primaryName(sig) {
    const idx = sig.indexOf("(");
    const left = (idx === -1 ? sig : sig.slice(0, idx)).trim();
    return left.length > 52 ? left.slice(0, 49) + "..." : left;
  }

  // Luau Syntax Highlighter
  const KW = new Set([
    "local", "function", "end", "if", "then", "else", "elseif", "for", "in",
    "do", "while", "repeat", "until", "return", "break", "continue", "and", "or", "not"
  ]);
  const BOOLS = new Set(["true", "false", "nil"]);
  const BUILTINS = new Set([
    "ipairs", "pairs", "print", "warn", "assert", "tostring", "tonumber", "type",
    "typeof", "string", "math", "table", "task", "game", "Instance", "Vector2",
    "Vector3", "Color3", "CFrame", "Enum", "_G", "shared", "pcall", "xpcall"
  ]);

  function highlightLuau(code) {
    const out = [];
    let i = 0;
    const n = code.length;
    while (i < n) {
      if (code[i] === "-" && code[i + 1] === "-") {
        const end = code.indexOf("\n", i);
        const stop = end === -1 ? n : end;
        out.push('<span class="tok-com">' + esc(code.slice(i, stop)) + "</span>");
        i = stop;
        continue;
      }
      if (code[i] === "[" && code[i + 1] === "[") {
        const end = code.indexOf("]]", i + 2);
        const stop = end === -1 ? n : end + 2;
        out.push('<span class="tok-str">' + esc(code.slice(i, stop)) + "</span>");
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
        out.push('<span class="tok-str">' + esc(code.slice(i, stop)) + "</span>");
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
        out.push('<span class="tok-num">' + esc(code.slice(i, j)) + "</span>");
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(code[i])) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        const prev = i > 0 ? code[i - 1] : "";
        if (KW.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="tok-kw">' + esc(word) + "</span>");
        } else if (BOOLS.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="tok-bool">' + esc(word) + "</span>");
        } else if (BUILTINS.has(word) && prev !== "." && prev !== ":") {
          out.push('<span class="tok-builtin">' + esc(word) + "</span>");
        } else if (
          word.startsWith("hasl_") ||
          word === "raknet" ||
          word === "DrawingImmediate" ||
          word === "Drawing" ||
          word === "oth" ||
          word === "syn" ||
          word === "DirectoryWatcher" ||
          word === "MessageBox" ||
          word === "Regex" ||
          code[j] === "(" ||
          prev === ":"
        ) {
          out.push('<span class="tok-fn">' + esc(word) + "</span>");
        } else {
          out.push(esc(word));
        }
        i = j;
        continue;
      }
      if (/[=<>~+\-*/%#:,.()[\]{}]/.test(code[i])) {
        out.push('<span class="tok-op">' + esc(code[i]) + "</span>");
        i++;
        continue;
      }
      out.push(esc(code[i]));
      i++;
    }
    return out.join("");
  }

  function highlightSignature(sig) {
    let s = esc(sig);
    const arrow = s.indexOf("-&gt;");
    let left = s;
    let right = "";
    if (arrow !== -1) {
      left = s.slice(0, arrow);
      right = '<span class="tok-op"> -&gt; </span><span class="tok-kw">' + s.slice(arrow + 5).trim() + "</span>";
    }
    left = left.replace(
      /\b(hasl_[a-z]+|debug|cache|crypt|base64|syn|bit|oth|raknet|DrawingImmediate|Drawing|WebSocket|DirectoryWatcher|MessageBox|Regex|Signal)\./g,
      '<span class="tok-type">$1</span><span class="tok-op">.</span>'
    );
    left = left.replace(/^([A-Za-z_][A-Za-z0-9_]*)\b/, '<span class="tok-fn">$1</span>');
    left = left.replace(/(<span class="tok-op">\.<\/span>)([A-Za-z_][A-Za-z0-9_]*)/g, '$1<span class="tok-fn">$2</span>');
    left = left.replace(/:\s*([A-Za-z0-9_|{}?"\s]+?)(?=[,)]|$)/g, '<span class="tok-op">: </span><span class="tok-type">$1</span>');
    return left + right;
  }

  function buildPages() {
    const pages = [
      {
        slug: "introduction",
        group: "start",
        title: { zh: "概览", en: "Overview" },
        navLabel: { zh: "概览", en: "Overview" },
        mono: false
      }
    ];
    DATA.uniqueLibs.forEach((lib) => {
      pages.push({
        slug: lib.id,
        group: "unique",
        title: { zh: lib.name, en: lib.name },
        navLabel: { zh: lib.name, en: lib.name },
        mono: true,
        lib
      });
    });
    DATA.apiCategories.forEach((cat) => {
      const shortZh = cat.title.zh.replace(/^\d+\.\s*/, "");
      const shortEn = cat.title.en.replace(/^\d+\.\s*/, "");
      pages.push({
        slug: cat.id,
        group: "api",
        title: { zh: shortZh, en: shortEn },
        navLabel: { zh: shortZh, en: shortEn },
        mono: false,
        cat
      });
    });
    return pages;
  }

  const PAGES = buildPages();

  function buildSearchIndex() {
    const idx = [];
    PAGES.forEach((p) => {
      const sum = SHORT_SUMMARY[p.slug] ? SHORT_SUMMARY[p.slug][lang] : p.title[lang];
      idx.push({
        pageSlug: p.slug,
        anchor: "",
        name: p.navLabel[lang],
        cat: p.group === "unique" ? "hasl_*" : p.group === "start" ? "Docs" : "API",
        desc: sum,
        hay: (p.slug + " " + p.title.zh + " " + p.title.en + " " + sum).toLowerCase()
      });
      if (p.lib) {
        p.lib.methods.forEach((m) => {
          idx.push({
            pageSlug: p.slug,
            anchor: slugify(m.sig),
            name: primaryName(m.sig),
            cat: p.lib.name,
            desc: m[lang],
            hay: (p.lib.name + " " + m.sig + " " + m.zh + " " + m.en).toLowerCase()
          });
        });
      }
      if (p.cat) {
        p.cat.items.forEach((it) => {
          idx.push({
            pageSlug: p.slug,
            anchor: slugify(it.sig),
            name: primaryName(it.sig),
            cat: p.title[lang],
            desc: it[lang],
            hay: (p.cat.title.zh + " " + p.cat.title.en + " " + it.sig + " " + it.aliases.join(" ") + " " + it.zh + " " + it.en).toLowerCase()
          });
        });
      }
    });
    return idx;
  }

  function closeDrawer() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-backdrop").classList.remove("open");
    document.body.classList.remove("drawer-open");
  }

  function openDrawer() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebar-backdrop").classList.add("open");
    document.body.classList.add("drawer-open");
  }

  function renderSidebar() {
    const sb = document.getElementById("sidebar");
    const groups = [
      { id: "start", label: lang === "zh" ? "文档" : "Docs" },
      { id: "unique", label: lang === "zh" ? "Hasl 专属库" : "Hasl Libraries" },
      { id: "api", label: lang === "zh" ? "API 参考" : "API Reference" }
    ];
    sb.innerHTML =
      `<div class="drawer-head">
        <span class="brand"><span class="brand-dot">H</span><span>Hasl Docs</span></span>
        <button class="icon-btn" id="drawer-close" type="button" aria-label="Close">${SVG.close}</button>
      </div>` +
      groups
        .map((g) => {
          const items = PAGES.filter((p) => p.group === g.id)
            .map(
              (p) =>
                `<a class="sb-link ${p.mono ? "mono" : ""} ${p.slug === currentSlug ? "active" : ""}" href="#/${p.slug}">${esc(p.navLabel[lang])}</a>`
            )
            .join("");
          return `<div class="sb-group"><div class="sb-label">${esc(g.label)}</div>${items}</div>`;
        })
        .join("");

    const closeBtn = document.getElementById("drawer-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  }

  function renderCodeBox(title, code) {
    return `
      <div class="code-box">
        <div class="code-bar">
          <span class="code-title">${esc(title)}</span>
          <button class="copy-btn" type="button" data-copy-raw="${esc(code)}">${SVG.copy}<span>${lang === "zh" ? "复制" : "Copy"}</span></button>
        </div>
        <pre class="luau-pre">${highlightLuau(code)}</pre>
      </div>`;
  }

  function renderPermCalc() {
    const presets = [
      { m: 5, l: "Safe (5)" },
      { m: 7, l: "Scene (7)" },
      { m: 39, l: "FS (39)" },
      { m: 255, l: "All (255)" },
      { m: 0, l: "None (0)" }
    ];
    const items = DATA.permissions
      .map(
        (p) => `
      <label class="perm-chk">
        <input type="checkbox" value="${p.bit}" ${(permMask & p.bit) !== 0 ? "checked" : ""}>
        <div>
          <strong>${p.name} (${p.bit})</strong>
          <span>${esc(p[lang])}</span>
        </div>
      </label>`
      )
      .join("");
    const names = DATA.permissions.filter((p) => (permMask & p.bit) !== 0).map((p) => p.name);
    const hex = "0x" + permMask.toString(16).toUpperCase().padStart(2, "0");
    const snippet = `hasl_sandbox.set_default_perms(${permMask}) -- ${names.length ? names.join(" | ") : "None"}`;
    return `
      <div class="perm-box" id="perm-calc-widget">
        <div class="perm-top">
          <span><strong>${lang === "zh" ? "权限掩码" : "Permission Mask"}</strong> <code id="perm-badge">${permMask} (${hex})</code></span>
          <div class="perm-presets">
            ${presets.map((pr) => `<button class="preset-btn" type="button" data-preset="${pr.m}">${pr.l}</button>`).join("")}
          </div>
        </div>
        <div class="perm-grid">${items}</div>
        <div class="perm-out">
          <span id="perm-code">${highlightLuau(snippet)}</span>
          <button class="copy-btn" type="button" id="perm-copy" data-copy-raw="${esc(snippet)}">${SVG.copy}<span>${lang === "zh" ? "复制" : "Copy"}</span></button>
        </div>
      </div>`;
  }

  function renderIntroPage() {
    const zh = lang === "zh";
    return `
      <div class="eyebrow">Hasl Docs</div>
      <h1 class="page-title">${zh ? "Hasl 参考文档" : "Hasl Documentation"}</h1>
      <p class="page-lead">${zh ? "Luau 执行器 API、双模调试器、沙箱回滚与专属库参考。" : "Luau executor API, dual-mode debugger, sandbox rollback, and exclusive libraries."}</p>

      <h2 class="doc-h2" id="hasl-libs">${zh ? "Hasl 专属库" : "Hasl Libraries"}</h2>
      <div class="card-grid">
        <a class="link-card" href="#/hasl-sandbox">
          <div class="link-card-title"><span>hasl_sandbox</span><span class="link-card-sub">16</span></div>
          <p>${zh ? "8 位权限门禁、暂停与一键回滚。" : "8-bit permission gates, pause, and rollback."}</p>
        </a>
        <a class="link-card" href="#/hasl-debug">
          <div class="link-card-title"><span>hasl_debug</span><span class="link-card-sub">21</span></div>
          <p>${zh ? "源码单步调试与游戏脚本活体断点。" : "Source stepping and live in-game breakpoints."}</p>
        </a>
        <a class="link-card" href="#/hasl-watch">
          <div class="link-card-title"><span>hasl_watch</span><span class="link-card-sub">7</span></div>
          <p>${zh ? "表达式监视树与 __newindex 写入断点。" : "Watch expressions and __newindex write breakpoints."}</p>
        </a>
        <a class="link-card" href="#/hasl-profiler">
          <div class="link-card-title"><span>hasl_profiler</span><span class="link-card-sub">7</span></div>
          <p>${zh ? "调用链耗时热点与连接/线程泄漏检测。" : "Call-chain hotspots and leak detection."}</p>
        </a>
        <a class="link-card" href="#/hasl-snapshot">
          <div class="link-card-title"><span>hasl_snapshot</span><span class="link-card-sub">5</span></div>
          <p>${zh ? "对象状态快照、Diff 与单项还原。" : "State snapshots, diffs, and single-key revert."}</p>
        </a>
        <a class="link-card" href="#/hasl-hooks">
          <div class="link-card-title"><span>hasl_hooks</span><span class="link-card-sub">7</span></div>
          <p>${zh ? "统一 Hook 账本与 LIFO 恢复。" : "Unified hook ledger and LIFO restore."}</p>
        </a>
      </div>

      <h2 class="doc-h2" id="api-groups">${zh ? "核心 API" : "Core APIs"}</h2>
      <div class="card-grid">
        <a class="link-card" href="#/cat-closures">
          <div class="link-card-title"><span>${zh ? "闭包与 Hook" : "Closures & Hooks"}</span><span class="link-card-sub">OTH / Proto</span></div>
          <p>hookfunction, hookmetamethod, hookproto, hooksignal, oth</p>
        </a>
        <a class="link-card" href="#/cat-net">
          <div class="link-card-title"><span>${zh ? "网络与 RakNet" : "Network & RakNet"}</span><span class="link-card-sub">HTTP / WS</span></div>
          <p>request, WebSocket, raknet.*</p>
        </a>
        <a class="link-card" href="#/cat-drawing">
          <div class="link-card-title"><span>Drawing</span><span class="link-card-sub">D3D11</span></div>
          <p>Drawing.new, DrawingImmediate.*</p>
        </a>
        <a class="link-card" href="#/cat-compat">
          <div class="link-card-title"><span>${zh ? "兼容层与 UI 保护" : "Compat & UI Protect"}</span><span class="link-card-sub">syn / bit</span></div>
          <p>syn.*, bit.*, protect_gui, createsecurefolder</p>
        </a>
      </div>`;
  }

  function renderFnBlock(sig, desc, aliases, isExclusive) {
    const id = slugify(sig);
    const title = primaryName(sig);
    const aliasHtml =
      aliases && aliases.length
        ? `<div class="alias-row"><span>${lang === "zh" ? "别名" : "Aliases"}</span>${aliases
            .map((a) => `<span class="alias-item">${esc(a)}</span>`)
            .join("")}</div>`
        : "";
    return `
      <section class="fn-block" id="${esc(id)}">
        <div class="fn-head">
          <div class="fn-title-wrap">
            <h3 class="fn-title">${esc(title)}</h3>
            <a class="fn-hash" href="#/${currentSlug}#${esc(id)}">#</a>
            ${isExclusive ? `<span class="tag-hasl">Hasl</span>` : ""}
          </div>
        </div>
        <div class="sig-bar">
          <span class="sig-code">${highlightSignature(sig)}</span>
          <button class="copy-btn" type="button" data-copy-raw="${esc(sig)}">${SVG.copy}</button>
        </div>
        <p class="fn-desc">${esc(desc)}</p>
        ${aliasHtml}
      </section>`;
  }

  function renderPage(slug, targetAnchor) {
    const idx = PAGES.findIndex((p) => p.slug === slug);
    const page = idx >= 0 ? PAGES[idx] : PAGES[0];
    currentSlug = page.slug;
    const root = document.getElementById("page-root");
    const zh = lang === "zh";

    // Close mobile TOC dropdown on page switch
    document.getElementById("mobile-toc-drop").classList.remove("open");

    let html = "";
    if (page.slug === "introduction") {
      html = renderIntroPage();
    } else if (page.lib) {
      const lib = page.lib;
      const summary = SHORT_SUMMARY[lib.id] ? SHORT_SUMMARY[lib.id][lang] : lib.summary[lang];
      let extra = "";
      if (lib.id === "hasl-sandbox") {
        extra = `
          <div class="note">${
            zh
              ? "<strong>模式</strong>：默认轻量追踪（不污染闭包身份）；<code>set_strict_mode(true)</code> 启用 Shadow Globals 与 8 位权限拦截。"
              : "<strong>Modes</strong>: Lightweight tracking is on by default (zero closure pollution). <code>set_strict_mode(true)</code> isolates globals and enforces 8-bit permissions."
          }</div>
          ${renderPermCalc()}`;
      } else if (lib.id === "hasl-debug") {
        extra = `
          <div class="hk-row">
            <span class="hk"><kbd>F5</kbd> Continue</span>
            <span class="hk"><kbd>F10</kbd> Step Over</span>
            <span class="hk"><kbd>F11</kbd> Step Into</span>
            <span class="hk"><kbd>Shift+F11</kbd> Step Out</span>
          </div>`;
      }

      const recipes = (RECIPES[lib.id] || [])
        .map((r) => renderCodeBox(r.title[lang], r.code))
        .join("");

      html = `
        <div class="eyebrow">${zh ? "Hasl 专属库" : "Hasl Libraries"}</div>
        <h1 class="page-title">${esc(lib.name)}</h1>
        <p class="page-lead">${esc(summary)}</p>
        ${extra}
        ${recipes ? `<h2 class="doc-h2" id="examples">${zh ? "示例" : "Example"}</h2>${recipes}` : ""}
        <h2 class="doc-h2" id="methods">${zh ? "方法" : "Methods"}</h2>
        ${lib.methods.map((m) => renderFnBlock(m.sig, m[lang], [], false)).join("")}`;
    } else if (page.cat) {
      const cat = page.cat;
      const recipes = (RECIPES[cat.id] || [])
        .map((r) => renderCodeBox(r.title[lang], r.code))
        .join("");

      html = `
        <div class="eyebrow">${zh ? "API 参考" : "API Reference"}</div>
        <h1 class="page-title">${esc(page.title[lang])}</h1>
        <p class="page-lead">${zh ? `${cat.items.length} 组接口` : `${cat.items.length} entries`}</p>
        ${recipes ? `<h2 class="doc-h2" id="examples">${zh ? "示例" : "Example"}</h2>${recipes}` : ""}
        <h2 class="doc-h2" id="methods">${zh ? "接口" : "Functions"}</h2>
        ${cat.items.map((it) => renderFnBlock(it.sig, it[lang], it.aliases, !!it.unique)).join("")}`;
    }

    const prev = idx > 0 ? PAGES[idx - 1] : null;
    const next = idx >= 0 && idx < PAGES.length - 1 ? PAGES[idx + 1] : null;
    html += `
      <nav class="pager">
        ${
          prev
            ? `<a class="pager-card" href="#/${prev.slug}">
                <span class="pager-dir">← ${zh ? "上一页" : "Previous"}</span>
                <span class="pager-title">${esc(prev.navLabel[lang])}</span>
               </a>`
            : "<div></div>"
        }
        ${
          next
            ? `<a class="pager-card next" href="#/${next.slug}">
                <span class="pager-dir">${zh ? "下一页" : "Next"} →</span>
                <span class="pager-title">${esc(next.navLabel[lang])}</span>
               </a>`
            : "<div></div>"
        }
      </nav>`;

    root.innerHTML = html;
    renderSidebar();
    renderToc();
    bindPageWidgets();

    if (targetAnchor) {
      const el = document.getElementById(targetAnchor);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        el.classList.remove("flash");
        void el.offsetWidth;
        el.classList.add("flash");
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  let tocObs = null;
  function renderToc() {
    const toc = document.getElementById("toc-root");
    const mobDrop = document.getElementById("mobile-toc-drop");
    const mobLabel = document.getElementById("mobile-toc-label");
    if (tocObs) tocObs.disconnect();

    const heads = Array.from(document.querySelectorAll("#page-root .doc-h2, #page-root .fn-block"));
    if (mobLabel) mobLabel.textContent = lang === "zh" ? "本页目录" : "On this page";

    if (!heads.length) {
      if (toc) toc.innerHTML = "";
      if (mobDrop) mobDrop.innerHTML = "";
      return;
    }

    const links = heads.map((el) => ({
      id: el.id,
      text: el.classList.contains("fn-block") ? el.querySelector(".fn-title").textContent : el.textContent
    }));

    if (toc) {
      toc.innerHTML =
        `<div class="toc-title">${lang === "zh" ? "本页目录" : "On this page"}</div>` +
        `<div class="toc-list">${links
          .map((l) => `<a class="toc-link" href="#/${currentSlug}#${esc(l.id)}" data-target="${esc(l.id)}">${esc(l.text)}</a>`)
          .join("")}</div>`;

      const tocLinks = Array.from(toc.querySelectorAll(".toc-link"));
      tocObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              const id = e.target.id;
              tocLinks.forEach((a) => a.classList.toggle("active", a.dataset.target === id));
            }
          });
        },
        { rootMargin: "-15% 0px -75% 0px" }
      );
      heads.forEach((h) => tocObs.observe(h));
    }

    if (mobDrop) {
      mobDrop.innerHTML = links
        .map((l) => `<a href="#/${currentSlug}#${esc(l.id)}">${esc(l.text)}</a>`)
        .join("");
      mobDrop.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => mobDrop.classList.remove("open"));
      });
    }
  }

  function bindPageWidgets() {
    document.querySelectorAll("[data-copy-raw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = btn.dataset.copyRaw || "";
        navigator.clipboard.writeText(raw).then(() => {
          const orig = btn.innerHTML;
          const hasSpan = !!btn.querySelector("span");
          btn.innerHTML = hasSpan ? `${SVG.check}<span>${lang === "zh" ? "已复制" : "Copied"}</span>` : SVG.check;
          btn.classList.add("copied");
          setTimeout(() => {
            btn.innerHTML = orig;
            btn.classList.remove("copied");
          }, 1200);
        });
      });
    });

    const calc = document.getElementById("perm-calc-widget");
    if (calc) {
      const updateCalc = () => {
        let mask = 0;
        calc.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
          if (cb.checked) mask |= Number(cb.value);
        });
        permMask = mask;
        const names = DATA.permissions.filter((p) => (mask & p.bit) !== 0).map((p) => p.name);
        const hex = "0x" + mask.toString(16).toUpperCase().padStart(2, "0");
        const snippet = `hasl_sandbox.set_default_perms(${mask}) -- ${names.length ? names.join(" | ") : "None"}`;
        document.getElementById("perm-badge").textContent = `${mask} (${hex})`;
        document.getElementById("perm-code").innerHTML = highlightLuau(snippet);
        document.getElementById("perm-copy").dataset.copyRaw = snippet;
      };
      calc.querySelectorAll('input[type="checkbox"]').forEach((cb) => cb.addEventListener("change", updateCalc));
      calc.querySelectorAll("[data-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = Number(btn.dataset.preset);
          calc.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = (m & Number(cb.value)) !== 0;
          });
          updateCalc();
        });
      });
    }
  }

  function handleRoute() {
    const raw = (window.location.hash || "#/introduction").replace(/^#\/?/, "");
    const parts = raw.split("#");
    const slug = parts[0] || "introduction";
    const anchor = parts[1] || "";
    if (slug === currentSlug && anchor && document.getElementById(anchor)) {
      const el = document.getElementById(anchor);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
      return;
    }
    renderPage(slug, anchor);
  }

  function initCommandPalette() {
    const backdrop = document.getElementById("cmd-backdrop");
    const input = document.getElementById("cmd-input");
    const resultsEl = document.getElementById("cmd-results");
    const countEl = document.getElementById("cmd-count");

    function renderResults() {
      const q = (input.value || "").trim().toLowerCase();
      const idx = buildSearchIndex();
      cmdMatches = q ? idx.filter((it) => it.hay.includes(q)).slice(0, 30) : idx.slice(0, 12);
      cmdSelected = Math.min(cmdSelected, Math.max(0, cmdMatches.length - 1));
      countEl.textContent = lang === "zh" ? `${cmdMatches.length} 项` : `${cmdMatches.length} results`;

      if (!cmdMatches.length) {
        resultsEl.innerHTML = `<div class="cmd-empty">${lang === "zh" ? "无匹配结果" : "No results"}</div>`;
        return;
      }

      resultsEl.innerHTML = cmdMatches
        .map(
          (m, i) => `
        <a class="cmd-item ${i === cmdSelected ? "selected" : ""}" data-idx="${i}" href="#/${m.pageSlug}${m.anchor ? "#" + m.anchor : ""}">
          <div class="cmd-item-top">
            <span class="cmd-item-name">${esc(m.name)}</span>
            <span class="cmd-item-cat">${esc(m.cat)}</span>
          </div>
          <div class="cmd-item-desc">${esc(m.desc)}</div>
        </a>`
        )
        .join("");

      resultsEl.querySelectorAll(".cmd-item").forEach((el) => {
        el.addEventListener("click", closeModal);
        el.addEventListener("mouseenter", () => {
          cmdSelected = Number(el.dataset.idx);
          resultsEl.querySelectorAll(".cmd-item").forEach((n, k) => n.classList.toggle("selected", k === cmdSelected));
        });
      });
    }

    function openModal() {
      closeDrawer();
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      input.placeholder = lang === "zh" ? "搜索函数、别名或说明..." : "Search functions, aliases...";
      input.value = "";
      cmdSelected = 0;
      renderResults();
      setTimeout(() => input.focus(), 10);
    }

    function closeModal() {
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
    }

    document.getElementById("search-trigger").addEventListener("click", openModal);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    input.addEventListener("input", () => { cmdSelected = 0; renderResults(); });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        backdrop.classList.contains("open") ? closeModal() : openModal();
      } else if (e.key === "/" && !backdrop.classList.contains("open") && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        openModal();
      } else if (backdrop.classList.contains("open")) {
        if (e.key === "Escape") {
          closeModal();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          cmdSelected = (cmdSelected + 1) % Math.max(1, cmdMatches.length);
          renderResults();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          cmdSelected = (cmdSelected - 1 + Math.max(1, cmdMatches.length)) % Math.max(1, cmdMatches.length);
          renderResults();
        } else if (e.key === "Enter" && cmdMatches[cmdSelected]) {
          e.preventDefault();
          const hit = cmdMatches[cmdSelected];
          closeModal();
          window.location.hash = "#/" + hit.pageSlug + (hit.anchor ? "#" + hit.anchor : "");
        }
      }
    });
  }

  function syncTopbar() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = lang === "zh" ? "Hasl Docs" : "Hasl Docs";
    document.getElementById("search-trigger-label").textContent = lang === "zh" ? "搜索..." : "Search...";
    document.getElementById("lang-btn").textContent = lang === "zh" ? "EN" : "中";
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    document.getElementById("theme-btn").innerHTML = isLight ? SVG.moon : SVG.sun;
  }

  function initChrome() {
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
      syncTopbar();
    });

    document.getElementById("lang-btn").addEventListener("click", () => {
      lang = lang === "zh" ? "en" : "zh";
      localStorage.setItem("hasl-docs-lang", lang);
      syncTopbar();
      renderPage(currentSlug, "");
    });

    document.getElementById("menu-btn").addEventListener("click", openDrawer);
    document.getElementById("sidebar-backdrop").addEventListener("click", closeDrawer);
    document.getElementById("sidebar").addEventListener("click", (e) => {
      if (e.target.closest(".sb-link")) closeDrawer();
    });

    const mobToggle = document.getElementById("mobile-toc-toggle");
    const mobDrop = document.getElementById("mobile-toc-drop");
    mobToggle.addEventListener("click", () => mobDrop.classList.toggle("open"));

    window.addEventListener("hashchange", handleRoute);
  }

  initChrome();
  initCommandPalette();
  syncTopbar();
  handleRoute();
})();
