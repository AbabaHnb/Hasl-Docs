// Hasl Executor Bilingual (ZH / EN) Structured API & Feature Catalog
window.HASL_DOCS = {
  ui: {
    zh: {
      pageTitle: "Hasl Executor — 官方 API 文档 · 调试器 · 沙箱与专属库指南",
      menuBtn: "☰ 目录",
      brandBadge: "debUNC 100% · 10 独家库",
      searchPlaceholder: "搜索任意 API、别名、hasl_* 方法（支持中英文，如 hookproto, sandbox, 断点）...",
      themeToLight: "☀️ 浅色",
      themeToDark: "🌙 深色",
      langToggle: "EN",
      navCore: "核心特色指南",
      navOverview: "概览与快速入口",
      navSandbox: "运行时沙箱与回滚",
      navDebugger: "双模断点调试器",
      navWatch: "监视树与数据断点",
      navAdvanced: "高阶扩展库实战",
      navUnique: "10 个专属 hasl_* 库",
      navApi: "全量 API 参考 (14 类)",
      heroTitleSuffix: "开发者与 API 完整手册",
      heroDesc:
        '覆盖 Hasl 全部公开 Luau 全局函数、经典兼容层（<code>syn.*</code> / <code>bit.*</code>）、独创<strong>双模源码/游戏脚本断点调试器</strong>、<strong>8 位细粒度权限沙箱与原子回滚系统</strong>，以及 <strong>10 个专属 <code>hasl_*</code> 工具库</strong>与 <code>raknet</code> / <code>getoriginalenv</code> / <code>DrawingImmediate</code> 实战教程。',
      stat1: "公开方法、别名与重载",
      stat2: '独家 <code>hasl_*</code> 研发与逆向库',
      stat3: "debUNC 100% · sUNC 全量回归通过",
      stat4: "实时权限门禁 & LIFO 原子回滚",
      fc1Title: "运行时沙箱与一键回滚",
      fc1Desc: "轻量追踪零污染 + 严格沙箱 Shadow Globals，随时暂停、审计越权、实景提权或原子清空全部副作用。",
      fc2Title: "双模断点调试器",
      fc2Desc: "支持自写脚本逐行单步（F5/F10/F11）、条件/日志断点、热改变量，更支持直挂游戏内真实脚本活体断点。",
      fc3Title: "全套独家工具库",
      fc3Desc: "覆盖性能热点剖析、实例快照 Diff、Hook 统一账本、多源 CDN 路由、GC 检索、3D 射线探针与全图脚本导出。",
      fc4Title: "全量可检索 API 手册",
      fc4Desc: '按 <code>Ctrl+K</code> 秒级检索全部 14 大类标准接口、别名、<code>raknet</code>、<code>oth</code>、<code>DrawingImmediate</code> 与兼容层。',
      clearFilter: "清空筛选",
      s1Head: '一、运行时脚本沙箱与原子回滚（<code>hasl_sandbox</code>）',
      s1Badge: "16 个原生 API",
      s1Sub: 'Hasl 为每个运行的脚本分配唯一 <code>scriptId</code>，全程追踪其创建的线程、连接、Hook、实例与属性变更，并提供两套运行模式：',
      s1Mode1Title: "1. 轻量追踪模式（默认常开）",
      s1Mode1Desc: '通过 <code>hasl_sandbox.set_strict_mode(false)</code> 保持默认开启。<strong>零闭包身份污染</strong>，完全兼容严苛的 UNC/sUNC 检测，同时仍支持暂停、恢复与 <code>stop_and_rollback(sid)</code> 一键清理资源。',
      s1Mode2Title: "2. 严格沙箱模式（隔离审查）",
      s1Mode2Desc: '通过 <code>hasl_sandbox.set_strict_mode(true)</code> 开启。自动隔离 <code>_G</code> / <code>getgenv()</code>（Shadow Globals 不污染真实环境），代理 <code>task.*</code> / <code>Instance.new</code>，并按 <strong>8 位权限位掩码</strong> 实时拦截越权调用。',
      permCalcTitle: "交互式 8 位权限掩码计算器",
      presetSafe: "PermSafeDefault (5)",
      presetLocal: "仅本地场景 (7)",
      presetLocalFs: "本地 + 文件 (39)",
      presetAll: "PermAll (255)",
      presetNone: "全部拒绝 (0)",
      copyConfig: "复制配置代码",
      copyBtn: "复制",
      copiedBtn: "已复制",
      codeSandboxTitle: "Luau 实战 · 隔离审查未知脚本、审计越权日志并一键原子回滚",
      s2Head: '二、双模断点调试器（<code>hasl_debug</code>）',
      s2Badge: "21 个原生 API",
      s2Sub: "Hasl 调试器同时支持<strong>执行器自写脚本源码级单步调试</strong>与<strong>游戏内真实脚本活体断点挂钩</strong>，并内置 ImGui 面板可视化交互。",
      hkF5: "Continue 继续",
      hkF10: "Step Over 单步跳过",
      hkF11: "Step Into 单步步入",
      hkSF11: "Step Out 跳出函数",
      hkGutterKey: "点击行号槽",
      hkGutter: "切换断点",
      s2ModeATitle: "模式 A · 执行器源码级调试（17 API）",
      s2ModeADesc: '通过 <code>hasl_debug.run(src, "@name")</code> 编译行级陷阱：支持普通行断点、条件断点、<code>{expr}</code> 插值日志点、异常自动中断（<code>break_on_error</code>）、栈帧切换、热改局部变量/Upvalue 与暂停态 REPL。',
      s2ModeBTitle: "模式 B · 游戏真实脚本活体调试（4 API）",
      s2ModeBDesc: '通过 <code>game_scripts()</code> 与 <code>attach_game_script()</code> 直接挂钩正在运行的 <code>LocalScript</code> / <code>ModuleScript</code> 闭包，暂停时直接读写 <code>arg1..argN</code>、<code>args</code>、命名形参与活跃 Upvalue 表 <code>_U</code>。',
      codeDebugATitle: "Luau 实战 A · 条件断点 + 日志点插值 + 暂停态 REPL 与热改局部变量",
      codeDebugBTitle: "Luau 实战 B · 对游戏内真实 ModuleScript / LocalScript 挂载活体日志点",
      s3Head: '三、实时监视树与 <code>__newindex</code> 数据断点（<code>hasl_watch</code>）',
      s3Badge: "7 个原生 API",
      s3Sub: '当需要定位“到底哪段代码篡改了某个表字段或实例属性”时，使用 <code>hasl_watch.set_bp</code> 直接拦截写入并抓取旧值、新值与完整调用栈。',
      codeWatchTitle: "Luau 实战 · 安装字段写入数据断点并捕获调用栈",
      s4Head: '四、全部 10 个 Hasl 专属 <code>hasl_*</code> 库完整参考',
      s4Badge: "75 个独家方法",
      codeUniqueTitle: "Luau 实战 · 性能剖析 (hasl_profiler) + 状态快照还原 (hasl_snapshot) + GC 检索 (hasl_gc)",
      s5Head: "五、Hasl 高阶特色扩展库实战",
      s5Badge: "底层增强能力",
      codeAdvTitle: "Luau 实战 · getoriginalenv / hooksignal / hookproto / raknet / DrawingImmediate / 原生隐身 UI",
      s6Head: "六、全量 API 分类参考手册（14 大类）",
      s6Badge: "实时可搜索 · 按类别过滤",
      chipAll: "全部方法",
      chipUnique: "仅看 Hasl 独家 / 特色",
      chipCore: "环境 / 实例 / 交互",
      chipHooks: "闭包 / Hook / 信号 / Actor",
      chipDebug: "Debug / 元表 / 脚本",
      chipNet: "HTTP / WS / RakNet",
      chipFs: "文件系统 / 对话框 / 杂项",
      chipDraw: "加密 / 压缩 / Drawing",
      chipCompat: "syn.* / bit.* / UI 保护",
      thMethod: "方法签名",
      thMethodAlias: "方法 / 别名",
      thDesc: "说明",
      badgeUnique: "Hasl 特色",
      filterSummary: (n, q) => `筛选结果：共匹配 ${n} 项 API${q ? `（关键词：“${q}”）` : ""}`,
      footerLeft: "Hasl Executor Documentation · 中英双语 · 深浅色主题 · 零外部 CDN 依赖"
    },
    en: {
      pageTitle: "Hasl Executor — Official API Docs · Debugger · Sandbox & Unique Libraries",
      menuBtn: "☰ Menu",
      brandBadge: "debUNC 100% · 10 Exclusive Libs",
      searchPlaceholder: "Search any API, alias, or hasl_* method (EN/ZH, e.g. hookproto, sandbox, 断点)...",
      themeToLight: "☀️ Light",
      themeToDark: "🌙 Dark",
      langToggle: "中文",
      navCore: "Core Feature Guides",
      navOverview: "Overview & Quick Start",
      navSandbox: "Runtime Sandbox & Rollback",
      navDebugger: "Dual-Mode Debugger",
      navWatch: "Watch Tree & Data BPs",
      navAdvanced: "Advanced Extension Libs",
      navUnique: "10 Exclusive hasl_* Libs",
      navApi: "Full API Reference (14)",
      heroTitleSuffix: "Developer & API Reference",
      heroDesc:
        'Complete documentation for every public Luau global, classic compatibility layers (<code>syn.*</code> / <code>bit.*</code>), Hasl’s <strong>Dual-Mode Source & In-Game Breakpoint Debugger</strong>, <strong>8-Bit Permission Sandbox & Atomic Rollback</strong>, plus all <strong>10 exclusive <code>hasl_*</code> libraries</strong> and <code>raknet</code> / <code>getoriginalenv</code> / <code>DrawingImmediate</code>.',
      stat1: "Public APIs, Aliases & Overloads",
      stat2: 'Exclusive <code>hasl_*</code> Dev & RE Libs',
      stat3: "debUNC 100% · Zero sUNC Regression",
      stat4: "Live Permission Gate & LIFO Rollback",
      fc1Title: "Runtime Sandbox & Atomic Rollback",
      fc1Desc: "Zero-pollution lightweight tracking + Strict Sandbox Shadow Globals. Pause, audit blocked calls, unlock live, or atomically revert every side effect.",
      fc2Title: "Dual-Mode Breakpoint Debugger",
      fc2Desc: "Line/conditional/logpoint stepping (F5/F10/F11), hot-editing locals & REPL for executor scripts, plus live breakpoint hooks on running in-game scripts.",
      fc3Title: "10 Exclusive hasl_* Toolkits",
      fc3Desc: "Call-chain profiler, Instance/table snapshot & diff, unified hook ledger, multi-CDN routing, native GC scanner, 3D raycast probe & full-game dumper.",
      fc4Title: "Instant-Search Full API Catalog",
      fc4Desc: 'Press <code>Ctrl+K</code> to search all 14 API categories, aliases, <code>raknet</code>, <code>oth</code>, <code>DrawingImmediate</code>, and compatibility layers.',
      clearFilter: "Reset Filters",
      s1Head: '1. Runtime Script Sandbox & Atomic Rollback (<code>hasl_sandbox</code>)',
      s1Badge: "16 Native APIs",
      s1Sub: 'Every script executed in Hasl receives a unique <code>scriptId</code> that tracks its threads, signal connections, hooks, created instances, and modified properties across two modes:',
      s1Mode1Title: "1. Lightweight Tracking Mode (Default Always-On)",
      s1Mode1Desc: 'Active by default with <code>hasl_sandbox.set_strict_mode(false)</code>. <strong>Zero closure identity pollution</strong> (passes strict UNC/sUNC checks) while still allowing pause, resume, and <code>stop_and_rollback(sid)</code>.',
      s1Mode2Title: "2. Strict Sandbox Mode (Isolated Auditing)",
      s1Mode2Desc: 'Enable via <code>hasl_sandbox.set_strict_mode(true)</code>. Isolates <code>_G</code> / <code>getgenv()</code> via Shadow Globals, proxies <code>task.*</code> / <code>Instance.new</code>, and enforces an <strong>8-bit permission gate</strong> in real time.',
      permCalcTitle: "Interactive 8-Bit Permission Mask Calculator",
      presetSafe: "PermSafeDefault (5)",
      presetLocal: "Local Scene Only (7)",
      presetLocalFs: "Local + Files (39)",
      presetAll: "PermAll (255)",
      presetNone: "Deny All (0)",
      copyConfig: "Copy Snippet",
      copyBtn: "Copy",
      copiedBtn: "Copied",
      codeSandboxTitle: "Luau Recipe · Isolate Untrusted Scripts, Audit Blocked Calls & Atomic Rollback",
      s2Head: '2. Dual-Mode Breakpoint Debugger (<code>hasl_debug</code>)',
      s2Badge: "21 Native APIs",
      s2Sub: "Hasl ships with both a <strong>source-level step debugger for executor scripts</strong> and a <strong>live hook debugger for running Roblox scripts</strong>, paired with an ImGui overlay panel.",
      hkF5: "Continue",
      hkF10: "Step Over",
      hkF11: "Step Into",
      hkSF11: "Step Out",
      hkGutterKey: "Click Gutter",
      hkGutter: "Toggle Breakpoint",
      s2ModeATitle: "Mode A · Executor Source-Level Debugging (17 APIs)",
      s2ModeADesc: 'Compile with line traps via <code>hasl_debug.run(src, "@name")</code>: line/conditional breakpoints, <code>{expr}</code> logpoints, <code>break_on_error</code> exception breaks, frame switching, live local/upvalue editing & paused REPL.',
      s2ModeBTitle: "Mode B · Live In-Game Script Debugging (4 APIs)",
      s2ModeBDesc: 'Scan and attach breakpoints to live <code>LocalScript</code> / <code>ModuleScript</code> closures via <code>game_scripts()</code> & <code>attach_game_script()</code>, inspecting real <code>arg1..argN</code>, <code>args</code>, named params, and live upvalues <code>_U</code>.',
      codeDebugATitle: "Luau Recipe A · Conditional Breakpoint + Logpoint + Paused REPL & Hot-Edit Locals",
      codeDebugBTitle: "Luau Recipe B · Attach Non-Intrusive Logpoint to Live In-Game ModuleScript",
      s3Head: '3. Live Watch Tree & <code>__newindex</code> Data Breakpoints (<code>hasl_watch</code>)',
      s3Badge: "7 Native APIs",
      s3Sub: 'Need to find out <em>who</em> mutated a table field or instance property? Install a <code>__newindex</code> data breakpoint via <code>hasl_watch.set_bp</code> to capture old/new values and full call stacks.',
      codeWatchTitle: "Luau Recipe · Data Write Breakpoint with Call-Stack Capture",
      s4Head: '4. All 10 Exclusive <code>hasl_*</code> Libraries Reference',
      s4Badge: "75 Exclusive Methods",
      codeUniqueTitle: "Luau Recipe · Profiler (hasl_profiler) + Snapshot Revert (hasl_snapshot) + Native GC Scan (hasl_gc)",
      s5Head: "5. Advanced Hasl Extension Libraries",
      s5Badge: "Low-Level Power Tools",
      codeAdvTitle: "Luau Recipe · getoriginalenv / hooksignal / hookproto / raknet / DrawingImmediate / Native Protected UI",
      s6Head: "6. Full Categorized API Reference (14 Categories)",
      s6Badge: "Live Search · Category Filters",
      chipAll: "All APIs",
      chipUnique: "Hasl Exclusive Only",
      chipCore: "Env / Instances / Interact",
      chipHooks: "Closures / Hooks / Signals / Actors",
      chipDebug: "Debug / Metatable / Scripts",
      chipNet: "HTTP / WS / RakNet",
      chipFs: "Filesystem / Dialogs / Misc",
      chipDraw: "Crypt / Compression / Drawing",
      chipCompat: "syn.* / bit.* / UI Protect",
      thMethod: "Signature",
      thMethodAlias: "Method / Aliases",
      thDesc: "Description",
      badgeUnique: "Hasl Exclusive",
      filterSummary: (n, q) => `Showing ${n} matching APIs${q ? ` for "${q}"` : ""}`,
      footerLeft: "Hasl Executor Documentation · Bilingual ZH/EN · Dark/Light Theme · Zero External CDN"
    }
  },

  permissions: [
    { bit: 1, hex: "0x01", name: "ReadScene", zh: "读取场景实例与属性", en: "Read scene instances & properties" },
    { bit: 2, hex: "0x02", name: "WriteScene", zh: "修改场景属性、写入隐藏属性", en: "Modify scene & hidden properties" },
    { bit: 4, hex: "0x04", name: "CreateInstances", zh: "调用 Instance.new 创建实例", en: "Create instances via Instance.new" },
    { bit: 8, hex: "0x08", name: "CallRemotes", zh: "调用 RemoteEvent / RemoteFunction", en: "Invoke RemoteEvent / RemoteFunction" },
    { bit: 16, hex: "0x10", name: "NetworkHttp", zh: "发起 request / HttpGet / WebSocket", en: "Send HTTP / WebSocket requests" },
    { bit: 32, hex: "0x20", name: "Filesystem", zh: "读写或删除工作区文件", en: "Read, write, or delete workspace files" },
    { bit: 64, hex: "0x40", name: "Hooks", zh: "挂载 hookfunction / hookmetamethod / hooksignal / hookproto", en: "Install function / metamethod / signal / proto hooks" },
    { bit: 128, hex: "0x80", name: "WriteGlobals", zh: "向真实 _G / getgenv() 写入全局键", en: "Write directly to real _G / getgenv()" }
  ],

  uniqueLibs: [
    {
      id: "hasl-sandbox",
      name: "hasl_sandbox",
      tag: { zh: "16 方法 · 隔离与回滚", en: "16 Methods · Sandbox & Rollback" },
      summary: {
        zh: "运行时脚本沙箱、8 位细粒度权限门禁、暂停/恢复、越权审计、原地实景提权与原子级资源回滚。",
        en: "Runtime script sandbox with 8-bit permission gates, pause/resume, blocked-call audit logs, live permission unlock, and atomic LIFO resource rollback."
      },
      methods: [
        { sig: "hasl_sandbox.list() -> {ScriptInfo}", zh: "列出所有已登记脚本，返回 id / name / state / perms / is_strict / threads / connections / hooks / instances / props / blocked_count", en: "List all tracked scripts with id, name, state, perms, is_strict, threads, connections, hooks, instances, props, blocked_count" },
        { sig: "hasl_sandbox.current_id() -> number", zh: "获取当前运行脚本的唯一 scriptId", en: "Return the unique scriptId of the calling script" },
        { sig: "hasl_sandbox.pause(sid: number) -> boolean", zh: "暂停指定脚本的所有追踪线程与信号回调", en: "Pause all tracked threads and signal callbacks owned by sid" },
        { sig: "hasl_sandbox.resume(sid: number) -> boolean", zh: "恢复被暂停的脚本", en: "Resume a paused script" },
        { sig: "hasl_sandbox.stop_and_rollback(sid: number) -> table", zh: "终止脚本并按 LIFO 逆序原子回滚线程、连接、Hook、属性、全局与实例，返回 {found, threads, connections, hooks, props, globals, instances}", en: "Terminate script and atomically revert threads, connections, hooks, properties, globals, and instances in LIFO order; returns cleanup counts" },
        { sig: "hasl_sandbox.force_kill(sid: number) -> boolean", zh: "强制终止卡死或死循环脚本的线程", en: "Force-terminate hung or infinite-loop script threads" },
        { sig: "hasl_sandbox.clear_finished() -> number", zh: "清理列表中已终止的历史记录", en: "Prune terminated script entries from the registry" },
        { sig: "hasl_sandbox.set_strict_mode(enabled: boolean)", zh: "开启/关闭全局严格沙箱模式（Shadow Globals + 8 位权限强制门禁）", en: "Enable or disable global Strict Sandbox mode (Shadow Globals + 8-bit permission gate)" },
        { sig: "hasl_sandbox.is_strict_mode() -> boolean", zh: "查询当前是否处于严格沙箱模式", en: "Check whether Strict Sandbox mode is active" },
        { sig: "hasl_sandbox.get_permissions(sid: number) -> number", zh: "获取指定脚本当前 8 位权限掩码", en: "Get the active 8-bit permission bitmask of a script" },
        { sig: "hasl_sandbox.set_permissions(sid: number, mask: number) -> boolean", zh: "动态修改运行中脚本的权限掩码", en: "Dynamically update a running script's permission bitmask" },
        { sig: "hasl_sandbox.get_default_perms() -> number", zh: "获取新脚本默认权限掩码（安全默认 PermSafeDefault = 5）", en: "Get default permission mask for newly started scripts (default PermSafeDefault = 5)" },
        { sig: "hasl_sandbox.set_default_perms(mask: number)", zh: "设置新脚本默认权限掩码", en: "Set default permission bitmask for newly started scripts" },
        { sig: "hasl_sandbox.blocked_events(sid?: number) -> {BlockedEvent}", zh: "获取越权拦截审计日志：{id, perm, perm_name, detail}", en: "Retrieve blocked permission audit records: {id, perm, perm_name, detail}" },
        { sig: "hasl_sandbox.unlock_live(sid: number) -> boolean", zh: "原地将受限脚本解锁为 PermAll (255)，无需重启", en: "Upgrade a sandboxed script to PermAll (255) live in place without restarting" },
        { sig: "hasl_sandbox.promote_to_live(sid: number) -> boolean", zh: "回滚沙箱试用实例并在无限制真实环境中重跑该脚本", en: "Roll back sandbox trial artifacts and re-run the script unlocked on the live scene" }
      ]
    },
    {
      id: "hasl-debug",
      name: "hasl_debug",
      tag: { zh: "21 方法 · 双模断点调试器", en: "21 Methods · Dual-Mode Debugger" },
      summary: {
        zh: "同时支持执行器脚本源码级单步调试（行/条件/日志断点、异常中断、热改变量、暂停态 REPL）与游戏内真实 LocalScript/ModuleScript 活体断点调试。",
        en: "Source-level step debugger for executor scripts (line/conditional/logpoints, break-on-error, live local/upvalue edit, paused REPL) plus live breakpoint hooks on running Roblox LocalScripts & ModuleScripts."
      },
      methods: [
        { sig: "hasl_debug.set_bp(chunkOrInst, line, condOrLogMsg?, isLogpoint?, funcHint?) -> bpId", zh: "设置行断点、条件断点或 {expr} 插值日志点（不暂停执行）", en: "Set a line breakpoint, conditional breakpoint, or non-pausing {expr} interpolated logpoint" },
        { sig: "hasl_debug.clear_bps(chunk?)", zh: "清除指定 chunk 或全部断点", en: "Clear breakpoints for a specific chunk or all chunks" },
        { sig: "hasl_debug.list_bps(chunk?) -> {BpInfo}", zh: "列出断点列表及命中次数", en: "List registered breakpoints and their hit counts" },
        { sig: "hasl_debug.mute_bps(muted?: boolean) -> boolean", zh: "全局静音或恢复全部断点", en: "Globally mute or unmute all breakpoints" },
        { sig: "hasl_debug.break_on_error(enabled?: boolean) -> boolean", zh: "开启/关闭未捕获异常自动中断冻结现场", en: "Toggle automatic pause on uncaught runtime errors" },
        { sig: "hasl_debug.run(source: string, chunkName?) -> (boolean, string?)", zh: "以行级陷阱模式编译并调试运行 Luau 源码", en: "Compile source with line traps and run under the debugger" },
        { sig: "hasl_debug.state() -> table", zh: "返回当前暂停状态：{paused, is_exception, is_game, script_id, chunk, line, reason, message, frame, frames, locals, upvalues}", en: "Return full debugger state: {paused, is_exception, is_game, script_id, chunk, line, reason, message, frame, frames, locals, upvalues}" },
        { sig: "hasl_debug.continue() / step_over() / step_into() / step_out()", zh: "继续、单步跳过、单步步入、跳出当前函数（对应 F5 / F10 / F11 / Shift+F11）", en: "Continue, Step Over, Step Into, Step Out (maps to F5 / F10 / F11 / Shift+F11)" },
        { sig: "hasl_debug.pause() / stop()", zh: "立即在下一行暂停 / 终止当前调试会话", en: "Request immediate pause on next line / terminate active debug session" },
        { sig: "hasl_debug.select_frame(level: number) -> boolean", zh: "切换当前检视的调用栈帧层级", en: "Select active stack frame for locals, upvalues, and REPL evaluation" },
        { sig: "hasl_debug.set_local(slot, valueExpr, frame?) -> (boolean, string?)", zh: "热修改当前暂停栈帧的局部变量", en: "Hot-edit a local variable slot while paused" },
        { sig: "hasl_debug.set_upvalue(slot, valueExpr, frame?) -> (boolean, string?)", zh: "热修改当前暂停栈帧的 Upvalue", en: "Hot-edit an upvalue slot while paused" },
        { sig: "hasl_debug.repl(expr: string, frame?) -> (boolean, string)", zh: "在暂停态上下文中直接求值/读写局部变量与环境", en: "Evaluate any Luau expression in the paused frame context" },
        { sig: "hasl_debug.game_scripts() -> {GameScriptInfo}", zh: "【游戏活体模式】扫描 GC 中所有游戏脚本原型与函数行范围", en: "[In-Game Mode] Scan live LocalScript/ModuleScript protos, closures, and function line ranges" },
        { sig: "hasl_debug.attach_game_script(instOrPath, line, condOrLog?, isLog?, funcHint?) -> (bpId, count, summary)", zh: "【游戏活体模式】对游戏真实脚本挂钩断点；暂停态直接暴露 arg1..argN、args、命名形参与 _U", en: "[In-Game Mode] Attach breakpoint/logpoint to live game script closures; exposes arg1..argN, args, named params, and _U upvalues" },
        { sig: "hasl_debug.sync_game_bps() -> hookedCount", zh: "同步挂钩新加载或延迟实例化的游戏脚本闭包", en: "Sync and hook newly instantiated game script closures" },
        { sig: "hasl_debug.detach_game_bps()", zh: "完全卸载所有游戏脚本调试 Hook 并零残留恢复原闭包", en: "Cleanly detach all in-game script debug hooks and restore originals" }
      ]
    },
    {
      id: "hasl-watch",
      name: "hasl_watch",
      tag: { zh: "7 方法 · 监视树与数据断点", en: "7 Methods · Watch & Data BPs" },
      summary: {
        zh: "实时表达式监视树与基于 __newindex 的表/实例写入断点，精准抓出修改字段的调用栈。",
        en: "Live expression watch tree and __newindex data write breakpoints on tables or Instances with call-stack capture."
      },
      methods: [
        { sig: "hasl_watch.add(expr: string) -> watchId", zh: "添加实时求值监视表达式", en: "Add a live watch expression" },
        { sig: "hasl_watch.list() -> {WatchEntry}", zh: "读取全部监视表达式及其展开值", en: "List all watches with evaluated values and types" },
        { sig: "hasl_watch.edit(watchId, valExpr) -> (boolean, string?)", zh: "运行时改写监视项对应的变量/属性", en: "Modify the target variable/property of a watch entry live" },
        { sig: "hasl_watch.clear()", zh: "清空监视树", en: "Clear all watch expressions" },
        { sig: "hasl_watch.set_bp(targetExpr, keyFilter?, pauseScript?) -> (bpId | nil, string?)", zh: "安装 __newindex 数据写入断点（keyFilter 默认 \"*\"；支持命中即暂停）", en: "Install a __newindex write breakpoint (keyFilter defaults to \"*\"; optionally pause script on hit)" },
        { sig: "hasl_watch.clear_bps()", zh: "移除全部数据写入断点", en: "Remove all data write breakpoints" },
        { sig: "hasl_watch.hits() -> {HitRecord}", zh: "查询命中历史：{bp_id, target, key, old, new, script_id, stack}", en: "Read data breakpoint hit records: {bp_id, target, key, old, new, script_id, stack}" }
      ]
    },
    {
      id: "hasl-profiler",
      name: "hasl_profiler",
      tag: { zh: "7 方法 · 调用链与泄漏分析", en: "7 Methods · Profiler & Leak Monitor" },
      summary: {
        zh: "Remote / Signal / RenderStep 微秒级调用链采样、热点聚合排行以及单脚本帧预算与连接/线程泄漏检测。",
        en: "Microsecond call-chain sampling for Remotes, Signals, and RenderSteps with hotspot aggregation and per-script leak detection."
      },
      methods: [
        { sig: "hasl_profiler.start(durationMs?: number)", zh: "启动采样录制（默认 5000 ms）", en: "Start profiler capture window (default 5000 ms)" },
        { sig: "hasl_profiler.stop()", zh: "提前停止采样", en: "Stop active profiler capture early" },
        { sig: "hasl_profiler.clear()", zh: "清空采样数据", en: "Clear recorded events and hotspot stats" },
        { sig: "hasl_profiler.status() -> table", zh: "返回 {active, elapsed_ms, duration_ms, event_count}", en: "Return {active, elapsed_ms, duration_ms, event_count}" },
        { sig: "hasl_profiler.events(limit?: number) -> {Event}", zh: "返回原始事件明细：{seq, kind, script_id, target, method, duration_us, caller, line}", en: "Return raw call events: {seq, kind, script_id, target, method, duration_us, caller, line}" },
        { sig: "hasl_profiler.hotspots() -> {Hotspot}", zh: "按总耗时降序返回聚合热点：{kind, script_id, target, calls, total_us, max_us}", en: "Return aggregated hotspots sorted by total microseconds: {kind, script_id, target, calls, total_us, max_us}" },
        { sig: "hasl_profiler.script_perf(scriptId?: number) -> {PerfInfo}", zh: "返回帧耗时与泄漏指标：{script_id, name, last_frame_ms, avg_frame_ms, peak_frame_ms, over_4ms, live_threads, live_conns, conn_leak, thread_leak}", en: "Return per-script frame timings and connection/thread leak flags" }
      ]
    },
    {
      id: "hasl-snapshot",
      name: "hasl_snapshot",
      tag: { zh: "5 方法 · 状态快照与 Diff", en: "5 Methods · Snapshot & Revert" },
      summary: {
        zh: "对任意 Roblox Instance 或 Luau 表拍摄全字段快照，支持前后 Diff 对比与单项属性精准还原。",
        en: "Capture full property/field snapshots of any Roblox Instance or Luau table, diff changes, and revert individual fields."
      },
      methods: [
        { sig: "hasl_snapshot.capture(target, label?) -> (snapId, entryCount)", zh: "拍摄目标对象（Instance / table / 表达式）状态快照", en: "Capture state snapshot of an Instance, table, or expression string" },
        { sig: "hasl_snapshot.diff(beforeId, afterId) -> table", zh: "对比两次快照，返回 diff_count 与每项 {kind, key, before, after, before_type, after_type, can_revert}", en: "Diff two snapshots; returns diff_count and per-key change records with can_revert flag" },
        { sig: "hasl_snapshot.revert(snapId, key) -> boolean", zh: "将指定字段还原回 snapId 时的原始值", en: "Revert a specific property/key back to its snapId value" },
        { sig: "hasl_snapshot.list() -> {SnapMeta}", zh: "列出所有已保存快照", en: "List all stored snapshots" },
        { sig: "hasl_snapshot.clear()", zh: "清空所有快照", en: "Clear all stored snapshots" }
      ]
    },
    {
      id: "hasl-hooks",
      name: "hasl_hooks",
      tag: { zh: "7 方法 · Hook 统一账本", en: "7 Methods · Hook Ledger" },
      summary: {
        zh: "集中管理所有 Function / Metamethod / Signal / Proto / OTH 钩子，支持单条或按脚本 LIFO 逆序安全卸载。",
        en: "Unified lifecycle ledger tracking all Function, Metamethod, Signal, Proto, and OTH hooks with safe LIFO restoration."
      },
      methods: [
        { sig: "hasl_hooks.list(scriptId?) -> {HookRecord}", zh: "列出活跃 Hook 清单（可按脚本 ID 过滤）", en: "List active hooks, optionally filtered by owner scriptId" },
        { sig: "hasl_hooks.restore(hookId) -> boolean", zh: "按 ID 卸载单条 Hook", en: "Restore a single hook by hookId" },
        { sig: "hasl_hooks.restore_script(scriptId) -> number", zh: "按 LIFO 逆序卸载指定脚本安装的全部 Hook", en: "Restore all hooks installed by a script in LIFO order" },
        { sig: "hasl_hooks.restore_all() -> number", zh: "一键清空并恢复全执行器所有活跃 Hook", en: "Restore every active hook across the executor" },
        { sig: "hasl_hooks.count(scriptId?) -> number", zh: "统计活跃 Hook 数量", en: "Return active hook count" },
        { sig: "hasl_hooks.session_epoch() -> number", zh: "返回当前会话纪元号", en: "Return current hook ledger session epoch" },
        { sig: "hasl_hooks.blocked_calls() -> number", zh: "统计因沙箱权限被拦截的 Hook 安装次数", en: "Return count of hook attempts blocked by sandbox permissions" }
      ]
    },
    {
      id: "hasl-http",
      name: "hasl_http",
      tag: { zh: "5 方法 · 多源 CDN 路由", en: "5 Methods · Multi-CDN Routing" },
      summary: {
        zh: "内置 GitHub Raw/Release 多源镜像故障转移与健康度评分，解决复杂网络下脚本拉取失败。",
        en: "Built-in multi-source GitHub Raw/Release CDN failover, mirror routing, and automatic node health scoring."
      },
      methods: [
        { sig: "hasl_http.get_cdn_mode() -> string", zh: "获取当前 CDN 路由模式", en: "Get active GitHub CDN routing mode" },
        { sig: "hasl_http.set_cdn_mode(mode)", zh: "切换模式：\"auto\" | \"mirror_first\" | \"fallback_only\" | \"direct\"", en: "Switch routing mode: \"auto\" | \"mirror_first\" | \"fallback_only\" | \"direct\"" },
        { sig: "hasl_http.get_custom_mirror() -> string", zh: "获取自定义反代镜像前缀", en: "Get configured custom mirror prefix URL" },
        { sig: "hasl_http.set_custom_mirror(url: string)", zh: "设置自定义 GitHub 镜像前缀（空串清除）", en: "Set custom GitHub mirror prefix (pass \"\" to clear)" },
        { sig: "hasl_http.reset_cdn_health()", zh: "重置所有 CDN 节点的失败计数与冷却状态", en: "Reset failure counts and cooldowns across all CDN mirrors" }
      ]
    },
    {
      id: "hasl-gc",
      name: "hasl_gc",
      tag: { zh: "1 方法 · 高速 GC 检索", en: "1 Method · Native GC Scanner" },
      summary: {
        zh: "C++ 原生单次遍历 GC 堆并按函数名、常量、Upvalue、表键/值实时过滤，性能远超纯 Lua 遍历。",
        en: "Single-pass C++ GC heap scanner filtering closures and tables by name, constants, upvalues, keys, or values."
      },
      methods: [
        { sig: "hasl_gc.scan({mode, name?, constant?, upvalue?, key?, value?, limit?}) -> (items, status)", zh: "mode 为 \"closures\" 或 \"tables\"，返回命中的闭包或表摘要列表", en: "Scan live GC \"closures\" or \"tables\" with multi-field filters" }
      ]
    },
    {
      id: "hasl-probe",
      name: "hasl_probe",
      tag: { zh: "3 方法 · 3D 空间射线探针", en: "3 Methods · 3D Spatial Probe" },
      summary: {
        zh: "从鼠标实时发射 3D 射线拾取世界对象路径、类名、距离、CFrame 与世界坐标，支持冻结采样。",
        en: "Live 3D mouse raycast probe displaying target Instance path, class name, distance, CFrame, and world Vec3 with freeze toggle."
      },
      methods: [
        { sig: "hasl_probe.enable(enabled?: boolean) -> boolean", zh: "开启或关闭 3D 射线探针", en: "Enable or disable the 3D spatial raycast probe" },
        { sig: "hasl_probe.freeze(frozen?: boolean) -> boolean", zh: "冻结/解冻当前探针命中结果", en: "Freeze or unfreeze the currently targeted 3D hit" },
        { sig: "hasl_probe.status() -> table", zh: "返回 {enabled, valid, frozen, path, class_name, distance, cframe, vec3}", en: "Return {enabled, valid, frozen, path, class_name, distance, cframe, vec3}" }
      ]
    },
    {
      id: "hasl-dumper",
      name: "hasl_dumper",
      tag: { zh: "3 方法 · 全游戏脚本异步导出", en: "3 Methods · Async Script Dumper" },
      summary: {
        zh: "后台多线程异步批量抓取并反编译全场景 LocalScript / ModuleScript，按目录树保存至磁盘。",
        en: "Non-blocking background worker that decompiles and exports all game LocalScripts & ModuleScripts mirroring Roblox's hierarchy."
      },
      methods: [
        { sig: "hasl_dumper.start(placeId?: number) -> (boolean, string?)", zh: "启动后台异步全游戏脚本导出", en: "Start asynchronous full-game script decompilation dump" },
        { sig: "hasl_dumper.cancel()", zh: "取消正在执行的导出任务", en: "Cancel an in-progress dump job" },
        { sig: "hasl_dumper.status() -> table", zh: "返回 {running, total, done, failed, ok, output_dir, message}", en: "Return {running, total, done, failed, ok, output_dir, message}" }
      ]
    }
  ],

  apiCategories: [
    {
      id: "cat-env",
      group: "core",
      title: { zh: "1. 环境与脚本执行", en: "1. Environment & Execution" },
      items: [
        { sig: "getgenv() -> table", aliases: ["getglobalenv"], zh: "返回执行器共享全局表（严格沙箱模式下自动代理到私有 Shadow Globals）", en: "Return shared executor global table (proxied to Shadow Globals in Strict Sandbox mode)" },
        { sig: "getrenv() -> table", aliases: [], zh: "返回 Roblox 原生全局环境表", en: "Return Roblox's native global environment table" },
        { sig: "getrenvglobal(name: string) -> any", aliases: [], zh: "直接从 Roblox 原生全局表读取键值", en: "Read a named key directly from Roblox's global environment" },
        { sig: "getrenvshared() -> table", aliases: [], zh: "返回 Roblox 全局 shared 表", en: "Return Roblox's global shared table" },
        { sig: "getfenv(target?: function | number) -> table", aliases: [], zh: "获取函数或栈层级环境表", en: "Get environment table of a function or stack level" },
        { sig: "gettenv(thread?: thread) -> table", aliases: ["getthreadenv"], zh: "获取指定线程的全局环境表", en: "Get the global environment table of a thread" },
        { sig: "getoriginalenv(instance?: Instance) -> table | userdata", aliases: [], unique: true, zh: "无参返回不可被 Hook 污染的干净冻结全局快照；传入 Instance 返回绕过元方法钩子的原生代理", en: "Returns a frozen, unhookable snapshot of clean globals; when given an Instance, returns a hook-bypassing proxy" },
        { sig: "loadstring(source: string, chunkname?: string) -> (function | nil, string?)", aliases: [], zh: "编译 Luau 源码为可执行闭包", en: "Compile Luau source code into a callable closure" },
        { sig: "dofile(path: string) -> ...any", aliases: [], zh: "读取并运行工作区脚本文件", en: "Load and immediately execute a Luau script from workspace" },
        { sig: "identifyexecutor() -> (string, string)", aliases: ["getexecutorname", "getexecutorversion"], zh: "返回执行器名称与版本号", en: "Return executor name and version string" },
        { sig: "getthreadidentity() -> number", aliases: ["getidentity", "getthreadcontext"], zh: "获取当前线程 Identity 权限等级（默认 8）", en: "Get current thread Roblox Identity level (default 8)" },
        { sig: "setthreadidentity(level: number)", aliases: ["setidentity", "setthreadcontext"], zh: "设置当前线程 Identity 及对应 Capability 位", en: "Set current thread Identity level and capabilities" },
        { sig: "queue_on_teleport(code: string)", aliases: ["queueonteleport"], zh: "添加跨服传送后自动执行的脚本", en: "Queue a script to run automatically after teleporting" },
        { sig: "clearteleportqueue()", aliases: ["clear_teleport_queue", "clearqueueonteleport"], zh: "清空跨服传送脚本队列", en: "Clear all queued teleport scripts" },
        { sig: "trampolinecall(fn: function, ...any) -> ...any", aliases: ["trampoline_call", "syn.trampoline_call"], unique: true, zh: "通过干净蹦床调用栈帧执行目标函数，隐藏执行器栈上下文", en: "Execute target function via a clean spoofed trampoline call frame" },
        { sig: "secure_call(fn, targetScript, ...any) -> ...any", aliases: ["syn.secure_call"], zh: "在目标脚本上下文环境中安全调用函数", en: "Call a function under the simulated context of a target script" }
      ]
    },
    {
      id: "cat-closures",
      group: "hooks",
      title: { zh: "2. 闭包、Hook 与离线程钩子 (OTH)", en: "2. Closures, Hooks & Off-Thread Hooks" },
      items: [
        { sig: "iscclosure(fn) / islclosure(fn) / isnewcclosure(fn) -> boolean", aliases: [], zh: "检测 C 闭包 / Luau 闭包 / newcclosure 包装闭包", en: "Check whether a function is a C closure, Luau closure, or newcclosure wrapper" },
        { sig: "isexecutorclosure(fn: function) -> boolean", aliases: ["checkclosure", "isourclosure"], zh: "判断函数是否由执行器创建", en: "Check if a closure was created by the executor" },
        { sig: "checkcaller() -> boolean", aliases: [], zh: "判断当前调用是否来源于执行器线程", en: "Return true if invoked from an executor thread" },
        { sig: "isourcallstack() / isexecutorthread(th?) -> boolean", aliases: ["isourthread"], zh: "检测调用栈或线程是否归属执行器", en: "Check whether the call stack or thread belongs to the executor" },
        { sig: "islineinfo(fn: function) -> boolean", aliases: [], zh: "检查函数原型是否包含行号调试信息", en: "Check whether a Luau proto retains line debug info" },
        { sig: "newcclosure(fn: function, debugname?: string) -> function", aliases: [], zh: "将 Luau 函数包装为可 yield 的 C 闭包", en: "Wrap a Luau function in a yieldable C closure" },
        { sig: "newlclosure(fn: function) -> function", aliases: [], zh: "将任意函数包装为 Luau 闭包", en: "Wrap any function into a Luau closure" },
        { sig: "clonefunction(fn: function) -> function", aliases: ["cloneclosure"], zh: "深度克隆闭包，克隆体不受原函数后续 hook 影响", en: "Deep-clone a closure so future hooks on the original do not affect the clone" },
        { sig: "compareclosures(a, b) -> boolean", aliases: ["comparefunctions"], zh: "比较两个闭包是否指向同一底层原型/C 函数", en: "Compare whether two closures share the same underlying proto or C function" },
        { sig: "protectclosure(fn: function) -> function", aliases: [], zh: "保护闭包禁止被后续 hookfunction 篡改", en: "Protect a closure against subsequent hookfunction overrides" },
        { sig: "setstackhidden(fn, hidden) / isstackhidden(fn)", aliases: [], zh: "控制或查询函数是否在调用栈追踪中隐藏", en: "Hide or inspect stack-visibility flag on a function" },
        { sig: "hookfunction(target, hook) -> function", aliases: ["hookfunc", "replaceclosure"], zh: "重定向目标函数至 hook，支持 L/C 全组合并登记至 hasl_hooks 账本", en: "Redirect target to hook (all L/C combinations) and record in hasl_hooks ledger" },
        { sig: "restorefunction(target) / isfunctionhooked(target)", aliases: ["restorefunc", "restoreclosure", "is_function_hooked", "ishooked"], zh: "恢复被 Hook 函数或查询 Hook 状态", en: "Restore a hooked function or query its hook state" },
        { sig: "hookmetamethod(obj, metamethod, hook) -> function", aliases: [], zh: "Hook 对象元表中的指定元方法（如 __namecall / __index）", en: "Hook a metamethod (__namecall, __index, __newindex, etc.) on an object's metatable" },
        { sig: "hookproto(target, hook) / isprotohooked(target) / restoreproto(target)", aliases: [], unique: true, zh: "原型 (Proto*) 级入口重定向：对当前及未来所有同原型派生闭包生效", en: "Proto*-level entry redirect: applies to every existing and future closure instantiated from that proto" },
        { sig: "hooksignal(signal, callback) / issignalhooked(signal) / restoresignal(signal)", aliases: [], unique: true, zh: "RBXScriptSignal 前置拦截器；callback(info, ...args) 返回 false 即抑制本次触发", en: "Pre-fire interceptor for RBXScriptSignal; return false from callback(info, ...args) to suppress firing" },
        { sig: "filtergc(kind, options, returnOne?) -> table | any", aliases: [], zh: "按条件高速过滤 GC 中的 function 或 table", en: "High-speed structured GC filter for functions and tables" },
        { sig: "oth.hook(target, hook) / oth.unhook(target)", aliases: ["syn.oth"], unique: true, zh: "Off-Thread Hook：在隔离线程中执行 Hook 回调，隐藏执行器调用栈", en: "Off-Thread Hook: runs hook callback on a separate thread to hide executor stack frames" },
        { sig: "oth.is_hook_thread(th?) / oth.get_original_thread() / oth.get_root_callback(fn)", aliases: [], zh: "查询 OTH 线程身份、触发原线程与最底层原始回调", en: "Inspect OTH thread identity, original caller thread, and root unhooked callback" }
      ]
    },
    {
      id: "cat-mt-gc",
      group: "debug",
      title: { zh: "3. 元表与垃圾回收 (Metatable & GC)", en: "3. Metatables & GC" },
      items: [
        { sig: "getrawmetatable(obj) / setrawmetatable(obj, mt)", aliases: [], zh: "绕过 __metatable 锁直接读写对象真实元表", en: "Read or replace an object's real metatable bypassing __metatable locks" },
        { sig: "isreadonly(t) / iswritable(t) / setreadonly(t, bool)", aliases: ["iswriteable", "makereadonly", "makewritable", "makewriteable"], zh: "读写表的只读（frozen）状态", en: "Inspect or toggle table read-only / frozen status" },
        { sig: "getnamecallmethod() / setnamecallmethod(name: string)", aliases: [], zh: "在 __namecall 钩子内读取或篡改当前调用的方法名", en: "Get or rewrite the active method name inside a __namecall hook" },
        { sig: "getgc(includeTables?: boolean) -> {any}", aliases: [], zh: "枚举 GC 中全部存活闭包（includeTables=true 时含表与 userdata）", en: "Enumerate live GC closures (and tables/userdata when includeTables is true)" },
        { sig: "getreg() -> table", aliases: ["debug.getregistry"], zh: "返回底层 Lua Registry 表", en: "Return the underlying Lua Registry table" }
      ]
    },
    {
      id: "cat-debug",
      group: "debug",
      title: { zh: "4. Debug 自省与字节码检查器 (Inspector)", en: "4. Debug & Bytecode Inspector" },
      items: [
        { sig: "debug.getinfo(fnOrLevel) / debug.setinfo(fn, info)", aliases: ["getinfo"], zh: "读取/修改函数调试元数据（source / what / linedefined / nups / numparams / func 等）", en: "Inspect or edit function debug metadata (source, what, linedefined, nups, numparams, func)" },
        { sig: "debug.getupvalues / getupvalue / setupvalue / setupvalues / getupvaluecount", aliases: ["getupvalues", "getupvalue", "setupvalue"], zh: "读写闭包 Upvalue 与数量统计", en: "Read, write, and count closure upvalues" },
        { sig: "debug.getconstants / getconstant / setconstant / getconstantcount", aliases: ["getconstants", "getconstant", "setconstant"], zh: "读写 Luau 原型常量池", en: "Read, modify, and count Luau proto constants" },
        { sig: "debug.getprotos / getproto(fn, idx, active?) / setproto / getprotosinfo", aliases: ["getprotos", "getproto"], zh: "读取/替换子原型；active=true 时从 GC 搜索活跃实例闭包", en: "Inspect or replace child protos; active=true searches GC for live instantiated closures" },
        { sig: "debug.getstack / setstack / getstacksize / getlocal / setlocal", aliases: ["getstack", "setstack", "getlocal", "setlocal"], zh: "读写指定调用栈帧寄存器与局部变量", en: "Read or write stack registers and locals at a call-stack level" },
        { sig: "debug.getcallstack(th?) / isvalidlevel(lvl) / getfenv / setfenv / getmetatable / setmetatable", aliases: [], zh: "调用栈检查与绕锁元表/环境访问", en: "Call-stack introspection and raw metatable/environment helpers" },
        { sig: "debug.getsafeenv(th?) / setsafeenv / setname(fn, name) / isuntouched(fn)", aliases: [], zh: "控制 safeenv 优化标记、修改函数调试名与检测是否未被 Hook", en: "Toggle thread safeenv flag, rename function debugname, or verify untouched status" },
        { sig: "getfunctionbytecode(fn) -> string", aliases: ["dumpbytecode"], unique: true, zh: "序列化函数原型为原始 Luau 字节码", en: "Serialize a Luau function proto into raw bytecode" },
        { sig: "getfunctionhash(fn) -> string", aliases: [], zh: "计算函数字节码与结构指纹 SHA-384 哈希", en: "Compute SHA-384 fingerprint hash of a function's bytecode" },
        { sig: "closureaddress(fn) / getclosureinfo(fn)", aliases: [], unique: true, zh: "获取闭包内存地址与完整原型内部结构摘要", en: "Get memory address and full internal proto/closure layout metadata" },
        { sig: "getobjectreferences(obj) / getfunctionreferences(fn) -> {any}", aliases: [], unique: true, zh: "反向追踪 GC 中所有引用目标对象或函数的闭包与表", en: "Find all live GC tables and closures holding a reference to an object or function" }
      ]
    },
    {
      id: "cat-scripts",
      group: "debug",
      title: { zh: "5. 脚本与反编译器", en: "5. Scripts & Decompiler" },
      items: [
        { sig: "decompile(script | fn | bytecode) -> string", aliases: [], zh: "反编译 LocalScript / ModuleScript / 函数 / 原始或 RSB1 字节码", en: "Decompile LocalScripts, ModuleScripts, closures, or raw/RSB1 bytecode" },
        { sig: "getscriptbytecode(script) -> string", aliases: ["dumpstring"], zh: "提取脚本解压后的标准 Luau 字节码", en: "Extract decompressed Luau bytecode from a script instance" },
        { sig: "getscriptclosure(script) -> function", aliases: ["getscriptfunction"], zh: "将脚本字节码加载为可执行闭包（不立即运行）", en: "Load a script's bytecode as a callable closure without running it" },
        { sig: "getsenv(script) / getmenv(module) -> table", aliases: [], zh: "获取运行中脚本或已加载 ModuleScript 的环境表", en: "Get runtime environment of a running script or loaded ModuleScript" },
        { sig: "getscripthash(script) -> string", aliases: [], zh: "计算脚本字节码 SHA-384 哈希", en: "Compute SHA-384 hash of a script's bytecode" },
        { sig: "getcallingscript() / getscriptthread(script) / getallthreads()", aliases: [], zh: "反查调用脚本、脚本关联线程与全部存活线程", en: "Inspect calling script, script's live thread, or all live Luau threads" },
        { sig: "iscorescript(s) / getscriptname(s) / getscriptpath(s)", aliases: [], zh: "判断 CoreScript 及获取脚本名称与完整路径", en: "Check CoreScript status and retrieve script name or full path" }
      ]
    },
    {
      id: "cat-instances",
      group: "core",
      title: { zh: "6. 实例、缓存与反射", en: "6. Instances, Cache & Reflection" },
      items: [
        { sig: "gethui() -> Instance", aliases: ["get_hidden_gui"], zh: "返回抗游戏检测的隐藏 UI 容器", en: "Return the hidden executor GUI container" },
        { sig: "getcustomasset(path, noCache?) / writecustomasset(path, data) -> string", aliases: ["getsynasset"], zh: "将工作区文件注册为 rbxasset:// 资产 URI", en: "Map a workspace file to a usable rbxasset:// content URI" },
        { sig: "getinstances() / getnilinstances() -> {Instance}", aliases: [], zh: "枚举引擎中所有存活实例或 Parent==nil 实例", en: "Enumerate all live instances or unparented (nil) instances" },
        { sig: "getscripts() / getmodules() / getloadedmodules(excludeCore?) / getrunningscripts()", aliases: [], zh: "枚举各类脚本与已加载模块", en: "Enumerate scripts, ModuleScripts, loaded modules, and running scripts" },
        { sig: "isloadedmodule(m) / islocalsourcecontainer(i) / getscriptfromthread(th) / isnetworkowner(part)", aliases: ["getthreadscript"], zh: "模块状态、源码容器、线程反查与物理网络所有权判断", en: "Check loaded module state, source container, thread owner script, and BasePart network ownership" },
        { sig: "getchildren(i) / getdescendants(i) / getinstancesbyclass(cls) / getroot(i)", aliases: [], zh: "原生层级遍历与按类名筛选", en: "Native hierarchy traversal and exact ClassName filtering" },
        { sig: "cloneref(inst) / compareinstances(a, b)", aliases: ["clonereference"], zh: "创建同底层对象的独立 userdata 引用并支持底层等价比较", en: "Create a distinct userdata handle pointing to the same engine Instance and compare underlying identity" },
        { sig: "cache.invalidate(i) / cache.iscached(i) / cache.replace(old, new) / cache.validate(i)", aliases: [], zh: "操作 Roblox Instance 桥接缓存", en: "Inspect, invalidate, replace, or validate Roblox's Instance bridge cache" },
        { sig: "gethiddenproperty(i, prop) / sethiddenproperty(i, prop, val)", aliases: [], zh: "读写非脚本化/隐藏属性", en: "Read or write non-scriptable / hidden Instance properties" },
        { sig: "isscriptable(i, prop) / setscriptable(i, prop, bool)", aliases: [], zh: "查询或动态开启属性的脚本可访问性", en: "Query or dynamically toggle a property's scriptable flag" },
        { sig: "getproperties(i) / gethiddenproperties(i)", aliases: ["get_properties", "get_hidden_properties"], zh: "列出类的全部属性与隐藏属性名", en: "List all properties or hidden properties on an Instance's class" },
        { sig: "getcallbackvalue(i, prop) / setcallbackvalue(i, prop, fn)", aliases: ["getcallbackmember", "set_callback_value", "setcallbackmember", "set_callback_member"], zh: "读写 OnInvoke / OnClientInvoke 等回调型成员", en: "Get or set callback properties such as BindableFunction.OnInvoke" },
        { sig: "getsimulationradius() / setsimulationradius(r, maxR?)", aliases: [], zh: "读写本地玩家物理模拟半径", en: "Get or set LocalPlayer physics simulation radius" },
        { sig: "getbspval(i, prop) / getpcd(meshPart)", aliases: ["getpcdprop"], zh: "读取 BinaryString 属性与 MeshPart 的 PhysicalConfigData", en: "Read BinaryString properties and MeshPart PhysicalConfigData" }
      ]
    },
    {
      id: "cat-interact",
      group: "core",
      title: { zh: "7. 场景交互", en: "7. Scene Interaction" },
      items: [
        { sig: "firetouchinterest(partA, partB, toggle: 0|1|bool)", aliases: [], zh: "触发 TouchStarted (0/false) 或 TouchEnded (1/true) 物理碰撞", en: "Simulate TouchStarted (0/false) or TouchEnded (1/true) between two BaseParts" },
        { sig: "fireproximityprompt(prompt, amount?, skip?)", aliases: [], zh: "触发 ProximityPrompt 交互", en: "Trigger a ProximityPrompt interaction" },
        { sig: "getproximitypromptduration(p) / setproximitypromptduration(p, sec)", aliases: [], zh: "读写 ProximityPrompt 按住时长", en: "Get or modify ProximityPrompt HoldDuration" },
        { sig: "fireclickdetector(detector, distance?, eventName?)", aliases: [], zh: "触发 ClickDetector（支持 MouseClick / RightMouseClick / MouseHoverEnter / Leave）", en: "Fire ClickDetector events (MouseClick, RightMouseClick, MouseHoverEnter, MouseHoverLeave)" }
      ]
    },
    {
      id: "cat-signals",
      group: "hooks",
      title: { zh: "8. 信号与并行 Actor", en: "8. Signals & Parallel Actors" },
      items: [
        { sig: "getconnections(signal) / getconnection(signal, idx)", aliases: [], zh: "枚举信号连接代理（支持 .Function/.Enabled/.ForeignState/.Thread/:Fire/:Defer/:Enable/:Disable/:Disconnect）", en: "Enumerate signal connection proxies with .Function, .Enabled, .ForeignState, .Thread, :Fire, :Defer, :Enable, :Disable, :Disconnect" },
        { sig: "firesignal(signal, ...any)", aliases: [], zh: "触发信号上全部已启用连接", en: "Fire all enabled connections bound to a signal" },
        { sig: "disableconnection(c) / enableconnection(c) / isconnectionenabled(c)", aliases: [], zh: "控制单个信号连接的启停", en: "Disable, enable, or query an individual connection" },
        { sig: "replicatesignal(signal, ...any) / cansignalreplicate(signal)", aliases: [], zh: "向服务端复制底层可同步信号及检测支持性", en: "Replicate supported engine signals to the server and query eligibility" },
        { sig: "getsignalarguments(s) / getsignalargumentsinfo(s) / getsignalwhitelist()", aliases: ["getallreplicatesignals"], zh: "查询信号参数类型与可复制白名单", en: "Inspect signal parameter types and replicated signal whitelist" },
        { sig: "Signal.new()", aliases: ["PsmSignal", "syn.signal"], zh: "纯 Luau 轻量自定义信号类", en: "Lightweight pure-Luau custom Signal class" },
        { sig: "getactors() / getdeletedactors() / getactorthreads() / getactorfromthread(th) / getcurrentactor() / isparallel()", aliases: ["get_actors", "get_deleted_actors", "get_actor_threads", "get_actor_from_thread", "get_current_actor", "is_parallel"], zh: "并行 Actor 枚举、线程反查与并行态判断", en: "Inspect live/deleted Actors, parallel threads, and parallel execution state" },
        { sig: "runonactor(actor, code, ...any) / runonthread(th, code, ...any)", aliases: ["run_on_actor", "run_on_thread"], zh: "将代码注入到指定并行 Actor VM 或目标线程中执行", en: "Execute Luau source inside a target parallel Actor VM or thread context" },
        { sig: "createcommchannel() -> (id, BindableEvent) / getcommchannel(id)", aliases: ["create_comm_channel", "get_comm_channel"], zh: "创建与获取跨 Actor VM 通信频道", en: "Create or fetch cross-Actor communication channels" }
      ]
    },
    {
      id: "cat-fs",
      group: "fs",
      title: { zh: "9. 文件系统、异步 IO、目录监听与文件对话框", en: "9. Filesystem, Async IO, Watcher & Dialogs" },
      items: [
        { sig: "readfile / writefile / appendfile / isfile / isfolder / makefolder / delfile / delfolder / listfiles / loadfile", aliases: ["getfilecontents", "setfilecontents"], zh: "沙箱内标准工作区文件与目录操作", en: "Sandboxed workspace file and directory operations" },
        { sig: "getfilesize(p) / getfileextension(p) / renamefile(old, new)", aliases: ["movefile"], zh: "文件大小、扩展名查询与重命名/移动", en: "Query file size/extension and rename or move workspace paths" },
        { sig: "saveinstance(options?)", aliases: [], zh: "导出当前游戏或实例树为 .rbxl / .rbxm", en: "Serialize current place or instance hierarchy to .rbxl / .rbxm" },
        { sig: "readfileasync / writefileasync / appendfileasync / loadfileasync", aliases: [], unique: true, zh: "非阻塞后台工作线程异步文件 IO（自动 yield 不卡帧）", en: "Non-blocking worker-thread async filesystem IO that yields cleanly without frame hitches" },
        { sig: "DirectoryWatcher.new(path?) -> Watcher", aliases: [], unique: true, zh: "基于 Win32 ReadDirectoryChangesW 的实时目录监控（.OnChanged/.OnCreated/.OnDeleted/.OnRenamed/:Destroy）", en: "Native Win32 ReadDirectoryChangesW directory watcher with OnChanged/OnCreated/OnDeleted/OnRenamed signals" },
        { sig: "openfiledialog / openfilesdialog / openfolderdialog / savefiledialog", aliases: [], unique: true, zh: "原生 Win32 COM 文件/文件夹对话框，返回受沙箱保护的 FileHandle/FolderHandle（:Read/:Write/:Append/:List/:MakeFolder/:Delete）", en: "Native Win32 COM file/folder pickers returning sandboxed FileHandle/FolderHandle objects" }
      ]
    },
    {
      id: "cat-net",
      group: "net",
      title: { zh: "10. HTTP、WebSocket 与 RakNet", en: "10. HTTP, WebSocket & RakNet" },
      items: [
        { sig: "request(options) -> {Success, StatusCode, StatusMessage, Headers, Body}", aliases: ["http_request", "http.request", "syn.request"], zh: "异步 HTTP/HTTPS 请求，内置指纹头与 GitHub 多源 CDN 故障转移", en: "Async HTTP/HTTPS client with fingerprint headers and automatic GitHub multi-CDN failover" },
        { sig: "httpget(url, cache?) / httppost(url, body, contentType?)", aliases: ["HttpGet", "HttpGetAsync", "HttpPost", "HttpPostAsync"], zh: "快捷 GET / POST 请求", en: "Shorthand async GET and POST helpers" },
        { sig: "getobjects(assetUrl) -> {Instance}", aliases: ["GetObjects"], zh: "加载 rbxassetid:// 资产对象", en: "Load rbxassetid:// asset instances" },
        { sig: "WebSocket.connect(url, headers?) -> WSClient", aliases: ["websocket", "syn.websocket"], zh: "异步 ws:// / wss:// 客户端（:Send/:Close/.OnMessage/.OnClose）", en: "Async ws:// / wss:// client with :Send, :Close, .OnMessage, .OnClose" },
        { sig: "raknet.add_send_hook / remove_send_hook / add_receive_hook / remove_receive_hook", aliases: ["addsendhook", "removesendhook", "addreceivehook", "removereceivehook"], unique: true, zh: "RakNet 底层收发包钩子，回调入参 RakNetPacket 支持 .PacketId/.Data/.Size/:SetData/:Block", en: "Intercept outgoing/incoming RakNet packets; RakNetPacket supports .PacketId, .Data, .Size, :SetData, :Block" },
        { sig: "raknet.send / receive / is_enabled / block_packet / unblock_packet / is_packet_blocked / clear_blocks / get_packet_name", aliases: ["isenabled", "blockpacket", "unblockpacket", "ispacketblocked", "clearblocks", "getpacketname"], unique: true, zh: "RakNet 发包注入、按 Packet ID 全局屏蔽与包名查询", en: "Inject custom packets, block/unblock by Packet ID, and resolve packet names" }
      ]
    },
    {
      id: "cat-crypt",
      group: "draw",
      title: { zh: "11. 加密、编码与压缩", en: "11. Cryptography, Encoding & Compression" },
      items: [
        { sig: "crypt.encrypt(data, key, iv?, mode?) / crypt.decrypt(...)", aliases: ["syn.crypt.encrypt", "syn.crypt.decrypt"], zh: "AES 对称加解密，完整支持 CBC / ECB / CTR / GCM / CFB / CFB8 / OFB", en: "AES encryption/decryption supporting CBC, ECB, CTR, GCM, CFB, CFB8, and OFB" },
        { sig: "crypt.hash(data, algo?) / crypt.hmac(data, key, algo?)", aliases: ["crypt.digest"], zh: "支持 sha1 / sha256 / sha384 / sha512 / sha3-224/256/384/512 / md5", en: "Cryptographic hashes and HMAC (SHA-1/256/384/512, SHA3-224/256/384/512, MD5)" },
        { sig: "crypt.derive(secret, len?, salt?, iter?) / generatebytes(n) / generatekey() / random(n)", aliases: ["crypt.derivekey", "crypt.randomstring", "randomstring"], zh: "PBKDF2 密钥派生与 CSPRNG 随机数/密钥生成", en: "PBKDF2 key derivation and CSPRNG random byte/key generation" },
        { sig: "crypt.base64encode / base64decode / crypt.hex.encode / decode", aliases: ["base64.encode", "base64.decode", "base64encode", "base64decode", "base64_encode", "base64_decode"], zh: "Base64 与 Hex 编解码", en: "Base64 and Hexadecimal encoding/decoding" },
        { sig: "lz4compress(data) / lz4decompress(data, rawSize)", aliases: ["lz4_compress", "lz4_decompress"], zh: "LZ4 高速块压缩与解压", en: "Fast LZ4 block compression and decompression" },
        { sig: "zstdcompress(data, level?) / zstddecompress(data)", aliases: ["zstd_compress", "zstd_decompress"], zh: "RFC 8878 标准 Zstandard 压缩与解压", en: "RFC 8878 compliant Zstandard compression and decompression" }
      ]
    },
    {
      id: "cat-drawing",
      group: "draw",
      title: { zh: "12. Drawing 与 DrawingImmediate 绘图", en: "12. Drawing & DrawingImmediate" },
      items: [
        { sig: "Drawing.new(\"Line\"|\"Text\"|\"Image\"|\"Circle\"|\"Square\"|\"Quad\"|\"Triangle\")", aliases: ["Drawing.Fonts"], zh: "保留模式原生 D3D11/ImGui GPU 渲染对象（Transparency: 1.0 不透明 / 0.0 透明）", en: "Retained-mode native D3D11/ImGui GPU primitives (Transparency: 1.0 opaque, 0.0 transparent)" },
        { sig: "cleardrawcache() / isrenderobj(o) / getrenderproperty(o, p) / setrenderproperty(o, p, v)", aliases: [], zh: "渲染缓存清理与属性读写", en: "Clear draw cache and inspect/modify render object properties" },
        { sig: "DrawingImmediate.GetPaint(zIndex?) -> Signal", aliases: ["DrawingImmediate.Fonts"], unique: true, zh: "零分配每帧立即模式渲染回调", en: "Zero-allocation per-frame D3D11 Present paint signal" },
        { sig: "DrawingImmediate.{Line, Circle, FilledCircle, Rectangle, FilledRectangle, Triangle, FilledTriangle, Quad, FilledQuad, Text, OutlinedText}", aliases: [], unique: true, zh: "11 种高频 GPU 立即模式绘图原语", en: "11 high-frequency GPU immediate-mode drawing primitives" }
      ]
    },
    {
      id: "cat-misc",
      group: "fs",
      title: { zh: "13. 输入、控制台、对话框、正则、FFlags 与杂项", en: "13. Input, Console, Dialogs, Regex, FFlags & Misc" },
      items: [
        { sig: "mouse1click/press/release / mouse2click/press/release / mousemoveabs / mousemoverel / mousescroll", aliases: [], zh: "鼠标点击、移动与滚轮模拟", en: "Mouse button click/press/release, absolute/relative move, and scroll" },
        { sig: "keypress / keyrelease / keyclick(vk | keyName | Enum.KeyCode)", aliases: ["keydown", "keyup", "keytap"], zh: "键盘模拟（同时兼容虚拟键码、键名字符串与 Enum.KeyCode）", en: "Keyboard simulation supporting VK codes, key name strings, and Enum.KeyCode" },
        { sig: "rconsolecreate / destroy / show / hide / clear / print / info / warn / err / debug / input / settitle / printconsole", aliases: ["consolecreate", "consoledestroy", "rconsoleclose", "consoleprint", "rconsoleerror", "rconsolename"], zh: "独立彩色调试控制台与异步输入", en: "Dedicated colored debug console window with async input" },
        { sig: "MessageBox.new({Title, Text, Buttons, Icon, Duration, Yield, Callback})", aliases: ["MessageBox.Icons", "messagebox"], unique: true, zh: "基于 Win32 TaskDialogIndirect 的原生富交互对话框（:Show/:Close/:OnChoice）", en: "Rich native Win32 TaskDialogIndirect dialog (:Show, :Close, :OnChoice)" },
        { sig: "Regex.new(pattern) / Regex.Escape(str) -> :Match / :Matches / :Replace", aliases: [], unique: true, zh: "标准 ECMAScript 正则引擎", en: "Standard ECMAScript regular expression engine" },
        { sig: "getfflag(name) / setfflag(name, val) / getfflagtype(name)", aliases: ["getfastflag", "get_fflag", "setfastflag", "set_fflag", "getfastflagtype"], zh: "动态读写 Roblox 进程内存 FastFlag", en: "Read and modify live Roblox FastFlags in process memory" },
        { sig: "getrendersteppedlist() / isrbxactive() / setclipboard / getclipboard / gethwid / getfpscap / setfpscap", aliases: ["isgameactive", "iswindowactive", "toclipboard", "setrbxclipboard", "getdeviceid", "getclientid"], zh: "RenderStep 列表、窗口焦点、剪贴板、硬件指纹与帧率上限控制", en: "RenderStep callback list, window focus, clipboard, HWID, and FPS cap control" }
      ]
    },
    {
      id: "cat-compat",
      group: "compat",
      title: { zh: "14. 经典兼容层 (syn.* / bit.*) 与原生 UI 保护", en: "14. Classic Compatibility (syn.* / bit.*) & Native UI Protection" },
      items: [
        { sig: "protect_gui(gui) / unprotect_gui(gui) / is_protected_gui(gui)", aliases: ["syn.protect_gui", "syn.unprotect_gui", "syn.is_protected_gui"], unique: true, zh: "C++ 底层 GUI 隐身保护，抗游戏脚本常规遍历", en: "Native C++ GUI stealth protection hidden from game traversal checks" },
        { sig: "protectinstance(i) / unprotectinstance(i) / issecuredinstance(i) / createsecurefolder(name?, parent?)", aliases: ["setsecureinstance", "setnormalinstance"], unique: true, zh: "任意实例与隐身 Folder 容器的原生 C++ 保护", en: "Native C++ protection for arbitrary instances and hidden secure Folder containers" },
        { sig: "syn.{request, crypt, protect_gui, queue_on_teleport, secure_call, trampoline_call, websocket, signal, oth, ...}", aliases: [], zh: "常驻 Synapse 兼容层，无需显式开关", en: "Always-on Synapse compatibility namespace" },
        { sig: "bit.{badd, bsub, bmul, bdiv, band, bor, bxor, bnot, lshift, rshift, arshift, rol, ror, bswap, tohex, tobit, bpopcount}", aliases: [], zh: "完整 17 函数 BitOp 位运算库（同时导出至全局）", en: "Complete 17-function BitOp library (also exported globally)" }
      ]
    }
  ]
};
