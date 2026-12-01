# Hasl 专属特性指南：调试器、沙箱与独家库

本文档深入介绍 Hasl 执行器区别于其他常规执行器的核心独有能力，并提供可直接复制运行的 Luau 实战示例：

- **第一部分**：[运行时脚本沙箱、权限隔离与一键回滚 (`hasl_sandbox`)](#第一部分运行时脚本沙箱权限隔离与一键回滚-hasl_sandbox)
- **第二部分**：[双模断点调试器 (`hasl_debug`) 与数据断点监视器 (`hasl_watch`)](#第二部分双模断点调试器-hasl_debug-与数据断点监视器-hasl_watch)
- **第三部分**：[其余 7 个 Hasl 专属 `hasl_*` 工具库详解](#第三部分其余-7-个-hasl-专属-hasl_-工具库详解)
  - `hasl_profiler`（调用链性能分析与泄漏监控）
  - `hasl_snapshot`（实例/表状态快照、Diff 与精准还原）
  - `hasl_hooks`（全局 Hook 生命周期账本与 LIFO 恢复）
  - `hasl_http`（GitHub 多源 CDN 故障转移与镜像控制）
  - `hasl_gc`（GC 堆闭包与表条件检索器）
  - `hasl_probe`（3D 空间鼠标射线探针）
  - `hasl_dumper`（全游戏脚本异步批量反编译导出）
- **第四部分**：[Hasl 特色高阶环境库实战](#第四部分hasl-特色高阶环境库实战)
  - `getoriginalenv` / `trampolinecall` / `oth` / `hooksignal` & `hookproto` / `raknet` / `DrawingImmediate` / `DirectoryWatcher` / `MessageBox` / `FileDialog` / `Regex` / 原生 UI 保护

> 全量标准 API 与兼容层索引请参阅 [API_REFERENCE.md](API_REFERENCE.md)。

---

## 第一部分：运行时脚本沙箱、权限隔离与一键回滚 (`hasl_sandbox`)

Hasl 在执行层内置了 **Script Registry + Permission Gate + Resource Rollback** 机制，每一个经由执行器运行的脚本都会分配唯一的 `scriptId`（`uint32`），并在执行器内全程记录其产生的副作用资源。

### 1.1 两种运行模式

| 模式 | 开启方式 | 特性与适用场景 |
|---|---|---|
| **轻量追踪模式（默认常开）** | `hasl_sandbox.set_strict_mode(false)` | **零闭包身份污染**（完全通过 UNC / sUNC 严苛检测）。自动记录每个脚本创建的线程、信号连接、Hook、创建实例与已修改属性，随时可暂停或一键回滚。 |
| **严格沙箱模式（隔离执行）** | `hasl_sandbox.set_strict_mode(true)` | 在轻量追踪基础上，对 `task.*`、`coroutine.*`、`Instance.new`、`_G`、`getgenv()` 注入 Shadow Proxy（私有全局表不污染真实全局），并在底层强制执行 **8 位权限门禁**，适合审查来源不明的第三方脚本。 |

### 1.2 8 位权限掩码 (`SandboxPerm`)

| 位掩码（十进制） | 名称 | 控制的敏感操作 |
|---:|---|---|
| `1` (`0x01`) | `ReadScene` | 读取场景实例与属性 |
| `2` (`0x02`) | `WriteScene` | 修改场景实例属性、写入隐藏属性 |
| `4` (`0x04`) | `CreateInstances` | 通过 `Instance.new` 创建新实例 |
| `8` (`0x08`) | `CallRemotes` | 调用 `RemoteEvent:FireServer` / `RemoteFunction:InvokeServer` 等远程通信 |
| `16` (`0x10`) | `NetworkHttp` | 发起 `request` / `HttpGet` / `WebSocket` 等网络请求 |
| `32` (`0x20`) | `Filesystem` | 读写/删除工作区本地文件 |
| `64` (`0x40`) | `Hooks` | 注册 `hookfunction` / `hookmetamethod` / `hooksignal` / `hookproto` |
| `128` (`0x80`) | `WriteGlobals` | 向真实 `_G` / `getgenv()` 写入全局变量 |

- **安全默认预设** `PermSafeDefault = 5`（`ReadScene (1) | CreateInstances (4)`）：只允许读取场景与创建局部实例，禁止改场景、发 Remote、联网、动文件和挂 Hook。
- **完全放行预设** `PermAll = 255`：开放全部 8 项权限。

### 1.3 `hasl_sandbox` 全部 16 个方法

| 方法 / 签名 | 返回值 / 说明 |
|---|---|
| `hasl_sandbox.list() -> {ScriptInfo}` | 列出所有已登记脚本：`{ id, name, state, state_code, perms, is_strict, threads, connections, hooks, instances, props, blocked_count }`（`state` 为 `"Running"` / `"Paused"` / `"Terminated"`） |
| `hasl_sandbox.current_id() -> number` | 获取当前正在运行脚本的 `scriptId` |
| `hasl_sandbox.pause(sid: number) -> boolean` | 暂停指定脚本的所有追踪线程与信号回调 |
| `hasl_sandbox.resume(sid: number) -> boolean` | 恢复被暂停的脚本 |
| `hasl_sandbox.stop_and_rollback(sid: number) -> table` | **核心杀手锏**：终止脚本并按 LIFO 顺序原子回滚全部副作用，返回清理统计 `{ found, threads, connections, hooks, props, globals, instances }` |
| `hasl_sandbox.force_kill(sid: number) -> boolean` | 强制杀死卡死或死循环脚本的线程（不执行温和等待） |
| `hasl_sandbox.clear_finished() -> number` | 清理列表中已终止的历史记录，返回清理条数 |
| `hasl_sandbox.set_strict_mode(enabled: boolean)` | 开启或关闭全局严格沙箱模式 |
| `hasl_sandbox.is_strict_mode() -> boolean` | 查询当前是否处于严格沙箱模式 |
| `hasl_sandbox.get_permissions(sid: number) -> number` | 获取指定脚本当前的权限位掩码 |
| `hasl_sandbox.set_permissions(sid: number, mask: number) -> boolean` | 动态修改运行中脚本的权限位掩码 |
| `hasl_sandbox.get_default_perms() -> number` | 获取新脚本的默认权限掩码 |
| `hasl_sandbox.set_default_perms(mask: number)` | 设置新脚本的默认权限掩码 |
| `hasl_sandbox.blocked_events(sid?: number) -> {BlockedEvent}` | 查询被沙箱拦截的越权行为审计日志：`{ id, perm, perm_name, detail }` |
| `hasl_sandbox.unlock_live(sid: number) -> boolean` | **原地实景解锁**：将受限脚本的权限即时提升至 `PermAll (255)`，无需重启脚本 |
| `hasl_sandbox.promote_to_live(sid: number) -> boolean` | **晋升至真实环境重跑**：回滚沙箱试用实例，并在无限制真实环境中重新运行该脚本 |

### 1.4 实战示例：隔离审查不明脚本并一键回滚

```lua
-- 1. 启用严格沙箱，并仅授予只读场景 + 创建局部 UI 的最小权限 (1 + 4 = 5)
hasl_sandbox.set_strict_mode(true)
hasl_sandbox.set_default_perms(5)

-- 2. 查看当前活跃脚本与越权尝试记录
for _, s in ipairs(hasl_sandbox.list()) do
    print(string.format(
        "[#%d] %s | 状态=%s | 权限=0x%02X | 线程=%d 连接=%d Hook=%d 实例=%d 拦截=%d",
        s.id, s.name, s.state, s.perms, s.threads, s.connections, s.hooks, s.instances, s.blocked_count
    ))
end

-- 3. 审计指定脚本 (如 sid = 3) 试图越权调用了哪些接口（HTTP / Remote / Hook / 文件）
local targetSid = 3
for _, ev in ipairs(hasl_sandbox.blocked_events(targetSid)) do
    warn(string.format("[拦截 #%d] 缺少权限 %s (%d): %s", ev.id, ev.perm_name, ev.perm, ev.detail))
end

-- 4. 方案 A：如果确认脚本安全，原地解锁全部权限继续运行
-- hasl_sandbox.unlock_live(targetSid)

-- 5. 方案 B：如果脚本可疑或测试完毕，一键停止并原子回滚所有副作用（线程/连接/Hook/实例/属性/全局）
local stats = hasl_sandbox.stop_and_rollback(targetSid)
if stats.found then
    print(string.format(
        "已回滚 #%d: 终止线程=%d, 断开连接=%d, 恢复Hook=%d, 还原属性=%d, 清理全局=%d, 销毁实例=%d",
        targetSid, stats.threads, stats.connections, stats.hooks, stats.props, stats.globals, stats.instances
    ))
end

-- 恢复默认轻量追踪模式
hasl_sandbox.set_strict_mode(false)
```

---

## 第二部分：双模断点调试器 (`hasl_debug`) 与数据断点监视器 (`hasl_watch`)

Hasl 的调试器支持**两套互补模式**，既可通过内嵌 ImGui 调试面板可视化操作，也可通过 `hasl_debug.*` / `hasl_watch.*` Luau API 全自动脚本化驱动：

1. **执行器脚本源码级单步调试**：逐行编译行号陷阱（Line Trap），支持真正的 `Step Over` / `Step Into` / `Step Out`、条件断点、日志点（Logpoint）、异常中断、栈帧切换、热改局部变量/Upvalue、暂停态实时 REPL。
2. **游戏内真实脚本活体断点调试**：直接扫描并 Hook 游戏中正在运行的 `LocalScript` / `ModuleScript` 闭包，无需重跑游戏脚本即可在任意函数或行命中暂停，并直接检视/求值真实调用参数 (`arg1..argN`, `args`, 命名形参) 与活跃 Upvalue (`_U`)！

> **ImGui 调试面板快捷键**：`F5` 继续（Continue）｜`F10` 单步跳过（Step Over）｜`F11` 单步步入（Step Into）｜`Shift+F11` 跳出函数（Step Out）｜编辑器行号槽点击直接切换断点。

### 2.1 执行器脚本源码调试 API（17 个）

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_debug.set_bp(chunkOrInst, line, condOrLogMsg?, isLogpoint?, funcHint?) -> bpId` | 设置断点：<br>• 普通行断点：`set_bp("@my.lua", 12)`<br>• 条件断点：`set_bp("@my.lua", 12, "hp < 50")`<br>• 日志点（不暂停、自动插值输出）：`set_bp("@my.lua", 12, "伤害={dmg}, 目标={target.Name}", true)` |
| `hasl_debug.clear_bps(chunk?)` | 清除指定 chunk（或全部）断点 |
| `hasl_debug.list_bps(chunk?) -> {BpInfo}` | 列出当前所有断点（含 `id`, `chunk`, `line`, `condition`, `is_logpoint`, `hits`, `enabled`） |
| `hasl_debug.mute_bps(muted?: boolean) -> boolean` | 全局静音/取消静音全部断点（无参查询当前状态） |
| `hasl_debug.break_on_error(enabled?: boolean) -> boolean` | 开启/关闭**未捕获异常自动中断**（脚本抛出 error 前自动冻结现场供检查变量） |
| `hasl_debug.run(source: string, chunkName?: string) -> (boolean, string?)` | 以调试模式编译并运行源码（注入行级陷阱），自动命中已注册断点 |
| `hasl_debug.state() -> table` | 查询当前调试器完整状态：`{ paused, is_exception, is_game, script_id, chunk, line, reason, message, frame, frames, locals, upvalues }` |
| `hasl_debug.continue()` | 继续执行直到下一个断点或脚本结束 |
| `hasl_debug.step_over()` | 单步跳过（不进入子函数内部） |
| `hasl_debug.step_into()` | 单步步入（进入当前行调用的子函数） |
| `hasl_debug.step_out()` | 执行至当前函数返回并停在调用方下一行 |
| `hasl_debug.pause()` | 请求在下一条可执行行立即暂停 |
| `hasl_debug.stop()` | 终止当前正在调试的脚本 |
| `hasl_debug.select_frame(level: number) -> boolean` | 切换当前检查的调用栈帧层级（影响 `locals` / `upvalues` / `repl`） |
| `hasl_debug.set_local(slot: number, valueExpr: string, frame?: number) -> (boolean, string?)` | **热修改**当前暂停栈帧的第 `slot` 个局部变量（`valueExpr` 为任意 Luau 表达式） |
| `hasl_debug.set_upvalue(slot: number, valueExpr: string, frame?: number) -> (boolean, string?)` | **热修改**当前暂停栈帧的第 `slot` 个 Upvalue |
| `hasl_debug.repl(expr: string, frame?: number) -> (boolean, string)` | 在暂停的上下文中执行任意 Luau 表达式（可直接读写当前帧的局部变量、Upvalue 与环境） |

### 2.2 游戏内真实脚本活体调试 API（4 个）

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_debug.game_scripts() -> {GameScriptInfo}` | 扫描 GC 中全部存活的游戏 `LocalScript` / `ModuleScript` 原型与闭包，返回 `{ source, closures, funcs = { { name, line, max_line, closures }, ... } }` |
| `hasl_debug.attach_game_script(scriptInstOrPath, line, condOrLogMsg?, isLogpoint?, funcHint?) -> (bpId, attachedCount, summary)` | 对游戏内真实脚本挂钩断点/条件断点/日志点；`scriptInstOrPath` 可直接传入脚本 `Instance` 对象或其源码路径字符串；命中后在暂停态 REPL 中可直接访问：<br>• `arg1`, `arg2`, ... 与 `args`（真实传入参数数组）<br>• 原函数的命名形参<br>• `_U`（活跃 Upvalue 数组）与脚本真实环境 |
| `hasl_debug.sync_game_bps() -> hookedCount` | 将最新增删的断点同步挂钩到游戏中新加载或延迟实例化的闭包 |
| `hasl_debug.detach_game_bps()` | 完整卸载所有附加到游戏脚本上的调试 Hook，零残留恢复原闭包 |

### 2.3 实战示例 A：调试自写脚本（条件断点 + 热改局部变量 + REPL）

```lua
-- 1. 设置日志点（不暂停）与条件断点
hasl_debug.clear_bps("@calc_demo")
hasl_debug.set_bp("@calc_demo", 4, "迭代 i={i}, sum={sum}", true) -- Logpoint
hasl_debug.set_bp("@calc_demo", 5, "i == 3")                       -- 条件断点

-- 2. 在后台协程监听暂停状态并自动化检查/修改局部变量
task.spawn(function()
    while true do
        local st = hasl_debug.state()
        if st.paused then
            print("命中暂停:", st.chunk, "第", st.line, "行, 原因:", st.reason)
            for _, loc in ipairs(st.locals) do
                print(string.format("  local [%d] %s = %s", loc.slot, loc.name, tostring(loc.value)))
            end

            -- 在暂停上下文中直接求值表达式
            local ok, res = hasl_debug.repl("sum * 10 + i")
            print("REPL 求值 sum * 10 + i =>", ok, res)

            -- 热修改局部槽位（例如把 sum 改为 999）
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

-- 3. 以调试模式运行目标源码
local src = [[
local sum = 0
for i = 1, 5 do
    sum += i
    local doubled = sum * 2
    print("step", i, "sum=", sum, "doubled=", doubled)
end
]]
hasl_debug.run(src, "@calc_demo")
```

### 2.4 实战示例 B：挂钩游戏内真实 ModuleScript / LocalScript

```lua
-- 1. 列出游戏中存活的脚本及其函数行号范围
local scripts = hasl_debug.game_scripts()
print("发现游戏脚本总数:", #scripts)
for i = 1, math.min(5, #scripts) do
    local s = scripts[i]
    print(string.format("[%d] %s (闭包=%d, 函数=%d)", i, s.source, s.closures, #s.funcs))
end

-- 2. 对目标游戏脚本挂载非侵入式日志点（例如追踪 ReplicatedStorage.CombatModule 第 42 行）
local targetScript = game:GetService("ReplicatedStorage"):FindFirstChild("CombatModule")
if targetScript then
    local bpId, hooked, summary = hasl_debug.attach_game_script(
        targetScript,
        42,
        "Combat 被调用! arg1={arg1}, arg2={arg2}",
        true -- isLogpoint = true，实时打印参数且不卡住游戏线程
    )
    print("挂载结果:", bpId, "Hook 闭包数:", hooked, summary)
end

-- 调试结束后随时一键卸载全部游戏脚本调试钩子：
-- hasl_debug.detach_game_bps()
```

### 2.5 实时监视树与 `__newindex` 数据断点 (`hasl_watch`)

当你需要知道**“到底是谁在什么时候篡改了某个表字段或对象属性”**时，使用 `hasl_watch` 的数据写入断点即可直接捕获修改前后值与完整调用栈。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_watch.add(expr: string) -> watchId` | 添加一个实时求值监视表达式（如 `"game.Players.LocalPlayer.Character.Humanoid.WalkSpeed"`） |
| `hasl_watch.list() -> {WatchEntry}` | 获取所有监视项及其最新展开值与类型 |
| `hasl_watch.edit(watchId: number, valExpr: string) -> (boolean, string?)` | 在运行时直接改写指定监视项对应的目标值 |
| `hasl_watch.clear()` | 清空所有监视表达式 |
| `hasl_watch.set_bp(targetExpr: string, keyFilter?: string, pauseScript?: boolean) -> (bpId \| nil, string?)` | 在目标表或对象上安装 `__newindex` 数据写入断点；`keyFilter` 默认 `"*"`（匹配所有键）或指定具体键名如 `"Health"`；`pauseScript = true` 时在命中瞬间暂停写入脚本 |
| `hasl_watch.clear_bps()` | 移除所有数据写入断点 |
| `hasl_watch.hits() -> {HitRecord}` | 读取数据断点命中记录数组：`{ bp_id, target, key, old, new, script_id, stack }` |

```lua
-- 实战：监控自定义状态表 _G.PlayerState 的 "Coins" 字段被谁修改
_G.PlayerState = { Coins = 100, Level = 1 }
local bpId, err = hasl_watch.set_bp("_G.PlayerState", "Coins", false)
assert(bpId, err)

_G.PlayerState.Coins = 250
_G.PlayerState.Coins = 999

for _, h in ipairs(hasl_watch.hits()) do
    print(string.format("[DataBP #%d] %s.%s: %s -> %s\n调用栈:\n%s",
        h.bp_id, h.target, tostring(h.key), tostring(h.old), tostring(h.new), h.stack))
end
hasl_watch.clear_bps()
```

---

## 第三部分：其余 7 个 Hasl 专属 `hasl_*` 工具库详解

### 3.1 `hasl_profiler` — 调用链性能分析与资源泄漏监控（7 个方法）

追踪 `Remote` 调用、`Signal` 派发与 `RenderStep` 的微秒级耗时，并自动检测脚本是否超出 4ms 帧预算或发生连接/线程泄漏。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_profiler.start(durationMs?: number)` | 启动采样录制（默认 `5000` ms，到期自动停止） |
| `hasl_profiler.stop()` | 提前停止采样 |
| `hasl_profiler.clear()` | 清空采样缓冲与热点聚合数据 |
| `hasl_profiler.status() -> table` | 返回 `{ active, elapsed_ms, duration_ms, event_count }` |
| `hasl_profiler.events(limit?: number) -> {Event}` | 返回原始调用事件明细：`{ seq, kind, script_id, target, method, duration_us, caller, line }` |
| `hasl_profiler.hotspots() -> {Hotspot}` | 按总耗时降序返回聚合热点：`{ kind, script_id, target, calls, total_us, max_us }` |
| `hasl_profiler.script_perf(scriptId?: number) -> {PerfInfo}` | 返回各脚本实时性能与泄漏告警：`{ script_id, name, last_frame_ms, avg_frame_ms, peak_frame_ms, over_4ms, live_threads, live_conns, conn_leak, thread_leak }` |

```lua
hasl_profiler.clear()
hasl_profiler.start(3000)
task.wait(3.1)

print("=== Top 5 耗时热点 ===")
for i, h in ipairs(hasl_profiler.hotspots()) do
    if i > 5 then break end
    print(string.format("#%d [%s] %s | 调用=%d次 | 总计=%.2fms | 峰值=%.2fms",
        i, h.kind, h.target, h.calls, h.total_us / 1000, h.max_us / 1000))
end

for _, p in ipairs(hasl_profiler.script_perf()) do
    if p.over_4ms or p.conn_leak or p.thread_leak then
        warn(string.format("告警 [%s]: avg=%.2fms, 活跃连接=%d(泄漏=%s), 活跃线程=%d(泄漏=%s)",
            p.name, p.avg_frame_ms, p.live_conns, tostring(p.conn_leak), p.live_threads, tostring(p.thread_leak)))
    end
end
```

---

### 3.2 `hasl_snapshot` — 实时状态快照、Diff 与单项还原（5 个方法）

针对任意 Roblox `Instance`（如 `Humanoid`、`Lighting`）或 Luau 配置表进行毫秒级全字段快照，支持前后 Diff 对比及一键回退任意单项修改。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_snapshot.capture(target: string \| Instance \| table, label?: string) -> (snapId, entryCount)` | 拍摄当前状态快照（支持传入对象或表达式字符串） |
| `hasl_snapshot.diff(beforeId: number, afterId: number) -> table` | 对比两次快照；返回 `{ before_id, after_id, target, diff_count, [1..n] = { kind, key, before, after, before_type, after_type, can_revert } }` |
| `hasl_snapshot.revert(snapId: number, key: string) -> boolean` | 将目标对象的指定属性/键精准还原为 `snapId` 拍摄时的值 |
| `hasl_snapshot.list() -> {SnapMeta}` | 列出已保存的全部快照元信息 |
| `hasl_snapshot.clear()` | 清空所有快照释放内存 |

```lua
local Lighting = game:GetService("Lighting")
local s1 = hasl_snapshot.capture(Lighting, "修改前")

Lighting.ClockTime = 0
Lighting.Brightness = 5

local s2 = hasl_snapshot.capture(Lighting, "修改后")
local d = hasl_snapshot.diff(s1, s2)
print("发现变更项:", d.diff_count)
for _, item in ipairs(d) do
    print(string.format("  [%s] %s: %s -> %s (可还原=%s)",
        item.kind, item.key, tostring(item.before), tostring(item.after), tostring(item.can_revert)))
    if item.can_revert then
        hasl_snapshot.revert(s1, item.key) -- 一键还原回修改前的值
    end
end
```

---

### 3.3 `hasl_hooks` — 全局 Hook 生命周期账本与 LIFO 恢复（7 个方法）

Hasl 将所有 `hookfunction` / `hookmetamethod` / `hooksignal` / `hookproto` / `oth.hook` 统一纳入中心账本，彻底告别“忘保存原函数导致无法卸载”或“多层嵌套恢复顺序错乱”的问题。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_hooks.list(scriptId?: number) -> {HookRecord}` | 列出当前活跃 Hook（可按脚本 ID 过滤） |
| `hasl_hooks.restore(hookId: number) -> boolean` | 按 Hook ID 精准卸载单条 Hook |
| `hasl_hooks.restore_script(scriptId: number) -> number` | 按 LIFO 逆序安全恢复某脚本安装的**全部** Hook，返回恢复条数 |
| `hasl_hooks.restore_all() -> number` | 一键清空并恢复全执行器的所有活跃 Hook |
| `hasl_hooks.count(scriptId?: number) -> number` | 统计活跃 Hook 数量 |
| `hasl_hooks.session_epoch() -> number` | 返回当前会话纪元号（跨重入/重置递增） |
| `hasl_hooks.blocked_calls() -> number` | 返回因沙箱权限不足而被拦截的 Hook 安装次数 |

```lua
print("当前全局活跃 Hook 数:", hasl_hooks.count())
for _, h in ipairs(hasl_hooks.list()) do
    print(string.format("Hook #%d | 类型=%s | 所属脚本=#%d | 目标=%s",
        h.id, tostring(h.kind), h.script_id, tostring(h.target_name)))
end
-- 一键清理当前脚本的所有 Hook：
-- hasl_hooks.restore_script(hasl_sandbox.current_id())
```

---

### 3.4 `hasl_http` — GitHub 多源 CDN 故障转移控制（5 个方法）

针对国内或复杂网络环境下 `raw.githubusercontent.com` / `github.com` 脚本加载失败的问题，Hasl 在 C++ HTTP 客户端内置了多源 CDN 自动回退与节点健康度评分，并通过 `hasl_http` 暴露实时策略控制。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_http.get_cdn_mode() -> string` | 获取当前 CDN 策略模式 |
| `hasl_http.set_cdn_mode(mode: string)` | 切换策略，可选值：<br>• `"auto"`（默认：直连优先，失败自动切高速镜像并按健康度排序）<br>• `"mirror_first"`（镜像优先，适合直连超时环境）<br>• `"fallback_only"`（仅失败时兜底切换）<br>• `"direct"`（强制仅直连，不做任何 URL 改写） |
| `hasl_http.get_custom_mirror() -> string` | 获取自定义镜像前缀 URL |
| `hasl_http.set_custom_mirror(url: string)` | 设置自定义 GitHub 反代/镜像前缀（传 `""` 清除） |
| `hasl_http.reset_cdn_health()` | 重置所有内置 CDN 节点的冷却与失败计数 |

```lua
-- 在直连 GitHub 较慢的网络下切换为镜像优先：
hasl_http.set_cdn_mode("mirror_first")
print("当前 CDN 模式:", hasl_http.get_cdn_mode())
-- 也可指定私有反代节点：
-- hasl_http.set_custom_mirror("https://your-mirror.example.com/")
```

---

### 3.5 `hasl_gc` — 高速内存 GC 检索器（1 个方法）

直接在 C++ 层单次遍历 Luau GC 堆并按多条件精确过滤，比纯 Luau 遍历 `getgc(true)` 快一个数量级且不产生海量临时表压力。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_gc.scan(options: table) -> (items: {table}, status: string)` | 条件扫描 GC 堆：<br>• `mode`: `"closures"`（默认）或 `"tables"`<br>• 闭包过滤字段：`name`（函数名子串）、`constant`（常量匹配）、`upvalue`（Upvalue 匹配）<br>• 表过滤字段：`key`（键名匹配）、`value`（值匹配）<br>• `limit`: 最大返回条数 |

```lua
-- 查找常量池包含 "FireServer" 且函数名含 "Damage" 的游戏闭包
local items, status = hasl_gc.scan({
    mode = "closures",
    name = "Damage",
    constant = "FireServer",
    limit = 20,
})
print("GC 扫描状态:", status, "命中数:", #items)
for _, info in ipairs(items) do
    print(info.name, info.source, "line:", info.line, "upvals:", info.nups)
end
```

---

### 3.6 `hasl_probe` — 3D 空间鼠标射线探针（3 个方法）

开启后实时从当前鼠标屏幕位置向 3D 场景发射射线，结合 Overlay HUD 显示命中的实例完整路径、类名、世界坐标、CFrame 与距离；按下冻结可锁定当前目标便于复制坐标与路径。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_probe.enable(enabled?: boolean) -> boolean` | 开启/关闭 3D 射线探针（无参查询） |
| `hasl_probe.freeze(frozen?: boolean) -> boolean` | 冻结/解冻当前探针采样结果 |
| `hasl_probe.status() -> table` | 返回 `{ enabled, valid, frozen, path, class_name, distance, cframe, vec3 }` |

```lua
hasl_probe.enable(true)
task.wait(1)
local st = hasl_probe.status()
if st.valid then
    print(string.format("命中: %s (%s) | 距离=%.1f | 坐标=%s",
        st.path, st.class_name, st.distance, tostring(st.vec3)))
end
hasl_probe.enable(false)
```

---

### 3.7 `hasl_dumper` — 全游戏脚本异步批量反编译导出（3 个方法）

在后台线程池异步抓取并反编译整个游戏中的所有 `LocalScript` / `ModuleScript`，按 Roblox 层级目录结构导出到工作区目录，全程不卡死客户端渲染帧。

| 方法 / 签名 | 说明 |
|---|---|
| `hasl_dumper.start(placeId?: number) -> (boolean, string?)` | 启动全游戏脚本导出（默认使用当前 `game.PlaceId` 命名输出目录） |
| `hasl_dumper.cancel()` | 立即取消正在进行的导出任务 |
| `hasl_dumper.status() -> table` | 查询导出实时进度：`{ running, total, done, failed, ok, output_dir, message }` |

```lua
local ok, err = hasl_dumper.start()
assert(ok, err)

while true do
    local st = hasl_dumper.status()
    print(string.format("导出进度: %d/%d (成功=%d, 失败=%d) -> %s",
        st.done, st.total, st.ok, st.failed, st.output_dir))
    if not st.running then
        print("完成:", st.message)
        break
    end
    task.wait(0.5)
end
```

---

## 第四部分：Hasl 特色高阶环境库实战

除了 10 个 `hasl_*` 命名空间，Hasl 还在全局环境中提供了多套高阶原生扩展库：

### 4.1 `getoriginalenv` — 抗污染冻结环境与反 Hook 实例代理

即使其他脚本对 `hookfunction`、`game.__namecall`、`task.wait` 做了多层恶意劫持，调用 `getoriginalenv()` 仍能取回执行器初始化时冻结的**绝对干净快照**；传入任意 `Instance` 则返回绕过所有元方法钩子的原生代理。

```lua
local clean = getoriginalenv()
local cleanPlayers = getoriginalenv(game:GetService("Players"))

-- 即使外部 Hook 了 game.__namecall 或 getgenv().request，这里仍走原生干净通道
local lp = cleanPlayers.LocalPlayer
print("原生本地玩家:", lp.Name, "干净环境可用:", type(clean.request))
```

### 4.2 `hooksignal` & `hookproto` — 信号前置拦截与原型级全局重定向

```lua
-- 1. hooksignal：在信号触发连接回调前拦截，返回 false 直接吞掉本次事件
local ev = Instance.new("BindableEvent")
ev.Event:Connect(function(msg)
    print("收到事件:", msg)
end)

hooksignal(ev.Event, function(info, msg)
    if msg == "BLOCK_ME" then
        return false -- 抑制触发，不执行任何后续连接
    end
end)

ev:Fire("HELLO")    -- 正常输出: 收到事件: HELLO
ev:Fire("BLOCK_ME") -- 被静音拦截
restoresignal(ev.Event)

-- 2. hookproto：按底层 Proto* 统一 Hook，对未来新创建的同原型闭包也立即生效
local function makeAdder(base)
    return function(x) return base + x end
end
local a1 = makeAdder(10)
hookproto(a1, function(x) return x * 100 end)

local a2 = makeAdder(20) -- 新生成的同原型闭包也会走 Hook！
print(a1(3), a2(3))      -- 300, 300
restoreproto(a1)
```

### 4.3 `raknet` — 底层网络包抓包、改包与屏蔽

```lua
if raknet.is_enabled() then
    -- 注册发包钩子，观察发往服务器的 PacketId 与字节长度
    local hookId = raknet.add_send_hook(function(pkt)
        local name = raknet.get_packet_name(pkt.PacketId)
        if pkt.PacketId == 0x1B then
            -- 可调用 pkt:SetData(newBytes) 改包，或 pkt:Block() 丢弃单帧
            print("捕获发包:", name, "大小:", pkt.Size)
        end
    end)

    task.delay(5, function()
        raknet.remove_send_hook(hookId)
    end)
end
```

### 4.4 `DrawingImmediate` — 零分配每帧 GPU 立即模式绘图

相比传统 `Drawing.new` 需要手动管理数百个对象的创建与销毁，`DrawingImmediate` 直接挂钩到 D3D11 Present 回调，每帧动态绘制任意数量图元，零对象残留。

```lua
local conn = DrawingImmediate.GetPaint(1):Connect(function()
    DrawingImmediate.FilledRectangle(
        Vector2.new(24, 24),
        Vector2.new(220, 48),
        Color3.fromRGB(20, 24, 34),
        0.85,
        8 -- 圆角半径
    )
    DrawingImmediate.OutlinedText(
        Vector2.new(36, 38),
        DrawingImmediate.Fonts.Plex,
        16,
        Color3.fromRGB(110, 231, 183),
        1.0,
        "Hasl Immediate HUD",
        false,
        Color3.new(0, 0, 0),
        1.0
    )
end)

-- 10 秒后自动停止绘制
task.delay(10, function()
    conn:Disconnect()
end)
```

### 4.5 `DirectoryWatcher` — 工作区脚本热重载监听

```lua
makefolder("hotreload_demo")
local watcher = DirectoryWatcher.new("hotreload_demo")

watcher.OnChanged:Connect(function(filePath)
    print("[热重载] 检测到文件变更:", filePath)
    if filePath:sub(-4) == ".lua" then
        local fn, err = loadfile(filePath)
        if fn then task.spawn(fn) else warn(err) end
    end
end)

-- 使用完毕释放后台监听线程：
-- watcher:Destroy()
```

### 4.6 `MessageBox`、`FileDialog` 与 `Regex`

```lua
-- 1. 原生 Win32 富交互对话框（异步 yield 等待用户点击）
local dlg = MessageBox.new({
    Title = "Hasl 配置向导",
    Text = "请选择要启动的运行模式：",
    Buttons = { "沙箱模式", "标准模式", "取消" },
    Icon = MessageBox.Icons.Information,
    Yield = true,
})
local choice = dlg:Show()
print("用户选择:", choice)

-- 2. 原生文件选择对话框（沙箱句柄读写）
local fileHandle = openfiledialog({ Title = "选择脚本文件" })
if fileHandle and fileHandle:IsFile() then
    print("选中文件:", fileHandle:GetName(), "长度:", #fileHandle:Read())
end

-- 3. 标准 ECMAScript 正则表达式
local re = Regex.new("([A-Za-z]+)=(\\d+)")
for _, m in ipairs(re:Matches("hp=100 mp=50 atk=25")) do
    print("匹配:", m[1], "键:", m[2], "值:", m[3])
end
```

### 4.7 原生 C++ 隐身 UI 保护

```lua
-- 方式 1：创建隐身容器并放置 UI
local secureRoot = createsecurefolder("HaslSecureUI", gethui())

-- 方式 2：保护现有 ScreenGui（同步兼容 protect_gui / syn.protect_gui / protectinstance）
local gui = Instance.new("ScreenGui")
gui.Name = "MyOverlay"
protect_gui(gui)
gui.Parent = gethui()
print("是否受原生保护:", is_protected_gui(gui), issecuredinstance(gui))
```
