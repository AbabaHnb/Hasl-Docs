# Hasl Executor — 完整 API 参考手册

本文档覆盖 Hasl 执行器暴露的**全部公开 Luau 全局函数、命名空间库、别名及重载行为**（基于 `src/core/environment/` 与 `src/core/devtools/`、`src/core/execution/` 源码核对）。

> **关联专题指南**：关于 Hasl 独有的 **双模断点调试器 (`hasl_debug`)**、**运行时沙箱与回滚系统 (`hasl_sandbox`)**、**10 个专属 `hasl_*` 工具库** 以及 **`raknet` / `getoriginalenv` / `DrawingImmediate` / `DirectoryWatcher` / `MessageBox` / `FileDialog`** 的深度教程与实战脚本，请参阅 [HASL_DEBUGGER_SANDBOX_AND_LIBS.md](HASL_DEBUGGER_SANDBOX_AND_LIBS.md)。

---

## 目录

1. [环境与脚本执行 (Environment & Execution)](#1-环境与脚本执行-environment--execution)
2. [闭包、Hook 与离线程钩子 (Closures, Hooks & OTH)](#2-闭包hook-与离线程钩子-closures-hooks--oth)
3. [元表与垃圾回收 (Metatable & GC)](#3-元表与垃圾回收-metatable--gc)
4. [Debug 自省与字节码检查器 (Debug & Inspector)](#4-debug-自省与字节码检查器-debug--inspector)
5. [脚本与反编译器 (Scripts & Decompiler)](#5-脚本与反编译器-scripts--decompiler)
6. [实例、缓存与反射 (Instances, Cache & Reflection)](#6-实例缓存与反射-instances-cache--reflection)
7. [场景交互 (Scene Interaction)](#7-场景交互-scene-interaction)
8. [信号与并行 Actor (Signals & Actors)](#8-信号与并行-actor-signals--actors)
9. [文件系统、异步 IO、目录监听与文件对话框](#9-文件系统异步-io目录监听与文件对话框)
10. [HTTP、WebSocket 与 RakNet 网络层](#10-httpwebsocket-与-raknet-网络层)
11. [加密、编码与压缩 (Crypt, Encoding & Compression)](#11-加密编码与压缩-crypt-encoding--compression)
12. [Drawing 与 DrawingImmediate 绘图库](#12-drawing-与-drawingimmediate-绘图库)
13. [输入模拟、控制台、对话框、正则、FFlags 与杂项](#13-输入模拟控制台对话框正则fflags-与杂项)
14. [经典兼容层 (`syn.*` / `bit.*`) 与原生 UI 保护](#14-经典兼容层-syn--bit-与原生-ui-保护)
15. [Hasl 专属 `hasl_*` 库速查表](#15-hasl-专属-hasl_-库速查表)

---

## 1. 环境与脚本执行 (Environment & Execution)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `getgenv() -> table` | `getglobalenv` | 返回执行器共享全局环境表（在严格沙箱模式下自动代理到隔离的 Shadow Globals） |
| `getrenv() -> table` | — | 返回 Roblox 原生全局环境表 |
| `getrenvglobal(name: string) -> any` | — | 直接从 Roblox 全局环境读取指定键 |
| `getrenvshared() -> table` | — | 返回 Roblox 全局 `shared` 表 |
| `getfenv(target?: function \| number) -> table` | — | 获取函数或调用栈层级的环境表（兼容标准 Luau） |
| `gettenv(thread?: thread) -> table` | `getthreadenv` | 获取指定线程（默认当前线程）的全局环境表 |
| `getoriginalenv(instance?: Instance) -> table \| userdata` | — | **Hasl 特色**：无参时返回不可被 `hookfunction`/覆写污染的干净环境冻结快照；传入 `Instance` 时返回绕过 `__index`/`__namecall` Hook 的干净代理对象 |
| `loadstring(source: string, chunkname?: string) -> (function \| nil, string?)` | — | 编译 Luau 源码为可执行闭包；失败时返回 `nil, err` |
| `dofile(path: string) -> ...any` | — | 读取并执行工作区内的 Luau 脚本文件（基于 `loadfile`） |
| `identifyexecutor() -> (string, string)` | `getexecutorname`, `getexecutorversion` | 返回执行器名称与版本号（如 `"Hasl"`, 版本串）；`getexecutorversion()` 返回版本串 |
| `getthreadidentity() -> number` | `getidentity`, `getthreadcontext` | 获取当前线程的 Roblox 权限等级（Identity，默认 `8`） |
| `setthreadidentity(level: number)` | `setidentity`, `setthreadcontext` | 设置当前线程的 Roblox 权限等级及对应 Capability 位 |
| `queue_on_teleport(code: string)` | `queueonteleport` | 将脚本源码加入跨服传送队列，切服重入后自动执行 |
| `clearteleportqueue()` | `clear_teleport_queue`, `clearqueueonteleport` | 清空当前待执行的跨服传送脚本队列 |
| `trampolinecall(fn: function, ...any) -> ...any` | `trampoline_call`, `syn.trampoline_call` | 通过干净蹦床帧执行目标函数，隐藏执行器调用栈上下文 |
| `secure_call(fn: function, targetScript: LocalScript \| ModuleScript, ...any) -> ...any` | `syn.secure_call` | 在指定脚本的模拟上下文环境中安全调用目标函数 |

---

## 2. 闭包、Hook 与离线程钩子 (Closures, Hooks & OTH)

### 2.1 闭包判定与构造

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `iscclosure(fn: function) -> boolean` | — | 判断函数是否为 C 闭包 |
| `islclosure(fn: function) -> boolean` | — | 判断函数是否为 Luau 闭包 |
| `isnewcclosure(fn: function) -> boolean` | — | 判断是否为 `newcclosure` 创建的包装 C 闭包 |
| `isexecutorclosure(fn: function) -> boolean` | `checkclosure`, `isourclosure` | 判断函数是否由执行器创建（含执行器 Luau 闭包、执行器 C 闭包与 `newcclosure`） |
| `checkcaller() -> boolean` | — | 判断当前调用是否源于执行器线程 |
| `isourcallstack() -> boolean` | — | 判断当前调用栈中是否包含执行器栈帧 |
| `isexecutorthread(thread?: thread) -> boolean` | `isourthread` | 判断指定线程（默认当前线程）是否为执行器线程 |
| `islineinfo(fn: function) -> boolean` | — | 检查 Luau 函数原型是否包含行号调试信息 |
| `newcclosure(fn: function, debugname?: string) -> function` | — | 将 Luau 函数包装为可 yield 的 C 闭包，可选指定调试名称 |
| `newlclosure(fn: function) -> function` | — | 将任意函数包装为 Luau 闭包 |
| `clonefunction(fn: function) -> function` | `cloneclosure` | 深度克隆 Luau/C 闭包，克隆体不受原函数后续 `hookfunction` 影响 |
| `compareclosures(a: function, b: function) -> boolean` | `comparefunctions` | 比较两个闭包是否指向相同的底层原型或 C 函数 |
| `protectclosure(fn: function) -> function` | — | 保护闭包防止被后续 `hookfunction` 篡改 |
| `setstackhidden(fn: function, hidden: boolean)` | — | 控制函数是否在调用栈追踪中隐藏 |
| `isstackhidden(fn: function) -> boolean` | — | 查询函数是否已标记为隐藏栈帧 |

### 2.2 Hook 与恢复

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `hookfunction(target: function, hook: function) -> function` | `hookfunc`, `replaceclosure` | 将 `target` 重定向至 `hook`，返回指向原逻辑的克隆函数；支持 L→L、L→C、C→L、C→C 全组合并自动登记到 `hasl_hooks` 生命周期账本 |
| `restorefunction(target: function)` | `restorefunc`, `restoreclosure` | 恢复被 `hookfunction` 修改的目标函数 |
| `isfunctionhooked(target: function) -> boolean` | `is_function_hooked`, `ishooked` | 检查函数当前是否处于被 Hook 状态 |
| `hookmetamethod(obj: any, metamethod: string, hook: function) -> function` | — | Hook 目标对象元表中的指定元方法（如 `__namecall`/`__index`/`__newindex`），返回原元方法 |
| `hookproto(target: function, hook: function) -> function` | — | **Proto 级 Hook**：直接重定向底层 `Proto*` 入口，对所有由该原型派生的现有与未来闭包生效（支持传入 `debug.getproto` 惰性替身） |
| `isprotohooked(target: function) -> boolean` | — | 检查目标函数所属 `Proto*` 是否已被 `hookproto` |
| `restoreproto(target: function) -> boolean` | — | 恢复目标 `Proto*` 的原始字节码入口与常量池 |
| `hooksignal(signal: RBXScriptSignal, callback: function)` | — | 为指定信号注册前置拦截器 `callback(info, ...args)`，其中 `info = { Function = connFn }`；若回调显式返回 `false` 则拦截本次触发 |
| `issignalhooked(signal: RBXScriptSignal) -> boolean` | — | 查询指定信号是否已挂载 `hooksignal` |
| `restoresignal(signal: RBXScriptSignal)` | — | 移除指定信号的前置拦截器 |
| `filtergc(kind: "function" \| "table", options: table, returnOne?: boolean) -> table \| any` | — | 按条件高速过滤 GC 中的函数或表（`function` 支持 `Name`/`IgnoreExecutor`/`Hash`/`Constants`/`Upvalues`；`table` 支持 `Keys`/`Values`/`KeyValuePairs`/`Metatable`） |

### 2.3 Off-Thread Hook (`oth.*` / `syn.oth.*`)

| 方法 / 签名 | 说明 |
|---|---|
| `oth.hook(target: function, hook: function) -> function` | 离线程安全 Hook：在独立线程中执行回调，隐藏执行器栈帧并隔离异常 |
| `oth.unhook(target: function) -> boolean` | 卸载指定目标的 `oth.hook` |
| `oth.is_hook_thread(thread?: thread) -> boolean` | 判断线程是否为 `oth` 派生的 Hook 回调线程 |
| `oth.get_original_thread() -> thread \| nil` | 在 `oth` 回调内获取触发该 Hook 的原始调用线程 |
| `oth.get_root_callback(fn: function) -> function \| nil` | 获取经过多层 `oth.hook` 后的最底层原始回调 |

---

## 3. 元表与垃圾回收 (Metatable & GC)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `getrawmetatable(obj: any) -> table \| nil` | — | 绕过 `__metatable` 锁直接获取对象真实元表 |
| `setrawmetatable(obj: any, mt: table \| nil) -> any` | — | 绕过 `__metatable` 锁与只读标志设置对象元表，返回 `obj` |
| `isreadonly(t: table) -> boolean` | — | 检查表是否处于只读（frozen）状态 |
| `iswritable(t: table) -> boolean` | `iswriteable` | 检查表是否可写（`not isreadonly(t)`） |
| `setreadonly(t: table, readonly: boolean)` | — | 设置表的只读标志 |
| `makereadonly(t: table)` | — | 将表设为只读 |
| `makewritable(t: table)` | `makewriteable` | 将表设为可写 |
| `getnamecallmethod() -> string \| nil` | — | 在 `__namecall` 钩子内获取当前调用的方法名 |
| `setnamecallmethod(name: string)` | — | 在 `__namecall` 钩子内改写即将转发的方法名 |
| `getgc(includeTables?: boolean) -> {any}` | — | 枚举 Luau GC 堆中的所有存活闭包（`includeTables = true` 时额外包含存活表与 userdata） |
| `getreg() -> table` | `debug.getregistry` | 返回底层 Lua Registry 表 |

---

## 4. Debug 自省与字节码检查器 (Debug & Inspector)

### 4.1 `debug.*`（及对应全局函数）

> 大多数 `debug.*` 方法支持可选的首参数 `thread`（如 `debug.getinfo(co, 1)`），并兼容标准 Luau `debug.info` / `debug.traceback`。

| 方法 / 签名 | 全局别名 | 说明 |
|---|---|---|
| `debug.getinfo(target: function \| number) -> table` | `getinfo` | 返回 `{ source, short_src, what, linedefined, currentline, name, nups, is_vararg, numparams, func }` |
| `debug.setinfo(fn: function, info: table)` | — | 修改 Luau 闭包的原型调试元数据（如 `name`、`source`、`linedefined`） |
| `debug.getupvalues(fn: function \| number) -> {any}` | `getupvalues` | 返回闭包的全部 upvalue 表（1-based 索引） |
| `debug.getupvalue(fn: function \| number, idx: number) -> any` | `getupvalue` | 读取第 `idx` 个 upvalue |
| `debug.setupvalue(fn: function \| number, idx: number, value: any)` | `setupvalue` | 写入第 `idx` 个 upvalue |
| `debug.setupvalues(fn: function \| number, values: table)` | — | 批量覆写多个 upvalue |
| `debug.getupvaluecount(fn: function \| number) -> number` | — | 获取闭包的 upvalue 总数 |
| `debug.getconstants(fn: function \| number) -> {any}` | `getconstants` | 返回 Luau 原型的常量池表（1-based 索引） |
| `debug.getconstant(fn: function \| number, idx: number) -> any` | `getconstant` | 读取第 `idx` 个常量 |
| `debug.setconstant(fn: function \| number, idx: number, value: any)` | `setconstant` | 修改第 `idx` 个常量 |
| `debug.getconstantcount(fn: function \| number) -> number` | — | 获取常量池长度 |
| `debug.getprotos(fn: function \| number) -> {function}` | `getprotos` | 返回全部子原型列表（惰性替身，支持传给 `hookproto`） |
| `debug.getproto(fn: function \| number, idx: number, active?: boolean) -> function \| {function}` | `getproto` | 获取第 `idx` 个子原型；`active = true` 时在 GC 中搜索并返回所有已实例化的活跃闭包数组 |
| `debug.setproto(fn: function, idx: number, newProto: function)` | — | 替换父原型的第 `idx` 个子原型槽位 |
| `debug.getprotosinfo(fn: function \| number) -> {table}` | — | 返回子原型的详细元数据列表 |
| `debug.getstack(level: number, idx?: number) -> any \| {any}` | `getstack` | 读取指定栈帧的第 `idx` 个寄存器或全部寄存器表 |
| `debug.setstack(level: number, idx: number, value: any)` | `setstack` | 写入指定栈帧的第 `idx` 个寄存器 |
| `debug.getstacksize(level: number) -> number` | — | 获取指定栈帧的活跃栈槽数量 |
| `debug.getlocal(level: number, idx: number) -> (string \| nil, any)` | `getlocal` | 读取局部变量名与值 |
| `debug.setlocal(level: number, idx: number, value: any) -> string \| nil` | `setlocal` | 修改局部变量值 |
| `debug.getcallstack(thread?: thread) -> {table}` | — | 获取完整调用栈帧信息数组 |
| `debug.isvalidlevel(level: number) -> boolean` | — | 检测调用栈深度是否有效 |
| `debug.getfenv(obj: any) -> table` | — | 获取函数/对象环境表 |
| `debug.setfenv(obj: any, env: table) -> any` | — | 设置函数/对象环境表 |
| `debug.getmetatable(obj: any) -> table \| nil` | — | 获取对象原始元表（绕过 `__metatable`） |
| `debug.setmetatable(obj: any, mt: table \| nil) -> any` | — | 设置对象原始元表 |
| `debug.getsafeenv(thread?: thread) -> boolean` | — | 查询线程 `safeenv` 优化标记 |
| `debug.setsafeenv(threadOrBool: thread \| boolean, enabled?: boolean)` | — | 设置线程 `safeenv` 标记 |
| `debug.setname(fn: function, name: string)` | — | 修改函数原型的 `debugname` |
| `debug.isuntouched(fn: function) -> boolean` | — | 检查函数是否未被 Hook 或修改 |
| `debug.getregistry() -> table` | `getreg` | 返回底层 Lua Registry 表 |
| `debug.info(...)` / `debug.traceback(...)` / `error(...)` | — | 保留原生 Luau 语义并兼容隐藏栈帧 |

### 4.2 字节码与闭包检查器 (`Inspector` & `Hash`)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `getfunctionbytecode(fn: function) -> string` | `dumpbytecode` | 序列化 Luau 函数原型为原始 Luau 字节码二进制串 |
| `getfunctionhash(fn: function) -> string` | — | 计算 Luau 函数字节码与结构指纹的 SHA-384 十六进制哈希 |
| `closureaddress(fn: function) -> string` | — | 返回闭包对象在内存中的十六进制地址字符串 |
| `getclosureinfo(fn: function) -> table` | — | 返回底层闭包结构详情（地址、类型、原型地址、常量/指令/upvalue 数、源码、行号等） |
| `getobjectreferences(obj: any) -> {any}` | — | 扫描 GC 中所有直接引用指定对象的存活表与闭包 |
| `getfunctionreferences(fn: function) -> {any}` | — | 扫描 GC 中所有引用该函数的闭包/表 |

---

## 5. 脚本与反编译器 (Scripts & Decompiler)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `decompile(target: LocalScript \| ModuleScript \| function \| string) -> string` | — | 反编译脚本实例、Luau 函数或字节码串（自动识别 `RSB1` 压缩字节码与原生未压缩 Luau 字节码，避免非 RSB1 误解压） |
| `getscriptbytecode(script: LocalScript \| ModuleScript) -> string` | `dumpstring` | 提取脚本的原始编译字节码（解压后标准 Luau 字节码） |
| `getscriptclosure(script: LocalScript \| ModuleScript) -> function` | `getscriptfunction` | 将目标脚本的字节码加载为一个可执行 Luau 闭包（不自动运行） |
| `getsenv(script: LocalScript \| ModuleScript) -> table` | — | 获取正在运行的脚本环境表 |
| `getmenv(module: ModuleScript) -> table` | — | 获取已加载 `ModuleScript` 的模块环境表 |
| `getscripthash(script: LocalScript \| ModuleScript) -> string` | — | 计算脚本字节码的 SHA-384 十六进制哈希 |
| `getcallingscript() -> BaseScript \| ModuleScript \| nil` | — | 返回触发当前调用的 Roblox 脚本实例 |
| `getscriptthread(script: LocalScript \| ModuleScript) -> thread \| nil` | — | 查找与指定脚本关联的活跃 Luau 线程 |
| `getallthreads() -> {thread}` | — | 枚举 GC 中全部存活 Luau 线程 |
| `iscorescript(script: Instance) -> boolean` | — | 判断脚本是否属于 Roblox `CoreScript` |
| `getscriptname(script: Instance) -> string` | — | 获取脚本名称 |
| `getscriptpath(script: Instance) -> string` | — | 获取脚本的完整层级路径 |

---

## 6. 实例、缓存与反射 (Instances, Cache & Reflection)

### 6.1 实例发现与引用

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `gethui() -> Instance` | `get_hidden_gui` | 返回执行器专用隐藏 UI 容器（抗游戏遍历检测） |
| `getcustomasset(path: string, noCache?: boolean) -> string` | `getsynasset` | 将工作区文件映射为可用于 `ImageLabel`/`Sound` 的 `rbxasset://` URI |
| `writecustomasset(path: string, data: string) -> string` | — | 写入文件并立即返回对应的 `rbxasset://` 资产 URI |
| `getinstances() -> {Instance}` | — | 枚举引擎中所有存活的 `Instance` 对象 |
| `getnilinstances() -> {Instance}` | — | 枚举所有 `Parent == nil` 但仍存活的 `Instance` |
| `getscripts() -> {BaseScript \| ModuleScript}` | — | 枚举所有 `LocalScript` 与 `ModuleScript` |
| `getmodules() -> {ModuleScript}` | — | 枚举所有 `ModuleScript` |
| `getloadedmodules(excludeCore?: boolean) -> {ModuleScript}` | — | 枚举已被 `require` 加载过的 `ModuleScript` |
| `getrunningscripts() -> {LocalScript \| ModuleScript}` | — | 枚举当前拥有活跃线程的运行中脚本 |
| `isloadedmodule(module: ModuleScript) -> boolean` | — | 判断 `ModuleScript` 是否已加载 |
| `islocalsourcecontainer(obj: Instance) -> boolean` | — | 判断实例是否为 `LocalScript` / `ModuleScript` / `CoreScript` |
| `getscriptfromthread(thread: thread) -> Instance \| nil` | `getthreadscript` | 从 Luau 线程反查其所属脚本实例 |
| `isnetworkowner(part: BasePart) -> boolean` | — | 判断本地玩家是否为该 `BasePart` 的物理网络所有者 |
| `getchildren(inst: Instance) -> {Instance}` | — | 原生读取子对象列表 |
| `getdescendants(inst: Instance) -> {Instance}` | — | 原生读取全部后代对象 |
| `getinstancesbyclass(className: string) -> {Instance}` | — | 按精确类名快速过滤实例 |
| `getroot(inst: Instance) -> Instance` | — | 沿 `Parent` 链向上查找顶层根节点 |
| `cloneref(inst: Instance) -> Instance` | `clonereference` | 创建指向同一底层引擎对象的新 userdata 引用（`cloneref(a) ~= a` 但修改属性同步） |
| `compareinstances(a: Instance, b: Instance) -> boolean` | — | 比较两个 userdata 是否指向同一个底层引擎对象 |

### 6.2 实例引用缓存 (`cache.*`)

| 方法 / 签名 | 说明 |
|---|---|
| `cache.invalidate(inst: Instance)` | 从 Roblox `Instance` 桥接缓存中移除指定对象 |
| `cache.iscached(inst: Instance) -> boolean` | 检查实例当前是否位于桥接缓存中 |
| `cache.replace(oldInst: Instance, newInst: Instance)` | 将缓存槽位中的 `oldInst` 替换为 `newInst` |
| `cache.validate(inst: Instance) -> boolean` | 校验实例缓存指针是否有效且未被释放 |

### 6.3 反射、隐藏属性与物理半径

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `gethiddenproperty(inst: Instance, prop: string) -> (any, boolean)` | — | 读取非脚本化/隐藏属性值，第二返回值表示该属性是否为隐藏属性 |
| `sethiddenproperty(inst: Instance, prop: string, value: any) -> boolean` | — | 写入非脚本化/隐藏属性 |
| `isscriptable(inst: Instance, prop: string) -> boolean \| nil` | — | 查询属性当前是否对脚本可见（不存在返回 `nil`） |
| `setscriptable(inst: Instance, prop: string, scriptable: boolean) -> boolean \| nil` | — | 动态开启/关闭属性的脚本可访问性，返回修改前状态 |
| `getproperties(inst: Instance) -> {string}` | `get_properties` | 列出实例类的全部属性名 |
| `gethiddenproperties(inst: Instance) -> {string}` | `get_hidden_properties` | 列出实例类的全部隐藏属性名 |
| `getcallbackvalue(inst: Instance, prop: string) -> function \| nil` | `getcallbackmember` | 读取 `BindableFunction.OnInvoke` / `RemoteFunction.OnClientInvoke` 等回调成员 |
| `setcallbackvalue(inst: Instance, prop: string, fn: function \| nil)` | `set_callback_value`, `setcallbackmember`, `set_callback_member` | 直接设置回调型成员 |
| `getsimulationradius() -> number` | — | 获取本地玩家物理模拟半径 |
| `setsimulationradius(radius: number, maxRadius?: number)` | — | 设置本地玩家物理模拟半径（及可选最大半径） |
| `getbspval(inst: Instance, prop: string, ...any) -> any` | — | 读取 BinaryString/共享属性原始值 |
| `getpcd(meshPart: Instance) -> any` | `getpcdprop` | 读取 `MeshPart` / `PartOperation` 的 `PhysicalConfigData` |

---

## 7. 场景交互 (Scene Interaction)

| 方法 / 签名 | 说明 |
|---|---|
| `firetouchinterest(partA: BasePart, partB: BasePart, toggle: number \| boolean)` | 模拟碰撞事件；`toggle = 0` 或 `false` 触发 `TouchStarted`，`1` 或 `true` 触发 `TouchEnded` |
| `fireproximityprompt(prompt: ProximityPrompt, amount?: number, skip?: boolean)` | 触发 `ProximityPrompt` 交互（支持可选触发次数与跳过等待） |
| `getproximitypromptduration(prompt: ProximityPrompt) -> number` | 读取 `ProximityPrompt.HoldDuration` |
| `setproximitypromptduration(prompt: ProximityPrompt, duration: number)` | 修改 `ProximityPrompt.HoldDuration` |
| `fireclickdetector(detector: ClickDetector, distance?: number, eventName?: string)` | 触发 `ClickDetector`（`eventName` 支持 `"MouseClick"` / `"RightMouseClick"` / `"MouseHoverEnter"` / `"MouseHoverLeave"`） |

---

## 8. 信号与并行 Actor (Signals & Actors)

### 8.1 信号连接与复制

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `getconnections(signal: RBXScriptSignal) -> {ConnectionProxy}` | — | 枚举信号上所有连接对象；每个代理支持 `.Function`、`.Enabled`、`.ForeignState`、`.LuaConnection`、`.Thread`、`:Fire(...)`、`:Defer(...)`、`:Enable()`、`:Disable()`、`:Disconnect()` |
| `getconnection(signal: RBXScriptSignal, index: number) -> ConnectionProxy \| nil` | — | 获取信号上的第 `index` 个连接 |
| `firesignal(signal: RBXScriptSignal, ...any)` | — | 同步触发指定信号上的全部已启用连接 |
| `disableconnection(conn: ConnectionProxy \| RBXScriptConnection)` | — | 禁用连接但不销毁 |
| `enableconnection(conn: ConnectionProxy \| RBXScriptConnection)` | — | 重新启用连接 |
| `isconnectionenabled(conn: ConnectionProxy \| RBXScriptConnection) -> boolean` | — | 查询连接启用状态 |
| `replicatesignal(signal: RBXScriptSignal, ...any)` | — | 向服务端发送可复制的底层引擎信号（如 `MouseButton1Click` 等） |
| `cansignalreplicate(signal: RBXScriptSignal) -> boolean` | — | 查询指定信号是否支持 `replicatesignal` |
| `getsignalarguments(signal: RBXScriptSignal) -> {string}` | — | 获取信号参数类型列表 |
| `getsignalargumentsinfo(signal: RBXScriptSignal) -> {table}` | — | 获取信号参数详细描述信息 |
| `getsignalwhitelist() -> {string}` | `getallreplicatesignals` | 获取支持网络复制的信号白名单 |
| `Signal.new() -> Signal` | `PsmSignal`, `syn.signal` | 纯 Luau 轻量自定义信号类（`:Connect` / `:Once` / `:Wait` / `:Fire` / `:DisconnectAll`） |

### 8.2 并行 Actor 与跨 VM 通信

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `getactors() -> {Actor}` | `get_actors` | 获取场景中所有存活 `Actor` |
| `getdeletedactors() -> {Actor}` | `get_deleted_actors` | 获取已被移除但仍存活的 `Actor` |
| `getactorthreads() -> {thread}` | `get_actor_threads` | 枚举所有并行 Actor VM 内的活跃线程 |
| `getactorfromthread(thread: thread) -> Actor \| nil` | `get_actor_from_thread` | 根据线程反查其所属 `Actor` |
| `getcurrentactor() -> Actor \| nil` | `get_current_actor` | 获取当前代码所处的 `Actor`（主线程返回 `nil`） |
| `isparallel() -> boolean` | `is_parallel` | 判断当前是否正在并行 Actor 状态中执行 |
| `runonactor(actor: Actor, code: string, ...any)` | `run_on_actor` | 将 Luau 源码注入并运行到指定并行 `Actor` 的隔离 VM 中 |
| `runonthread(thread: thread, code: string, ...any)` | `run_on_thread` | 在指定目标线程的上下文 VM 中执行代码 |
| `createcommchannel() -> (number, BindableEvent)` | `create_comm_channel` | 创建跨 Actor VM 通信频道，返回频道 ID 与 `BindableEvent` |
| `getcommchannel(id: number) -> BindableEvent \| nil` | `get_comm_channel` | 按 ID 获取跨 Actor 通信频道对象 |

---

## 9. 文件系统、异步 IO、目录监听与文件对话框

> 所有路径操作均被严格限制在执行器 `workspace/` 沙箱目录内（自动拦截目录穿越与高危可执行后缀）。

### 9.1 同步文件系统

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `readfile(path: string) -> string` | `getfilecontents` | 读取文件完整二进制/文本内容 |
| `writefile(path: string, data: string)` | `setfilecontents` | 写入或覆盖文件（自动创建父目录） |
| `appendfile(path: string, data: string)` | — | 追加写入文件末尾 |
| `isfile(path: string) -> boolean` | — | 判断路径是否为存在的文件 |
| `isfolder(path: string) -> boolean` | — | 判断路径是否为存在的文件夹 |
| `makefolder(path: string)` | — | 递归创建文件夹 |
| `delfile(path: string)` | — | 删除文件 |
| `delfolder(path: string)` | — | 递归删除文件夹 |
| `listfiles(path?: string) -> {string}` | — | 列出指定目录下所有直接子项的相对路径 |
| `loadfile(path: string, chunkname?: string) -> (function \| nil, string?)` | — | 读取并编译工作区内的 Luau 脚本文件 |
| `getfilesize(path: string) -> number` | — | 获取文件字节大小 |
| `getfileextension(path: string) -> string` | — | 获取文件扩展名 |
| `renamefile(oldPath: string, newPath: string)` | `movefile` | 重命名或移动文件/文件夹 |
| `saveinstance(options?: table)` | — | 将当前游戏场景或指定实例树导出为 `.rbxl`/`.rbxm` 文件 |

### 9.2 异步文件系统 (`FilesystemAsync`)

| 方法 / 签名 | 说明 |
|---|---|
| `readfileasync(path: string) -> string` | 在后台工作线程异步读取文件并 yield 当前协程，不阻塞主渲染帧 |
| `writefileasync(path: string, data: string)` | 异步写入文件 |
| `appendfileasync(path: string, data: string)` | 异步追加写入文件 |
| `loadfileasync(path: string, chunkname?: string) -> (function \| nil, string?)` | 异步读取并编译脚本文件 |

### 9.3 实时目录监听器 (`DirectoryWatcher`)

| 方法 / 属性 | 说明 |
|---|---|
| `DirectoryWatcher.new(path?: string) -> Watcher` | 监听工作区内指定目录（默认根目录），底层使用 Win32 `ReadDirectoryChangesW` 异步 IO |
| `watcher.OnChanged` / `.OnCreated` / `.OnDeleted` / `.OnRenamed` | 标准信号对象，支持 `:Connect(fn)` / `:Wait()`；`OnRenamed` 回调参数为 `(oldPath, newPath)`，其余为 `(path)` |
| `watcher:Destroy()` / `:Disconnect()` / `:Stop()` | 停止后台监听线程并释放句柄 |

### 9.4 原生系统文件对话框 (`FileDialog`)

| 方法 / 签名 | 说明 |
|---|---|
| `openfiledialog(options?: table) -> FileHandle \| nil` | 弹出原生 Windows 单文件选择框（需在可 yield 线程中调用），取消返回 `nil` |
| `openfilesdialog(options?: table) -> {FileHandle} \| nil` | 弹出多文件选择框，返回文件句柄数组 |
| `openfolderdialog(options?: table) -> FolderHandle \| nil` | 弹出文件夹选择框 |
| `savefiledialog(options?: table) -> FileHandle \| nil` | 弹出保存文件对话框（支持初始内容自动写入，自动拦截危险扩展名） |

- **`FileHandle` 方法**：`:GetName()`, `:IsFile()`, `:IsFolder()`, `:Read()`, `:Write(data)`, `:Append(data)`, `:Delete()`
- **`FolderHandle` 方法**：`:GetName()`, `:IsFile()`, `:IsFolder()`, `:List()`, `:MakeFolder(name)`, `:Delete()`

---

## 10. HTTP、WebSocket 与 RakNet 网络层

### 10.1 HTTP 请求 (`request` / `http.*` / `httpget`)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `request(options: table) -> table` | `http_request`, `http.request`, `syn.request` | 发送 HTTP/HTTPS 请求；参数 `{ Url, Method?, Headers?, Body?, Cookies? }`；返回 `{ Success, StatusCode, StatusMessage, Headers, Body }`；自动附带指纹头并内置 GitHub 多源 CDN 故障转移 |
| `httpget(url: string, cache?: boolean) -> string` | `HttpGet`, `HttpGetAsync`, `game:HttpGet` | 异步 GET 请求并返回响应正文 |
| `httppost(url: string, body: string, contentType?: string) -> string` | `HttpPost`, `HttpPostAsync` | 异步 POST 请求并返回响应正文 |
| `getobjects(assetUrl: string) -> {Instance}` | `GetObjects`, `game:GetObjects` | 加载 `rbxassetid://` 资产并返回实例数组 |

> 关于 `hasl_http.*` 的 GitHub CDN 模式切换与自定义镜像配置，请参见第 15 节及专题手册。

### 10.2 WebSocket (`WebSocket` / `websocket` / `syn.websocket`)

| 方法 / 事件 | 说明 |
|---|---|
| `WebSocket.connect(url: string, headers?: table) -> WSClient` | 建立异步 WebSocket 连接（`ws://` 与 `wss://`） |
| `ws:Send(message: string)` | 发送文本/二进制帧 |
| `ws:Close()` | 主动关闭连接 |
| `ws.OnMessage` | 信号：收到消息时触发 `(message: string)` |
| `ws.OnClose` | 信号：连接断开时触发 `()` |

### 10.3 RakNet 底层网络包拦截 (`raknet.*`)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `raknet.add_send_hook(callback: function) -> number` | `addsendhook` | 注册发包拦截回调 `callback(packet)`，返回 Hook ID |
| `raknet.remove_send_hook(id: number)` | `removesendhook` | 移除发包 Hook |
| `raknet.add_receive_hook(callback: function) -> number` | `addreceivehook` | 注册收包拦截回调 `callback(packet)`，返回 Hook ID |
| `raknet.remove_receive_hook(id: number)` | `removereceivehook` | 移除收包 Hook |
| `raknet.send(packetIdOrBytes: number \| string, payload?: string)` | — | 构造并发送自定义 RakNet 数据包 |
| `raknet.receive(packetIdOrBytes: number \| string, payload?: string)` | — | 本地注入模拟接收数据包 |
| `raknet.is_enabled() -> boolean` | `isenabled` | 查询当前 RakNet 拦截引擎是否已就绪 |
| `raknet.block_packet(packetId: number)` | `blockpacket` | 按 Packet ID 静音屏蔽收发包 |
| `raknet.unblock_packet(packetId: number)` | `unblockpacket` | 解除指定 Packet ID 屏蔽 |
| `raknet.is_packet_blocked(packetId: number) -> boolean` | `ispacketblocked` | 查询 Packet ID 是否被屏蔽 |
| `raknet.clear_blocks()` | `clearblocks` | 清空全部 Packet ID 屏蔽规则 |
| `raknet.get_packet_name(packetId: number) -> string` | `getpacketname` | 将数字 Packet ID 转换为可读名称 |
| **`RakNetPacket` 字段与方法** | — | `.PacketId`, `.Data`, `.Size`, `.IsOutgoing`, `:SetData(newBytes)`, `:Block()` |

---

## 11. 加密、编码与压缩 (Crypt, Encoding & Compression)

### 11.1 `crypt.*`（完整对称/哈希/HMAC/KDF 支持）

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `crypt.base64encode(data: string) -> string` | `crypt.base64_encode`, `crypt.base64.encode`, `base64.encode`, `base64encode`, `base64_encode` | Base64 编码 |
| `crypt.base64decode(data: string) -> string` | `crypt.base64_decode`, `crypt.base64.decode`, `base64.decode`, `base64decode`, `base64_decode` | Base64 解码 |
| `crypt.generatebytes(size: number) -> string` | — | 生成 `size` 字节 CSPRNG 随机数据并返回 Base64 字符串 |
| `crypt.generatekey() -> string` | — | 生成 32 字节（256-bit）随机密钥并返回 Base64 字符串 |
| `crypt.random(size: number) -> string` | `crypt.randomstring`, `randomstring` | 生成指定长度的随机字节/字符串 |
| `crypt.encrypt(data: string, key: string, iv?: string, mode?: string) -> (string, string)` | `syn.crypt.encrypt` | 对称加密，返回 `(ciphertextB64, ivB64)`；支持模式：`CBC`（默认）、`ECB`、`CTR`、`GCM`、`CFB`、`CFB8`、`OFB`（自动兼容标准 2/3/4 参及 `syn.crypt.custom.encrypt(cipher, data, key, iv)`） |
| `crypt.decrypt(data: string, key: string, iv?: string, mode?: string) -> string` | `syn.crypt.decrypt` | 对应模式的对称解密 |
| `crypt.hash(data: string, algorithm?: string) -> string` | `crypt.digest` | 计算摘要十六进制串；支持 `sha1`, `sha256`, `sha384`, `sha512`, `sha3-224`, `sha3-256`, `sha3-384`, `sha3-512`, `md5` |
| `crypt.hmac(data: string, key: string, algorithm?: string) -> string` | — | 计算 HMAC 消息认证码 |
| `crypt.derive(secret: string, len?: number, salt?: string, iterations?: number) -> string` | `crypt.derivekey` | PBKDF2 密钥派生 |
| `crypt.hex.encode(data: string)` / `crypt.hex.decode(hex: string)` | — | 十六进制编解码 |

### 11.2 压缩 (`LZ4` & `Zstandard`)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `lz4compress(data: string) -> string` | `lz4_compress` | LZ4 块压缩 |
| `lz4decompress(data: string, uncompressedSize: number) -> string` | `lz4_decompress` | LZ4 解压 |
| `zstdcompress(data: string, level?: number) -> string` | `zstd_compress` | RFC 8878 标准 Zstandard 压缩 |
| `zstddecompress(data: string) -> string` | `zstd_decompress` | RFC 8878 标准 Zstandard 解压（兼容 Raw / RLE / Compressed 块） |

---

## 12. Drawing 与 DrawingImmediate 绘图库

### 12.1 保留模式 `Drawing`（原生 D3D11 / ImGui GPU 渲染）

| 方法 / 属性 | 说明 |
|---|---|
| `Drawing.new(type: "Line" \| "Text" \| "Image" \| "Circle" \| "Square" \| "Quad" \| "Triangle") -> DrawObject` | 创建持久绘图对象，支持 `:Remove()` / `:Destroy()`；`Transparency` 遵循行业标准 `1.0 = 不透明, 0.0 = 全透明` |
| `Drawing.Fonts` | 字体枚举表：`UI = 0`, `System = 1`, `Plex = 2`, `Monospace = 3` |
| `cleardrawcache()` | 销毁并回收全部通过 `Drawing.new` 创建的渲染对象 |
| `isrenderobj(obj: any) -> boolean` | 判断对象是否为有效的 `Drawing` 渲染对象 |
| `getrenderproperty(obj: DrawObject, prop: string) -> any` | 读取绘图对象属性（如 `Visible`, `Color`, `Transparency`, `ZIndex`, `Position`, `Size`, `TextBounds` 等） |
| `setrenderproperty(obj: DrawObject, prop: string, value: any)` | 设置绘图对象属性 |

### 12.2 立即模式 `DrawingImmediate`（每帧零分配高频绘制）

| 方法 / 属性 | 说明 |
|---|---|
| `DrawingImmediate.GetPaint(zIndex?: number) -> Signal` | 获取渲染帧回调信号；连接的函数会在每帧 D3D11 Present 时执行 |
| `DrawingImmediate.Fonts` | 字体枚举（同 `Drawing.Fonts`） |
| `DrawingImmediate.Line(from, to, color, opacity, thickness)` | 绘制线段 |
| `DrawingImmediate.Circle(center, radius, color, opacity, numSides, thickness)` | 绘制空心圆 |
| `DrawingImmediate.FilledCircle(center, radius, color, opacity, numSides)` | 绘制实心圆 |
| `DrawingImmediate.Rectangle(pos, size, color, opacity, rounding, thickness)` | 绘制空心矩形 |
| `DrawingImmediate.FilledRectangle(pos, size, color, opacity, rounding)` | 绘制实心矩形 |
| `DrawingImmediate.Triangle(p1, p2, p3, color, opacity, thickness)` | 绘制空心三角形 |
| `DrawingImmediate.FilledTriangle(p1, p2, p3, color, opacity)` | 绘制实心三角形 |
| `DrawingImmediate.Quad(p1, p2, p3, p4, color, opacity, thickness)` | 绘制空心四边形 |
| `DrawingImmediate.FilledQuad(p1, p2, p3, p4, color, opacity)` | 绘制实心四边形 |
| `DrawingImmediate.Text(pos, font, textSize, color, opacity, text, center)` | 绘制常规文本 |
| `DrawingImmediate.OutlinedText(pos, font, textSize, color, opacity, text, center, outlineColor, outlineOpacity)` | 绘制描边文本 |

---

## 13. 输入模拟、控制台、对话框、正则、FFlags 与杂项

### 13.1 键鼠输入

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `mouse1click()` / `mouse1press()` / `mouse1release()` | — | 鼠标左键单击 / 按下 / 松开 |
| `mouse2click()` / `mouse2press()` / `mouse2release()` | — | 鼠标右键单击 / 按下 / 松开 |
| `mousemoveabs(x: number, y: number)` | — | 移动鼠标到屏幕绝对坐标 |
| `mousemoverel(dx: number, dy: number)` | — | 相对移动鼠标 |
| `mousescroll(delta: number)` | — | 滚动鼠标滚轮 |
| `keypress(key: number \| string \| Enum.KeyCode)` | `keydown` | 按下按键（同时支持 Win32 虚拟键码、键名字符串如 `"space"`/`"enter"`/`"shift"` 与 `Enum.KeyCode`） |
| `keyrelease(key: number \| string \| Enum.KeyCode)` | `keyup` | 松开按键 |
| `keyclick(key: number \| string \| Enum.KeyCode)` | `keytap` | 点击按键（按下并释放） |

### 13.2 独立控制台 (`rconsole*`)

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `rconsolecreate()` | `consolecreate` | 打开/显示独立控制台窗口 |
| `rconsoledestroy()` | `consoledestroy`, `rconsoleclose`, `consoleclose` | 关闭并销毁控制台窗口 |
| `rconsoleshow()` / `rconsolehide()` | — | 显示 / 隐藏控制台窗口 |
| `rconsolehidden() -> boolean` | `isconsolehidden` | 查询控制台是否处于隐藏状态 |
| `rconsoleclear()` | `consoleclear` | 清空控制台输出缓冲区 |
| `rconsoleprint(msg: string)` | `consoleprint` | 输出普通文本 |
| `printconsole(msg: string, r?: number, g?: number, b?: number)` | — | 输出自定义 RGB 彩色文本 |
| `rconsoleinfo(msg: string)` / `rconsolewarn(msg: string)` / `rconsoleerr(msg: string)` / `rconsoledebug(msg: string)` | `rconsoleerror` | 按日志级别着色输出 |
| `rconsoleinput() -> string` | `consoleinput` | 异步等待用户在控制台输入一行文本 |
| `rconsolesettitle(title: string)` | `rconsolename`, `consolesettitle` | 设置控制台窗口标题 |

### 13.3 富文本原生对话框 (`MessageBox` & `messagebox`)

| 方法 / 签名 | 说明 |
|---|---|
| `messagebox(text: string, caption: string, flags: number) -> number` | 经典异步 Win32 `MessageBoxW` 弹窗，返回按钮 ID |
| `MessageBox.new(options: table) -> Dialog` | **Hasl 特色**：基于 Win32 `TaskDialogIndirect` 的富交互对话框；选项支持 `{ Title, Text, Buttons: {string}, Icon?, Duration?, Yield?, Callback? }` |
| `MessageBox.Icons` | 图标枚举：`Error`, `Question`, `Warning`, `Information` |
| `dialog:Show() -> string?` / `:Close()` / `:OnChoice(fn)` | 显示对话框、主动关闭、注册点击回调 |

### 13.4 正则表达式 (`Regex`)

| 方法 / 签名 | 说明 |
|---|---|
| `Regex.new(pattern: string) -> RegexObj` | 编译标准 ECMAScript 正则表达式 |
| `Regex.Escape(str: string) -> string` | 转义字符串中的正则元字符 |
| `re:Match(input: string) -> {string} \| nil` | 查找首个匹配及捕获组 |
| `re:Matches(input: string) -> {{string}}` | 查找全部匹配项数组 |
| `re:Replace(input: string, replacement: string) -> string` | 替换全部匹配项 |

### 13.5 Fast Flags (`FFlags`) 与杂项工具

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `getfflag(name: string) -> string \| boolean \| number \| nil` | `getfastflag`, `get_fflag` | 读取 Roblox 进程内存中的 FastFlag 值 |
| `setfflag(name: string, value: any)` | `setfastflag`, `set_fflag` | 动态修改 FastFlag 值 |
| `getfflagtype(name: string) -> string \| nil` | `getfastflagtype` | 查询 FastFlag 的底层类型（`"bool"` / `"int"`） |
| `getrendersteppedlist() -> {table}` | — | 枚举所有通过 `RunService:BindToRenderStep` 注册的渲染步进回调（含名称、优先级、函数） |
| `isrbxactive() -> boolean` | `isgameactive`, `iswindowactive` | 判断 Roblox 窗口当前是否位于前台焦点 |
| `setclipboard(text: string)` | `toclipboard`, `setrbxclipboard` | 写入系统剪贴板 |
| `getclipboard() -> string` | — | 读取系统剪贴板文本 |
| `gethwid() -> string` | `getdeviceid`, `getclientid` | 获取稳定的本机硬件标识符 |
| `getfpscap() -> number` | — | 获取当前帧率上限 |
| `setfpscap(fps: number)` | — | 设置帧率上限（`0` 表示解除上限） |
| `getenv() -> table` | — | 返回当前执行器环境表 |

---

## 14. 经典兼容层 (`syn.*` / `bit.*`) 与原生 UI 保护

### 14.1 原生 UI 隐身保护（C++ 层级，抗游戏遍历）

| 方法 / 签名 | 别名 | 说明 |
|---|---|---|
| `protect_gui(gui: Instance)` | `syn.protect_gui` | 将 GUI 标记为受保护对象并隐身于游戏脚本的常规遍历与检测 |
| `unprotect_gui(gui: Instance)` | `syn.unprotect_gui` | 取消 GUI 保护 |
| `is_protected_gui(gui: Instance) -> boolean` | `syn.is_protected_gui` | 检查 GUI 是否受保护 |
| `protectinstance(inst: Instance)` | `setsecureinstance` | 对任意 `Instance` 启用原生隐身保护 |
| `unprotectinstance(inst: Instance)` | `setnormalinstance` | 取消实例隐身保护 |
| `issecuredinstance(inst: Instance) -> boolean` | — | 查询实例是否处于保护态 |
| `createsecurefolder(name?: string, parent?: Instance) -> Folder` | — | 创建原生受保护的隐身 `Folder` 容器 |

### 14.2 `syn.*` 兼容命名空间

始终可用（无需显式开关），提供主流脚本所需的标准映射：
- `syn.request` / `syn.crypt.{encrypt, decrypt, hash, base64.encode, base64.decode, random, derive, custom.{encrypt, decrypt, hash}}`
- `syn.protect_gui` / `syn.unprotect_gui` / `syn.is_protected_gui`
- `syn.queue_on_teleport` / `syn.clear_teleport_queue` / `syn.secure_call` / `syn.trampoline_call`
- `syn.set_thread_identity` / `syn.get_thread_identity` / `syn.write_clipboard` / `syn.cache_replace` / `syn.cache_invalidate` / `syn.is_cached`
- `syn.websocket` / `syn.signal` / `syn.oth` / `syn.is_beta`

### 14.3 `bit.*` 位运算库（17 个函数 + 全局导出）

完整兼容 BitOp / Synapse 语义，同时导出至 `bit.*` 与全局：
`badd`, `bsub`, `bmul`, `bdiv`, `band`, `bor`, `bxor`, `bnot`, `lshift`, `rshift`, `arshift`, `rol`, `ror`, `bswap`, `tohex`, `tobit`, `bpopcount`。

---

## 15. Hasl 专属 `hasl_*` 库速查表

Hasl 内置了 **10 个独家高阶研发与逆向工具库**（完整签名、返回字段结构与实战代码请参阅 [HASL_DEBUGGER_SANDBOX_AND_LIBS.md](HASL_DEBUGGER_SANDBOX_AND_LIBS.md)）：

| 命名空间 | 方法数 | 核心能力 |
|---|---|---|
| `hasl_sandbox` | 16 | 运行时脚本沙箱、8 位细粒度权限位控制、暂停/恢复、一键停止并原子回滚（线程/连接/Hook/属性/全局/实例）与实景提权 |
| `hasl_debug` | 21 | 双模断点调试器：同时支持**执行器脚本源码级单步调试**（行/条件/日志断点、异常中断、栈帧切换、热改局部变量/Upvalue、暂停态 REPL）与**游戏内真实 LocalScript/ModuleScript 运行时挂钩断点** |
| `hasl_watch` | 7 | 实时表达式监视树（Watch）与基于 `__newindex` 的表/实例**数据写入断点**（支持通配键过滤、暂停脚本、命中调用栈记录） |
| `hasl_profiler` | 7 | 调用链性能分析器（Remote / Signal / RenderStep 微秒级耗时追踪、热点排行、单脚本帧耗时与连接/线程泄漏告警） |
| `hasl_snapshot` | 5 | 任意 `Instance` 或 Luau 表的实时状态快照、逐项 Diff 对比与单项精准还原（Revert） |
| `hasl_hooks` | 7 | 全执行器统一 Hook 生命周期账本（覆盖 Function / Metamethod / Signal / Proto / OTH）、按脚本或单条 LIFO 安全恢复与拦截计数 |
| `hasl_http` | 5 | GitHub Raw/Release 多源 CDN 自动故障转移控制（`auto` / `mirror_first` / `fallback_only` / `direct`）、自定义镜像源与健康状态重置 |
| `hasl_gc` | 1 | 高速 GC 堆检索器（按函数名、常量、Upvalue、表键/值条件实时筛选内存闭包与表） |
| `hasl_probe` | 3 | 3D 空间鼠标射线探针（悬浮实时读取世界坐标、CFrame、距离、命中实例完整路径与类名，支持冻结采样） |
| `hasl_dumper` | 3 | 全游戏脚本异步批量反编译导出器（后台非阻塞抓取全场景脚本并按层级目录保存至磁盘，支持进度查询与随时取消） |
