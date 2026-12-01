// Hasl Executor Docs — Synapse X / Mintlify 3-Column Bilingual SPA Engine
(function () {
  const DATA = window.HASL_DOCS;
  let lang = detectLang();
  let permMask = 5;
  let currentSlug = "introduction";
  let cmdSelected = 0;
  let cmdMatches = [];

  const RECIPES = {
    "hasl-sandbox": [
      {
        title: { zh: "隔离审查未知脚本、审计越权日志并一键原子回滚", en: "Isolate Untrusted Scripts, Audit Blocked Calls & Atomic Rollback" },
        code: `-- Enable Strict Sandbox with ReadScene (1) + CreateInstances (4) = 5
hasl_sandbox.set_strict_mode(true)
hasl_sandbox.set_default_perms(5)

-- Inspect all tracked scripts & active resource counts
for _, s in ipairs(hasl_sandbox.list()) do
    print(string.format(
        "[#%d] %s | state=%s | perms=0x%02X | threads=%d conns=%d hooks=%d inst=%d blocked=%d",
        s.id, s.name, s.state, s.perms, s.threads, s.connections, s.hooks, s.instances, s.blocked_count
    ))
end

-- Audit blocked permission attempts (Remote / HTTP / Hook / Filesystem)
local sid = 3
for _, ev in ipairs(hasl_sandbox.blocked_events(sid)) do
    warn(string.format("[BLOCKED #%d] missing %s (%d): %s", ev.id, ev.perm_name, ev.perm, ev.detail))
end

-- Option A: Trusted -> unlock live to PermAll (255)
-- hasl_sandbox.unlock_live(sid)

-- Option B: Stop & atomically roll back all side effects in LIFO order
local stats = hasl_sandbox.stop_and_rollback(sid)
if stats.found then
    print(string.format(
        "Rolled back: threads=%d conns=%d hooks=%d props=%d globals=%d instances=%d",
        stats.threads, stats.connections, stats.hooks, stats.props, stats.globals, stats.instances
    ))
end`
      }
    ],
    "hasl-debug": [
      {
        title: { zh: "模式 A · 执行器脚本条件断点 + 日志点 + 暂停态 REPL 热改局部变量", en: "Mode A · Conditional Breakpoint + Logpoint + Paused REPL & Local Edit" },
        code: `hasl_debug.clear_bps("@calc_demo")
hasl_debug.set_bp("@calc_demo", 4, "iter i={i}, sum={sum}", true) -- Logpoint (non-pausing)
hasl_debug.set_bp("@calc_demo", 5, "i == 3")                      -- Conditional breakpoint

task.spawn(function()
    while true do
        local st = hasl_debug.state()
        if st.paused then
            print("Paused at", st.chunk, "line", st.line, "reason:", st.reason)
            for _, loc in ipairs(st.locals) do
                print(string.format("  local [%d] %s = %s", loc.slot, loc.name, tostring(loc.value)))
            end

            local ok, res = hasl_debug.repl("sum * 10 + i")
            print("REPL =>", ok, res)

            -- Hot-edit local variable \`sum\` to 999
            for _, loc in ipairs(st.locals) do
                if loc.name == "sum" then
                    hasl_debug.set_local(loc.slot, "999")
                end
            end

            hasl_debug.continue()
            break
        end
        task.wait(0.05)
    end
end)

local src = [[
local sum = 0
for i = 1, 5 do
    sum += i
    local doubled = sum * 2
    print("step", i, "sum=", sum, "doubled=", doubled)
end
]]
hasl_debug.run(src, "@calc_demo")`
      },
      {
        title: { zh: "模式 B · 游戏内真实 LocalScript / ModuleScript 活体日志点挂钩", en: "Mode B · Attach Live Logpoint to Running In-Game ModuleScript" },
        code: `-- 1. Scan all live in-game scripts & function line ranges
local scripts = hasl_debug.game_scripts()
print("Live game scripts:", #scripts)
for i = 1, math.min(5, #scripts) do
    local s = scripts[i]
    print(string.format("[%d] %s (closures=%d, funcs=%d)", i, s.source, s.closures, #s.funcs))
end

-- 2. Attach non-intrusive logpoint to a real ModuleScript (exposes arg1..argN, args, _U)
local target = game:GetService("ReplicatedStorage"):FindFirstChild("CombatModule")
if target then
    local bpId, hooked, summary = hasl_debug.attach_game_script(
        target, 42, "Combat called! arg1={arg1}, arg2={arg2}", true
    )
    print("Attached:", bpId, "closures:", hooked, summary)
end

-- Cleanly detach all in-game script hooks when done:
-- hasl_debug.detach_game_bps()`
      }
    ],
    "hasl-watch": [
      {
        title: { zh: "安装 __newindex 数据写入断点并捕获调用栈", en: "Install __newindex Data Write Breakpoint with Stack Capture" },
        code: `_G.PlayerState = { Coins = 100, Level = 1 }
local bpId, err = hasl_watch.set_bp("_G.PlayerState", "Coins", false)
assert(bpId, err)

_G.PlayerState.Coins = 250
_G.PlayerState.Coins = 999

for _, h in ipairs(hasl_watch.hits()) do
    print(string.format(
        "[DataBP #%d] %s.%s: %s -> %s\\nStack:\\n%s",
        h.bp_id, h.target, tostring(h.key), tostring(h.old), tostring(h.new), h.stack
    ))
end
hasl_watch.clear_bps()`
      }
    ],
    "hasl-profiler": [
      {
        title: { zh: "录制 3 秒调用链热点并检测脚本连接/线程泄漏", en: "Profile 3s Call-Chain Hotspots & Check Connection/Thread Leaks" },
        code: `hasl_profiler.clear()
hasl_profiler.start(3000)
task.wait(3.1)

for i, h in ipairs(hasl_profiler.hotspots()) do
    if i > 5 then break end
    print(string.format("#%d [%s] %s | calls=%d | total=%.2fms | max=%.2fms",
        i, h.kind, h.target, h.calls, h.total_us / 1000, h.max_us / 1000))
end

for _, p in ipairs(hasl_profiler.script_perf()) do
    if p.over_4ms or p.conn_leak or p.thread_leak then
        warn(string.format("ALERT [%s]: avg=%.2fms conns=%d(leak=%s) threads=%d(leak=%s)",
            p.name, p.avg_frame_ms, p.live_conns, tostring(p.conn_leak), p.live_threads, tostring(p.thread_leak)))
    end
end`
      }
    ],
    "hasl-snapshot": [
      {
        title: { zh: "拍摄实例快照、对比 Diff 并单项精准回退", en: "Capture Instance Snapshot, Diff & Revert Individual Fields" },
        code: `local Lighting = game:GetService("Lighting")
local s1 = hasl_snapshot.capture(Lighting, "before")

Lighting.ClockTime = 0
Lighting.Brightness = 5

local s2 = hasl_snapshot.capture(Lighting, "after")
local diff = hasl_snapshot.diff(s1, s2)
print("Changed properties:", diff.diff_count)
for _, item in ipairs(diff) do
    print(item.key, item.before, "->", item.after)
    if item.can_revert then
        hasl_snapshot.revert(s1, item.key)
    end
end`
      }
    ],
    "hasl-hooks": [
      {
        title: { zh: "查看全局 Hook 账本并按 LIFO 逆序安全卸载", en: "Inspect Active Hook Ledger & Safely Restore in LIFO Order" },
        code: `print("Active hooks:", hasl_hooks.count(), "epoch:", hasl_hooks.session_epoch())
for _, h in ipairs(hasl_hooks.list()) do
    print(string.format("#%d | kind=%s | owner=#%d | target=%s",
        h.id, tostring(h.kind), h.script_id, tostring(h.target_name)))
end
-- Restore all hooks owned by the current script:
-- hasl_hooks.restore_script(hasl_sandbox.current_id())`
      }
    ],
    "hasl-http": [
      {
        title: { zh: "切换 GitHub 多源 CDN 策略或配置私有镜像", en: "Switch GitHub Multi-CDN Routing Mode or Custom Mirror" },
        code: `hasl_http.set_cdn_mode("mirror_first") -- "auto" | "mirror_first" | "fallback_only" | "direct"
print("Active CDN mode:", hasl_http.get_cdn_mode())
-- Optional custom mirror prefix:
-- hasl_http.set_custom_mirror("https://mirror.example.com/")
-- hasl_http.reset_cdn_health()`
      }
    ],
    "hasl-gc": [
      {
        title: { zh: "C++ 原生高速检索 GC 堆中的闭包与表", en: "High-Speed Native C++ GC Closure & Table Scan" },
        code: `local items, status = hasl_gc.scan({
    mode = "closures",
    name = "Damage",
    constant = "FireServer",
    limit = 20,
})
print("GC scan:", status, "hits:", #items)
for _, info in ipairs(items) do
    print(info.name, info.source, "line:", info.line, "nups:", info.nups)
end`
      }
    ],
    "hasl-probe": [
      {
        title: { zh: "开启 3D 鼠标射线探针并读取命中坐标与路径", en: "Enable 3D Raycast Probe & Read Target Path / World Position" },
        code: `hasl_probe.enable(true)
task.wait(1)
local st = hasl_probe.status()
if st.valid then
    print(string.format("Hit: %s (%s) | dist=%.1f | pos=%s",
        st.path, st.class_name, st.distance, tostring(st.vec3)))
end
hasl_probe.enable(false)`
      }
    ],
    "hasl-dumper": [
      {
        title: { zh: "后台异步反编译并导出全游戏脚本", en: "Asynchronously Decompile & Dump All Game Scripts" },
        code: `local ok, err = hasl_dumper.start()
assert(ok, err)
while true do
    local st = hasl_dumper.status()
    print(string.format("Dump: %d/%d (ok=%d fail=%d) -> %s",
        st.done, st.total, st.ok, st.failed, st.output_dir))
    if not st.running then break end
    task.wait(0.5)
end`
      }
    ],
    "cat-env": [
      {
        title: { zh: "使用 getoriginalenv 绕过外部 Hook 获取干净环境与实例代理", en: "Bypass External Hooks Using getoriginalenv()" },
        code: `local cleanEnv = getoriginalenv()
local cleanPlayers = getoriginalenv(game:GetService("Players"))
print("Clean Player:", cleanPlayers.LocalPlayer.Name, "Clean request:", type(cleanEnv.request))`
      }
    ],
    "cat-closures": [
      {
        title: { zh: "hooksignal 前置拦截 + hookproto 原型级全局重定向", en: "hooksignal Pre-Fire Suppression & hookproto Global Redirect" },
        code: `local ev = Instance.new("BindableEvent")
ev.Event:Connect(function(msg) print("Received:", msg) end)
hooksignal(ev.Event, function(info, msg)
    if msg == "BLOCK" then return false end
end)
ev:Fire("OK")
ev:Fire("BLOCK") -- suppressed
restoresignal(ev.Event)

local function makeAdder(base)
    return function(x) return base + x end
end
local a1 = makeAdder(10)
hookproto(a1, function(x) return x * 100 end)
local a2 = makeAdder(20)
print(a1(3), a2(3)) -- 300, 300
restoreproto(a1)`
      }
    ],
    "cat-net": [
      {
        title: { zh: "RakNet 底层发包拦截与单帧屏蔽", en: "Intercept & Block Outgoing RakNet Packets" },
        code: `if raknet.is_enabled() then
    local hookId = raknet.add_send_hook(function(pkt)
        if pkt.PacketId == 0x1B then
            print("Captured:", raknet.get_packet_name(pkt.PacketId), "bytes:", pkt.Size)
            -- pkt:SetData(newBytes) or pkt:Block()
        end
    end)
    task.delay(5, function() raknet.remove_send_hook(hookId) end)
end`
      }
    ],
    "cat-drawing": [
      {
        title: { zh: "DrawingImmediate 零分配每帧 GPU 立即模式绘图", en: "Zero-Allocation Per-Frame DrawingImmediate HUD" },
        code: `local conn = DrawingImmediate.GetPaint(1):Connect(function()
    DrawingImmediate.FilledRectangle(Vector2.new(20, 20), Vector2.new(210, 44), Color3.fromRGB(16, 16, 22), 0.88, 8)
    DrawingImmediate.OutlinedText(
        Vector2.new(34, 34), DrawingImmediate.Fonts.Plex, 15,
        Color3.fromRGB(249, 115, 22), 1.0, "Hasl Immediate HUD", false, Color3.new(0, 0, 0), 1.0
    )
end)
task.delay(8, function() conn:Disconnect() end)`
      }
    ],
    "cat-fs": [
      {
        title: { zh: "DirectoryWatcher 脚本热重载 + 原生文件对话框", en: "DirectoryWatcher Hot-Reload & Native File Picker" },
        code: `makefolder("hotreload")
local watcher = DirectoryWatcher.new("hotreload")
watcher.OnChanged:Connect(function(path)
    print("[HotReload] Modified:", path)
end)

local file = openfiledialog({ Title = "Pick a Luau script" })
if file and file:IsFile() then
    print("Picked:", file:GetName(), "bytes:", #file:Read())
end`
      }
    ],
    "cat-compat": [
      {
        title: { zh: "原生 C++ 隐身 UI 保护（抗游戏脚本遍历）", en: "Native C++ Stealth GUI Protection" },
        code: `local secureRoot = createsecurefolder("HaslSecureUI", gethui())
local gui = Instance.new("ScreenGui")
gui.Name = "Overlay"
protect_gui(gui)
gui.Parent = secureRoot
print("Protected:", is_protected_gui(gui), issecuredinstance(gui))`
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

  // IDE-grade zero-dependency Luau syntax highlighter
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
    const raw = sig.includes("->") ? sig : sig;
    let s = esc(raw);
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
    left = left.replace(
      /^([A-Za-z_][A-Za-z0-9_]*)\b/,
      '<span class="tok-fn">$1</span>'
    );
    left = left.replace(
      /(<span class="tok-op">\.<\/span>)([A-Za-z_][A-Za-z0-9_]*)/g,
      '$1<span class="tok-fn">$2</span>'
    );
    left = left.replace(
      /:\s*([A-Za-z0-9_|{}?"\s]+?)(?=[,)]|$)/g,
      '<span class="tok-op">: </span><span class="tok-type">$1</span>'
    );
    return '<span class="tok-kw">function</span> ' + left + right;
  }

  // Build ordered page registry
  function buildPages() {
    const pages = [
      {
        slug: "introduction",
        group: "start",
        title: { zh: "简介与快速开始", en: "Introduction" },
        navLabel: { zh: "简介与快速开始", en: "Introduction" },
        mono: false
      }
    ];
    DATA.uniqueLibs.forEach((lib) => {
      pages.push({
        slug: lib.id,
        group: "unique",
        title: { zh: lib.name + " — " + lib.tag.zh, en: lib.name + " — " + lib.tag.en },
        navLabel: { zh: lib.name, en: lib.name },
        mono: true,
        exclusive: true,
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

  // Build flat command palette search index
  function buildSearchIndex() {
    const idx = [];
    PAGES.forEach((p) => {
      idx.push({
        pageSlug: p.slug,
        anchor: "",
        name: p.navLabel[lang],
        cat: p.group === "unique" ? (lang === "zh" ? "Hasl 专属库" : "Hasl Exclusive") : p.group === "start" ? (lang === "zh" ? "开始" : "Getting Started") : "API Reference",
        desc: p.lib ? p.lib.summary[lang] : p.title[lang],
        hay: (p.slug + " " + p.title.zh + " " + p.title.en + " " + (p.lib ? p.lib.summary.zh + " " + p.lib.summary.en : "")).toLowerCase()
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

  function renderSidebar() {
    const sb = document.getElementById("sidebar");
    const groups = [
      { id: "start", label: lang === "zh" ? "开始使用" : "Getting Started" },
      { id: "unique", label: lang === "zh" ? "Hasl 独家功能库 (10)" : "Hasl Exclusive (10)" },
      { id: "api", label: lang === "zh" ? "全量 API 参考 (14)" : "API Reference (14)" }
    ];
    sb.innerHTML = groups
      .map((g) => {
        const items = PAGES.filter((p) => p.group === g.id)
          .map(
            (p) => `
          <a class="sb-link ${p.slug === currentSlug ? "active" : ""}" href="#/${p.slug}" data-slug="${p.slug}">
            <span class="${p.mono ? "sb-mono" : ""}">${esc(p.navLabel[lang])}</span>
            ${p.exclusive ? '<span class="sb-dot" title="Hasl Exclusive"></span>' : ""}
          </a>`
          )
          .join("");
        return `
        <div class="sb-group">
          <div class="sb-group-head"><span>${esc(g.label)}</span><span class="sb-chevron">▾</span></div>
          <div class="sb-items">${items}</div>
        </div>`;
      })
      .join("");

    sb.querySelectorAll(".sb-group-head").forEach((h) => {
      h.addEventListener("click", () => h.parentElement.classList.toggle("collapsed"));
    });
  }

  function renderCodeBox(title, code) {
    return `
      <div class="code-box">
        <div class="code-bar">
          <span class="code-lang">${esc(title)}</span>
          <button class="copy-btn" type="button" data-copy-raw="${esc(code)}">${lang === "zh" ? "复制" : "Copy"}</button>
        </div>
        <pre class="luau-pre">${highlightLuau(code)}</pre>
      </div>`;
  }

  function renderPermCalc() {
    const presets = [
      { m: 5, l: "PermSafeDefault (5)" },
      { m: 7, l: lang === "zh" ? "本地场景 (7)" : "Local Scene (7)" },
      { m: 39, l: lang === "zh" ? "场景+文件 (39)" : "Scene + FS (39)" },
      { m: 255, l: "PermAll (255)" },
      { m: 0, l: lang === "zh" ? "全部拒绝 (0)" : "Deny All (0)" }
    ];
    const items = DATA.permissions
      .map(
        (p) => `
      <label class="perm-chk">
        <input type="checkbox" value="${p.bit}" ${(permMask & p.bit) !== 0 ? "checked" : ""}>
        <div>
          <strong>${p.name} (${p.bit} / ${p.hex})</strong>
          <span>${esc(p[lang])}</span>
        </div>
      </label>`
      )
      .join("");
    const names = DATA.permissions.filter((p) => (permMask & p.bit) !== 0).map((p) => p.name);
    const hex = "0x" + permMask.toString(16).toUpperCase().padStart(2, "0");
    const snippet = `hasl_sandbox.set_strict_mode(true); hasl_sandbox.set_default_perms(${permMask}) -- ${names.length ? names.join(" | ") : "None"}`;
    return `
      <div class="perm-box" id="perm-calc-widget">
        <div class="perm-top">
          <div>
            <strong>${lang === "zh" ? "交互式 8 位权限掩码计算器" : "Interactive 8-Bit Permission Mask Calculator"}</strong>
            <span id="perm-badge" style="margin-left:8px;font-family:var(--font-mono);color:var(--accent-hi);font-weight:700">${permMask} (${hex})</span>
          </div>
          <div class="perm-presets">
            ${presets.map((pr) => `<button class="preset-btn" type="button" data-preset="${pr.m}">${esc(pr.l)}</button>`).join("")}
          </div>
        </div>
        <div class="perm-grid">${items}</div>
        <div class="perm-out">
          <span id="perm-code">${highlightLuau(snippet)}</span>
          <button class="copy-btn" type="button" id="perm-copy" data-copy-raw="${esc(snippet)}">${lang === "zh" ? "复制" : "Copy"}</button>
        </div>
      </div>`;
  }

  function renderIntroPage() {
    const zh = lang === "zh";
    return `
      <div class="breadcrumb"><span>Hasl Docs</span><span class="sep">/</span><span>${zh ? "开始使用" : "Getting Started"}</span></div>
      <h1 class="page-title">${zh ? "Hasl Executor 开发者文档" : "Hasl Executor Documentation"}</h1>
      <p class="page-lead">${
        zh
          ? "面向 Luau 脚本开发者与逆向工程师的完整参考手册：覆盖 450+ 公开方法与别名、经典 <code>syn.*</code> / <code>bit.*</code> 兼容层、独创双模断点调试器、8 位细粒度权限沙箱与原子回滚系统，以及 10 个专属 <code>hasl_*</code> 工具库。"
          : "Complete developer reference for Hasl Executor: 450+ public Luau APIs & aliases, always-on <code>syn.*</code> / <code>bit.*</code> compatibility layers, Dual-Mode Source & In-Game Breakpoint Debugger, 8-Bit Permission Sandbox & Atomic Rollback, and 10 exclusive <code>hasl_*</code> libraries."
      }</p>

      <div class="meta-strip">
        <span class="meta-pill"><b>450+</b> ${zh ? "公开 API 与别名" : "Public APIs & Aliases"}</span>
        <span class="meta-pill"><b>10</b> ${zh ? "专属 hasl_* 库" : "Exclusive hasl_* Libs"}</span>
        <span class="meta-pill"><b>212/212</b> debUNC 100%</span>
        <span class="meta-pill"><b>Ctrl+K</b> ${zh ? "秒级全站检索" : "Instant Command Search"}</span>
      </div>

      <h2 class="doc-h2" id="unique-pillars">${zh ? "核心独家特性" : "Exclusive Hasl Features"}</h2>
      <div class="card-grid">
        <a class="link-card" href="#/hasl-sandbox">
          <div class="link-card-eyebrow">hasl_sandbox · 16 APIs</div>
          <h4>${zh ? "运行时沙箱与原子回滚" : "Runtime Sandbox & Rollback"}</h4>
          <p>${zh ? "轻量零污染追踪 + 严格沙箱 Shadow Globals，8 位权限门禁实时审计，一键按 LIFO 原子清理全部副作用。" : "Zero-pollution tracking + Strict Shadow Globals, 8-bit live permission gates, and one-click LIFO atomic rollback."}</p>
        </a>
        <a class="link-card" href="#/hasl-debug">
          <div class="link-card-eyebrow">hasl_debug · 21 APIs</div>
          <h4>${zh ? "双模源码 / 游戏脚本断点调试器" : "Dual-Mode Breakpoint Debugger"}</h4>
          <p>${zh ? "自写脚本单步调试（F5/F10/F11）、条件/日志断点、热改局部变量与 REPL，并支持直挂游戏内真实脚本活体断点。" : "Source-level stepping (F5/F10/F11), conditional/logpoints, live local/upvalue edits & REPL, plus live in-game script hooks."}</p>
        </a>
        <a class="link-card" href="#/hasl-watch">
          <div class="link-card-eyebrow">hasl_watch · 7 APIs</div>
          <h4>${zh ? "监视树与 __newindex 数据断点" : "Watch Tree & Data Breakpoints"}</h4>
          <p>${zh ? "对表字段或 Instance 属性挂载写入断点，自动记录旧值、新值与完整调用栈。" : "Attach __newindex write breakpoints to tables or Instances with old/new values and call stacks."}</p>
        </a>
        <a class="link-card" href="#/hasl-profiler">
          <div class="link-card-eyebrow">hasl_profiler · hasl_snapshot · hasl_gc</div>
          <h4>${zh ? "性能剖析、状态快照与原生 GC 检索" : "Profiler, Snapshots & Native GC Scan"}</h4>
          <p>${zh ? "微秒级 Remote/Signal 热点剖析、实例快照 Diff 单项还原、C++ 原生单遍 GC 检索与 3D 射线探针。" : "Microsecond Remote/Signal profiling, Instance snapshot diff & revert, native C++ GC scanning, and 3D raycast probe."}</p>
        </a>
      </div>

      <h2 class="doc-h2" id="quick-api">${zh ? "高频 API 分类入口" : "Popular API Categories"}</h2>
      <div class="card-grid">
        <a class="link-card" href="#/cat-closures">
          <div class="link-card-eyebrow">Closures &amp; Hooks</div>
          <h4>${zh ? "闭包、Hook、Proto 与 OTH" : "Closures, Hooks, Proto & OTH"}</h4>
          <p>${zh ? "hookfunction、hookmetamethod、hookproto、hooksignal、oth.hook 与 filtergc。" : "hookfunction, hookmetamethod, hookproto, hooksignal, oth.hook, and filtergc."}</p>
        </a>
        <a class="link-card" href="#/cat-net">
          <div class="link-card-eyebrow">Networking</div>
          <h4>${zh ? "HTTP、WebSocket 与 RakNet" : "HTTP, WebSocket & RakNet"}</h4>
          <p>${zh ? "内置 GitHub 多源 CDN 容灾的 request、WebSocket 与底层 RakNet 收发包拦截。" : "Multi-CDN failover request, WebSocket client, and low-level RakNet packet hooks."}</p>
        </a>
        <a class="link-card" href="#/cat-drawing">
          <div class="link-card-eyebrow">Graphics</div>
          <h4>${zh ? "Drawing 与 DrawingImmediate" : "Drawing & DrawingImmediate"}</h4>
          <p>${zh ? "原生 D3D11/ImGui 保留模式绘图对象与零分配每帧 GPU 立即模式渲染原语。" : "Native D3D11/ImGui retained primitives and zero-allocation per-frame immediate drawing."}</p>
        </a>
        <a class="link-card" href="#/cat-compat">
          <div class="link-card-eyebrow">Compatibility &amp; Stealth</div>
          <h4>${zh ? "syn.* / bit.* 与原生 UI 隐身保护" : "syn.* / bit.* & Stealth UI Protection"}</h4>
          <p>${zh ? "常驻 Synapse 兼容层、完整 17 函数位运算库及 C++ 底层 protect_gui / createsecurefolder。" : "Always-on Synapse compatibility, 17-function bit library, and native C++ protect_gui / createsecurefolder."}</p>
        </a>
      </div>

      <div class="callout accent">
        <span class="callout-ico">⚡</span>
        <p>${
          zh
            ? "提示：按下 <code>Ctrl + K</code>（或 <code>/</code>）可随时唤起命令面板，支持同时用中文描述、英文方法名或兼容别名瞬时定位任意函数。"
            : "Tip: Press <code>Ctrl + K</code> (or <code>/</code>) anywhere to open the Command Palette and jump straight to any function by name, alias, or description."
        }</p>
      </div>`;
  }

  function renderFnBlock(sig, desc, aliases, isExclusive) {
    const id = slugify(sig);
    const title = primaryName(sig);
    const aliasHtml =
      aliases && aliases.length
        ? `<div class="alias-row"><span>${lang === "zh" ? "别名:" : "Aliases:"}</span>${aliases
            .map((a) => `<span class="alias-chip">${esc(a)}</span>`)
            .join("")}</div>`
        : "";
    return `
      <section class="fn-block" id="${esc(id)}">
        <div class="fn-head">
          <div class="fn-title-wrap">
            <h3 class="fn-title">${esc(title)}</h3>
            <a class="fn-anchor" href="#/${currentSlug}#${esc(id)}" title="Copy link">#</a>
            ${isExclusive ? `<span class="badge-excl">${lang === "zh" ? "Hasl 独家" : "Hasl Exclusive"}</span>` : ""}
          </div>
        </div>
        <div class="sig-strip">
          <span class="sig-code">${highlightSignature(sig)}</span>
          <button class="copy-btn" type="button" data-copy-raw="${esc(sig)}">${lang === "zh" ? "复制" : "Copy"}</button>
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

    let html = "";
    if (page.slug === "introduction") {
      html = renderIntroPage();
    } else if (page.lib) {
      const lib = page.lib;
      let extra = "";
      if (lib.id === "hasl-sandbox") {
        extra = `
          <div class="callout emerald">
            <span class="callout-ico">🛡️</span>
            <p>${
              zh
                ? "<strong>双模式设计</strong>：默认开启轻量追踪模式（零闭包身份污染，100% 过 debUNC/sUNC），仍支持随时暂停与 <code>stop_and_rollback</code>；开启严格沙箱模式后启用 Shadow Globals 隔离与 8 位权限强制门禁。"
                : "<strong>Dual Mode</strong>: Lightweight tracking is always on with zero closure pollution (passes strict debUNC/sUNC) while supporting pause and atomic rollback. Strict Sandbox isolates <code>_G</code>/<code>getgenv()</code> and enforces the 8-bit permission gate."
            }</p>
          </div>
          ${renderPermCalc()}`;
      } else if (lib.id === "hasl-debug") {
        extra = `
          <div class="hotkey-strip">
            <span class="hk"><kbd>F5</kbd> ${zh ? "Continue 继续" : "Continue"}</span>
            <span class="hk"><kbd>F10</kbd> ${zh ? "Step Over 跳过" : "Step Over"}</span>
            <span class="hk"><kbd>F11</kbd> ${zh ? "Step Into 步入" : "Step Into"}</span>
            <span class="hk"><kbd>Shift+F11</kbd> ${zh ? "Step Out 跳出" : "Step Out"}</span>
            <span class="hk"><kbd>${zh ? "点击行号槽" : "Click Gutter"}</kbd> ${zh ? "切换断点" : "Toggle Breakpoint"}</span>
          </div>`;
      }

      const recipes = (RECIPES[lib.id] || [])
        .map((r) => renderCodeBox(r.title[lang], r.code))
        .join("");

      html = `
        <div class="breadcrumb"><span>Hasl Docs</span><span class="sep">/</span><span>${zh ? "Hasl 独家库" : "Hasl Exclusive"}</span><span class="sep">/</span><span>${esc(lib.name)}</span></div>
        <h1 class="page-title">${esc(lib.name)}</h1>
        <p class="page-lead">${esc(lib.summary[lang])}</p>
        ${extra}
        ${recipes ? `<h2 class="doc-h2" id="examples">${zh ? "实战示例" : "Examples"}</h2>${recipes}` : ""}
        <h2 class="doc-h2" id="methods">${zh ? "方法参考" : "Functions"}</h2>
        ${lib.methods.map((m) => renderFnBlock(m.sig, m[lang], [], true)).join("")}`;
    } else if (page.cat) {
      const cat = page.cat;
      const recipes = (RECIPES[cat.id] || [])
        .map((r) => renderCodeBox(r.title[lang], r.code))
        .join("");

      html = `
        <div class="breadcrumb"><span>Hasl Docs</span><span class="sep">/</span><span>API Reference</span><span class="sep">/</span><span>${esc(page.title[lang])}</span></div>
        <h1 class="page-title">${esc(page.title[lang])}</h1>
        <p class="page-lead">${zh ? `共收录 ${cat.items.length} 组公开方法、重载与兼容别名。` : `${cat.items.length} documented API groups, overloads, and compatibility aliases.`}</p>
        ${recipes ? `<h2 class="doc-h2" id="examples">${zh ? "使用示例" : "Examples"}</h2>${recipes}` : ""}
        <h2 class="doc-h2" id="methods">${zh ? "函数列表" : "Functions"}</h2>
        ${cat.items.map((it) => renderFnBlock(it.sig, it[lang], it.aliases, !!it.unique)).join("")}`;
    }

    // Prev / Next Pagination
    const prev = idx > 0 ? PAGES[idx - 1] : null;
    const next = idx >= 0 && idx < PAGES.length - 1 ? PAGES[idx + 1] : null;
    html += `
      <nav class="pager">
        ${
          prev
            ? `<a class="pager-card prev" href="#/${prev.slug}">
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
    if (!toc) return;
    if (tocObs) tocObs.disconnect();

    const heads = Array.from(document.querySelectorAll("#page-root .doc-h2, #page-root .fn-block"));
    if (!heads.length) {
      toc.innerHTML = "";
      return;
    }

    const linksHtml = heads
      .map((el) => {
        const id = el.id;
        const text = el.classList.contains("fn-block")
          ? el.querySelector(".fn-title").textContent
          : el.textContent;
        return `<a class="toc-link" href="#/${currentSlug}#${esc(id)}" data-target="${esc(id)}">${esc(text)}</a>`;
      })
      .join("");

    toc.innerHTML = `<div class="toc-title">${lang === "zh" ? "本页目录" : "On this page"}</div><div class="toc-list">${linksHtml}</div>`;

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

  function bindPageWidgets() {
    document.querySelectorAll("[data-copy-raw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = btn.dataset.copyRaw || "";
        navigator.clipboard.writeText(raw).then(() => {
          const orig = btn.textContent;
          btn.textContent = lang === "zh" ? "已复制" : "Copied";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = orig;
            btn.classList.remove("copied");
          }, 1300);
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
        const snippet = `hasl_sandbox.set_strict_mode(true); hasl_sandbox.set_default_perms(${mask}) -- ${names.length ? names.join(" | ") : "None"}`;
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

  // Router: #/slug or #/slug#anchor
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

  // Command Palette (Ctrl+K)
  function initCommandPalette() {
    const backdrop = document.getElementById("cmd-backdrop");
    const input = document.getElementById("cmd-input");
    const resultsEl = document.getElementById("cmd-results");
    const countEl = document.getElementById("cmd-count");

    function renderResults() {
      const q = (input.value || "").trim().toLowerCase();
      const idx = buildSearchIndex();
      cmdMatches = q ? idx.filter((it) => it.hay.includes(q)).slice(0, 30) : idx.slice(0, 14);
      cmdSelected = Math.min(cmdSelected, Math.max(0, cmdMatches.length - 1));
      countEl.textContent = lang === "zh" ? `匹配 ${cmdMatches.length} 项` : `${cmdMatches.length} results`;

      if (!cmdMatches.length) {
        resultsEl.innerHTML = `<div class="cmd-empty">${lang === "zh" ? "未找到匹配的 API 或文档" : "No matching APIs found"}</div>`;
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
        el.addEventListener("click", () => closeModal());
        el.addEventListener("mouseenter", () => {
          cmdSelected = Number(el.dataset.idx);
          resultsEl.querySelectorAll(".cmd-item").forEach((n, k) => n.classList.toggle("selected", k === cmdSelected));
        });
      });
    }

    function openModal() {
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      input.placeholder = lang === "zh" ? "搜索任意函数、别名、hasl_* 或中英文说明..." : "Search functions, aliases, hasl_*, or guides...";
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
    document.title = lang === "zh" ? "Hasl 文档 — Luau API · 调试器 · 沙箱参考手册" : "Hasl Documentation — Luau API, Debugger & Sandbox";
    document.getElementById("search-trigger-label").textContent = lang === "zh" ? "搜索 API、别名或指南..." : "Search documentation...";
    document.querySelectorAll(".lang-seg button").forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    document.getElementById("theme-btn").textContent = isLight ? "🌙" : "☀️";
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

    document.querySelectorAll(".lang-seg button").forEach((b) => {
      b.addEventListener("click", () => {
        lang = b.dataset.lang;
        localStorage.setItem("hasl-docs-lang", lang);
        syncTopbar();
        renderPage(currentSlug, "");
      });
    });

    const sb = document.getElementById("sidebar");
    document.getElementById("menu-btn").addEventListener("click", () => sb.classList.toggle("open"));
    sb.addEventListener("click", (e) => {
      if (e.target.closest(".sb-link")) sb.classList.remove("open");
    });

    window.addEventListener("hashchange", handleRoute);
  }

  initChrome();
  initCommandPalette();
  syncTopbar();
  handleRoute();
})();
