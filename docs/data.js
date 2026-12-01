// Auto-generated clean Synapse/GitBook-style bilingual catalog
window.HASL_DOCS = {
  "pages": [
    {
      "slug": "introduction",
      "group": "Overview",
      "group_zh": "概览",
      "title": {
        "en": "Introduction",
        "zh": "简介"
      },
      "lead": {
        "en": "API reference for the Hasl Luau execution environment, built-in libraries, debugger, and sandbox.",
        "zh": "Hasl 执行环境、内置标准库、调试器与脚本沙箱的接口参考文档。"
      },
      "entries": []
    },
    {
      "slug": "environment",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Environment",
        "zh": "全局与线程环境"
      },
      "lead": {
        "en": "Functions for accessing global environments, thread identities, compilation, and teleport queues.",
        "zh": "用于访问全局环境表、线程权限等级、代码编译及切服队列的函数。"
      },
      "entries": [
        {
          "name": "getgenv",
          "sig": "<table<string, any>> getgenv()",
          "aliases": [
            "getglobalenv"
          ],
          "en": "Returns the shared global environment table used by executor threads.",
          "zh": "返回所有执行器脚本共享的全局环境表。"
        },
        {
          "name": "getrenv",
          "sig": "<table<string, any>> getrenv()",
          "aliases": [],
          "en": "Returns the global environment table used by Roblox scripts.",
          "zh": "返回 Roblox 游戏脚本使用的原生全局环境表。"
        },
        {
          "name": "gettenv",
          "sig": "<table<string, any>> gettenv(<thread?> thread)",
          "aliases": [
            "getthreadenv"
          ],
          "en": "Returns the environment table of `thread`, or the current thread if omitted.",
          "zh": "返回指定线程 `thread` 的环境表；省略参数时返回当前线程环境表。"
        },
        {
          "name": "getoriginalenv",
          "sig": "<table | Instance> getoriginalenv(<Instance | table?> target)",
          "aliases": [],
          "en": "When called with no arguments, returns a read-only snapshot of the initial unhooked environment. When passed an `Instance` or `table`, returns a proxy that bypasses metamethod hooks.",
          "zh": "无参调用时返回初始未受 Hook 修改的只读全局环境快照；传入 `Instance` 或 `table` 时返回绕过元方法 Hook 的代理对象。",
          "example": "local env = getoriginalenv()\nlocal Players = getoriginalenv(game:GetService(\"Players\"))\nprint(Players.LocalPlayer.Name)"
        },
        {
          "name": "getrenvglobal",
          "sig": "<any> getrenvglobal(<string> key)",
          "aliases": [],
          "en": "Reads `key` directly from the Roblox global environment.",
          "zh": "直接从 Roblox 原生全局环境中读取 `key` 对应的值。"
        },
        {
          "name": "getrenvshared",
          "sig": "<table> getrenvshared()",
          "aliases": [],
          "en": "Returns the Roblox `shared` table.",
          "zh": "返回 Roblox 原生环境的 `shared` 表。"
        },
        {
          "name": "loadstring",
          "sig": "<function?, string?> loadstring(<string> source, <string?> chunkname)",
          "aliases": [],
          "en": "Compiles `source` into a callable Luau chunk using the global environment. Returns `nil` and the error message if compilation fails.",
          "zh": "将源码 `source` 编译为绑定全局环境的可调用函数；若编译失败则返回 `nil` 与错误消息。"
        },
        {
          "name": "dofile",
          "sig": "<...any> dofile(<string> path)",
          "aliases": [],
          "en": "Loads and executes the Luau file at `path` within the workspace directory.",
          "zh": "加载并立即执行 `workspace` 目录内 `path` 指定的脚本文件。"
        },
        {
          "name": "identifyexecutor",
          "sig": "<string, string> identifyexecutor()",
          "aliases": [
            "getexecutorname",
            "getexecutorversion"
          ],
          "en": "Returns the executor name and version string.",
          "zh": "返回当前执行器的名称与版本号字符串。"
        },
        {
          "name": "getthreadidentity",
          "sig": "<number> getthreadidentity()",
          "aliases": [
            "getidentity",
            "getthreadcontext",
            "syn.get_thread_identity"
          ],
          "en": "Returns the security identity level of the current thread.",
          "zh": "返回当前线程的权限等级（Identity）。"
        },
        {
          "name": "setthreadidentity",
          "sig": "<void> setthreadidentity(<number> identity)",
          "aliases": [
            "setidentity",
            "setthreadcontext",
            "syn.set_thread_identity"
          ],
          "en": "Sets the security identity level and capability mask of the current thread.",
          "zh": "设置当前线程的权限等级（Identity）及对应的 Capability 权限位。"
        },
        {
          "name": "queue_on_teleport",
          "sig": "<void> queue_on_teleport(<string> script)",
          "aliases": [
            "queueonteleport",
            "syn.queue_on_teleport"
          ],
          "en": "Queues `script` to run automatically after the local player teleports to another place.",
          "zh": "将源码 `script` 加入队列，在本地玩家传送至新服务器后自动执行。"
        },
        {
          "name": "clearteleportqueue",
          "sig": "<void> clearteleportqueue()",
          "aliases": [
            "clear_teleport_queue",
            "clearqueueonteleport",
            "syn.clear_teleport_queue"
          ],
          "en": "Clears all scripts currently waiting in the teleport queue.",
          "zh": "清空传送队列中所有待执行的脚本。"
        },
        {
          "name": "trampolinecall",
          "sig": "<...any> trampolinecall(<function> func, <...any> ...)",
          "aliases": [
            "trampoline_call",
            "syn.trampoline_call"
          ],
          "en": "Calls `func` with the provided arguments on a clean call frame.",
          "zh": "在独立的调用栈帧上以给定参数调用 `func` 并返回其结果。"
        },
        {
          "name": "secure_call",
          "sig": "<...any> secure_call(<function> func, <LuaSourceContainer> script, <...any> ...)",
          "aliases": [
            "syn.secure_call"
          ],
          "en": "Invokes `func` while spoofing the thread context and environment to match `script`.",
          "zh": "模拟目标脚本 `script` 的线程身份与环境上下文并调用 `func`。"
        }
      ]
    },
    {
      "slug": "closures",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Closures & Hooks",
        "zh": "闭包与 Hook"
      },
      "lead": {
        "en": "Functions for inspecting, wrapping, cloning, and hooking C and Luau closures.",
        "zh": "用于检测、包装、克隆及替换 C 闭包与 Luau 闭包的函数。"
      },
      "entries": [
        {
          "name": "checkcaller",
          "sig": "<boolean> checkcaller()",
          "aliases": [],
          "en": "Returns whether the currently executing function was invoked from an executor thread.",
          "zh": "返回当前正在执行的函数是否由执行器线程发起调用。"
        },
        {
          "name": "iscclosure",
          "sig": "<boolean> iscclosure(<function> func)",
          "aliases": [],
          "en": "Returns whether `func` is a C closure.",
          "zh": "返回 `func` 是否为 C 闭包。"
        },
        {
          "name": "islclosure",
          "sig": "<boolean> islclosure(<function> func)",
          "aliases": [],
          "en": "Returns whether `func` is a Luau closure.",
          "zh": "返回 `func` 是否为 Luau 闭包。"
        },
        {
          "name": "isnewcclosure",
          "sig": "<boolean> isnewcclosure(<function> func)",
          "aliases": [],
          "en": "Returns whether `func` was created by `newcclosure`.",
          "zh": "返回 `func` 是否由 `newcclosure` 包装生成。"
        },
        {
          "name": "isexecutorclosure",
          "sig": "<boolean> isexecutorclosure(<function> func)",
          "aliases": [
            "checkclosure",
            "isourclosure"
          ],
          "en": "Returns whether `func` was created by Hasl.",
          "zh": "返回 `func` 是否由执行器创建。"
        },
        {
          "name": "newcclosure",
          "sig": "<function> newcclosure(<function> func, <string?> debugname)",
          "aliases": [],
          "en": "Wraps a Luau function in a yieldable C closure.",
          "zh": "将 Luau 函数包装为支持让出（yield）的 C 闭包。"
        },
        {
          "name": "newlclosure",
          "sig": "<function> newlclosure(<function> func, <string?> debugname)",
          "aliases": [],
          "en": "Wraps `func` in a Luau closure.",
          "zh": "将函数 `func` 包装为一个新的 Luau 闭包。"
        },
        {
          "name": "clonefunction",
          "sig": "<function> clonefunction(<function> func)",
          "aliases": [
            "cloneclosure"
          ],
          "en": "Creates a distinct closure with the same behavior and upvalues as `func`.",
          "zh": "基于 `func` 生成一个新的独立闭包副本。"
        },
        {
          "name": "compareclosures",
          "sig": "<boolean> compareclosures(<function> a, <function> b)",
          "aliases": [
            "comparefunctions"
          ],
          "en": "Returns whether closures `a` and `b` reference the same underlying function.",
          "zh": "比较两个闭包是否指向相同的底层 C 函数或 Luau 原型。"
        },
        {
          "name": "hookfunction",
          "sig": "<function> hookfunction(<function> target, <function> hook)",
          "aliases": [
            "hookfunc",
            "replaceclosure"
          ],
          "en": "Redirects calls to `target` to `hook` instead, and returns a function referencing the original behavior of `target`.",
          "zh": "将对 `target` 的调用重定向到 `hook`，并返回可用于调用 `target` 原始实现的引用函数。",
          "example": "local old\nold = hookfunction(warn, function(...)\n    return old(\"[hooked]\", ...)\nend)"
        },
        {
          "name": "restorefunction",
          "sig": "<void> restorefunction(<function> target)",
          "aliases": [
            "restorefunc",
            "restoreclosure"
          ],
          "en": "Restores `target` to its original state prior to `hookfunction`.",
          "zh": "将已被 `hookfunction` 替换的函数恢复为原始状态。"
        },
        {
          "name": "isfunctionhooked",
          "sig": "<boolean> isfunctionhooked(<function> target)",
          "aliases": [
            "is_function_hooked",
            "ishooked"
          ],
          "en": "Returns whether `target` is currently hooked.",
          "zh": "返回 `target` 当前是否处于被 Hook 状态。"
        },
        {
          "name": "hookmetamethod",
          "sig": "<function> hookmetamethod(<Instance | table> object, <string> method, <function> hook)",
          "aliases": [],
          "en": "Hooks the metamethod `method` in `object`'s metatable with `hook`, returning the original metamethod.",
          "zh": "替换 `object` 元表中的 `method` 元方法，并返回原元方法函数。",
          "example": "local oldNamecall\noldNamecall = hookmetamethod(game, \"__namecall\", newcclosure(function(self, ...)\n    return oldNamecall(self, ...)\nend))"
        },
        {
          "name": "hookproto",
          "sig": "<void> hookproto(<function> proto, <function> hook)",
          "aliases": [],
          "en": "Redirects the underlying Luau `Proto` of `proto` to `hook`. Affects all existing and future closures instantiated from that prototype.",
          "zh": "重定向 `proto` 底层 `Proto` 结构的字节码入口，对所有已实例化及后续新建的同原型闭包生效。"
        },
        {
          "name": "isprotohooked",
          "sig": "<boolean> isprotohooked(<function> proto)",
          "aliases": [],
          "en": "Returns whether the underlying `Proto` of `proto` is hooked.",
          "zh": "返回 `proto` 的底层原型是否已被 `hookproto` 替换。"
        },
        {
          "name": "restoreproto",
          "sig": "<void> restoreproto(<function> proto)",
          "aliases": [],
          "en": "Restores a `Proto` previously modified by `hookproto`.",
          "zh": "恢复被 `hookproto` 修改过的函数原型。"
        },
        {
          "name": "hooksignal",
          "sig": "<void> hooksignal(<RBXScriptSignal> signal, <function> callback)",
          "aliases": [],
          "en": "Installs a pre-fire interceptor `callback(info, ...)` on `signal`. Returning `false` suppresses connection callbacks for that invocation.",
          "zh": "在 `signal` 触发连接前执行 `callback(info, ...)`；若回调显式返回 `false`，则取消本次信号的连接派发。"
        },
        {
          "name": "issignalhooked",
          "sig": "<boolean> issignalhooked(<RBXScriptSignal> signal)",
          "aliases": [],
          "en": "Returns whether `signal` has an active `hooksignal` callback.",
          "zh": "返回 `signal` 是否已挂载 `hooksignal` 回调。"
        },
        {
          "name": "restoresignal",
          "sig": "<void> restoresignal(<RBXScriptSignal> signal)",
          "aliases": [],
          "en": "Removes the `hooksignal` interceptor from `signal`.",
          "zh": "移除 `signal` 上的 `hooksignal` 拦截回调。"
        },
        {
          "name": "oth.hook",
          "sig": "<function> oth.hook(<function> target, <function> hook)",
          "aliases": [
            "syn.oth.hook"
          ],
          "en": "Hooks `target` and runs `hook` on an isolated off-thread state. Related helpers: `oth.unhook(target)`, `oth.is_hook_thread(th?)`, `oth.get_original_thread()`, `oth.get_root_callback(fn)`.",
          "zh": "替换 `target` 并在独立线程上下文中执行 `hook`。配套辅助函数：`oth.unhook(target)`、`oth.is_hook_thread(th?)`、`oth.get_original_thread()`、`oth.get_root_callback(fn)`。"
        },
        {
          "name": "protectclosure",
          "sig": "<function> protectclosure(<function> func)",
          "aliases": [],
          "en": "Prevents `func` from being hooked by subsequent `hookfunction` calls.",
          "zh": "标记并保护 `func`，使其无法被后续的 `hookfunction` 调用替换。"
        },
        {
          "name": "setstackhidden",
          "sig": "<void> setstackhidden(<function> func, <boolean> hidden)",
          "aliases": [
            "isstackhidden"
          ],
          "en": "Hides or unhides `func` from Luau stack traces and `debug.info` queries.",
          "zh": "设置 `func` 是否在调用栈回溯与 `debug.info` 查询中隐藏。"
        },
        {
          "name": "filtergc",
          "sig": "<table | any> filtergc(<string> type, <table> options, <boolean?> returnOne)",
          "aliases": [],
          "en": "Filters garbage-collected `function` or `table` objects matching `options` (`Name`, `IgnoreExecutor`, `Hash`, `Constants`, `Upvalues`, `Keys`, `Values`, `KeyValuePairs`, `Metatable`).",
          "zh": "在 GC 中按 `options` 条件筛选 `\"function\"` 或 `\"table\"` 对象；`returnOne` 为 `true` 时仅返回首个匹配项。"
        }
      ]
    },
    {
      "slug": "metatable",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Metatable & GC",
        "zh": "元表与 GC"
      },
      "lead": {
        "en": "Raw metatable access, table mutability flags, namecall inspection, and Luau GC traversal.",
        "zh": "原始元表读写、表只读标志修改、`__namecall` 方法名访问与 Luau GC 对象遍历。"
      },
      "entries": [
        {
          "name": "getrawmetatable",
          "sig": "<table?> getrawmetatable(<any> object)",
          "aliases": [
            "debug.getmetatable"
          ],
          "en": "Returns the metatable of `object`, bypassing `__metatable`.",
          "zh": "绕过 `__metatable` 字段返回 `object` 的真实元表。"
        },
        {
          "name": "setrawmetatable",
          "sig": "<any> setrawmetatable(<any> object, <table?> metatable)",
          "aliases": [
            "debug.setmetatable"
          ],
          "en": "Sets the metatable of `object` to `metatable`, bypassing `__metatable` and read-only checks.",
          "zh": "绕过 `__metatable` 与只读限制，将 `object` 的元表设为 `metatable`。"
        },
        {
          "name": "setreadonly",
          "sig": "<void> setreadonly(<table> tbl, <boolean> readonly)",
          "aliases": [
            "makereadonly",
            "makewritable",
            "makewriteable"
          ],
          "en": "Sets whether `tbl` is frozen (read-only).",
          "zh": "设置表 `tbl` 的只读（frozen）状态。"
        },
        {
          "name": "isreadonly",
          "sig": "<boolean> isreadonly(<table> tbl)",
          "aliases": [
            "iswritable",
            "iswriteable"
          ],
          "en": "Returns whether `tbl` is marked read-only. `iswritable(tbl)` returns the inverse.",
          "zh": "返回表 `tbl` 是否处于只读状态；`iswritable(tbl)` 返回相反布尔值。"
        },
        {
          "name": "getnamecallmethod",
          "sig": "<string?> getnamecallmethod()",
          "aliases": [],
          "en": "Returns the method name invoked on `self` inside a `__namecall` metamethod hook.",
          "zh": "在 `__namecall` 钩子中返回当前调用的方法名。"
        },
        {
          "name": "setnamecallmethod",
          "sig": "<void> setnamecallmethod(<string> method)",
          "aliases": [],
          "en": "Changes the method name that will be dispatched when forwarding a `__namecall` invocation.",
          "zh": "在 `__namecall` 钩子中修改即将向下转发的方法名。"
        },
        {
          "name": "getgc",
          "sig": "<table<any>> getgc(<boolean?> includeTables)",
          "aliases": [],
          "en": "Returns a list of live Luau GC objects. Includes tables and userdatas when `includeTables` is `true`.",
          "zh": "返回当前存活的 GC 对象列表；当 `includeTables` 为 `true` 时包含表与 userdata。"
        },
        {
          "name": "getreg",
          "sig": "<table<any, any>> getreg()",
          "aliases": [
            "debug.getregistry"
          ],
          "en": "Returns the Lua registry table.",
          "zh": "返回底层 Lua 注册表（Registry）。"
        }
      ]
    },
    {
      "slug": "debug",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Debug",
        "zh": "Debug 与字节码自省"
      },
      "lead": {
        "en": "Bytecode constant, upvalue, prototype, and call-stack frame inspection functions. Also exposed directly in the global table.",
        "zh": "用于读写常量表、Upvalue、子原型及调用栈帧的自省函数（同时导出于全局表）。"
      },
      "entries": [
        {
          "name": "debug.getinfo",
          "sig": "<DebugInfo> debug.getinfo(<function | number> target)",
          "aliases": [
            "getinfo"
          ],
          "en": "Returns debug metadata (`source`, `short_src`, `func`, `what`, `linedefined`, `currentline`, `name`, `nups`, `numparams`, `is_vararg`) for a function or stack level.",
          "zh": "返回指定函数或调用栈层级的调试信息表（含 `source`、`short_src`、`func`、`what`、`linedefined`、`currentline`、`name`、`nups`、`numparams`、`is_vararg`）。"
        },
        {
          "name": "debug.getconstants",
          "sig": "<table<any>> debug.getconstants(<function | number> target)",
          "aliases": [
            "getconstants",
            "debug.getconstantcount"
          ],
          "en": "Returns the constant table of the Luau function or stack level `target`.",
          "zh": "返回指定 Luau 函数或栈层级 `target` 的常量池表。"
        },
        {
          "name": "debug.getconstant",
          "sig": "<any> debug.getconstant(<function | number> target, <number> index)",
          "aliases": [
            "getconstant"
          ],
          "en": "Returns the constant at `index` in the constant table of `target`.",
          "zh": "读取 `target` 常量池中索引为 `index` 的常量。"
        },
        {
          "name": "debug.setconstant",
          "sig": "<void> debug.setconstant(<function | number> target, <number> index, <any> value)",
          "aliases": [
            "setconstant"
          ],
          "en": "Sets the constant at `index` in `target` to `value`.",
          "zh": "将 `target` 常量池中索引为 `index` 的常量修改为 `value`。"
        },
        {
          "name": "debug.getupvalues",
          "sig": "<table<any>> debug.getupvalues(<function | number> target)",
          "aliases": [
            "getupvalues",
            "debug.getupvaluecount"
          ],
          "en": "Returns all upvalues of `target`.",
          "zh": "返回 `target` 的全部 Upvalue 列表。"
        },
        {
          "name": "debug.getupvalue",
          "sig": "<any> debug.getupvalue(<function | number> target, <number> index)",
          "aliases": [
            "getupvalue"
          ],
          "en": "Returns the upvalue at `index` in `target`.",
          "zh": "读取 `target` 中第 `index` 个 Upvalue 的值。"
        },
        {
          "name": "debug.setupvalue",
          "sig": "<void> debug.setupvalue(<function | number> target, <number> index, <any> value)",
          "aliases": [
            "setupvalue",
            "debug.setupvalues"
          ],
          "en": "Sets the upvalue at `index` in `target` to `value`.",
          "zh": "将 `target` 中第 `index` 个 Upvalue 的值设为 `value`。"
        },
        {
          "name": "debug.getprotos",
          "sig": "<table<function>> debug.getprotos(<function | number> target)",
          "aliases": [
            "getprotos",
            "debug.getprotosinfo"
          ],
          "en": "Returns child prototypes defined inside `target`.",
          "zh": "返回定义在 `target` 内部的全部子函数原型列表。"
        },
        {
          "name": "debug.getproto",
          "sig": "<function | table<function>> debug.getproto(<function | number> target, <number> index, <boolean?> active)",
          "aliases": [
            "getproto",
            "debug.setproto"
          ],
          "en": "Returns the child prototype at `index`. When `active` is `true`, returns a table of all live closures instantiated from that prototype.",
          "zh": "返回第 `index` 个子原型；当 `active` 为 `true` 时，从 GC 中查找并返回该原型所有活跃闭包实例。"
        },
        {
          "name": "debug.getstack",
          "sig": "<any | table<any>> debug.getstack(<number> level, <number?> index)",
          "aliases": [
            "getstack",
            "debug.getstacksize"
          ],
          "en": "Returns the register value at `index` in stack frame `level`, or the entire stack frame table if `index` is omitted.",
          "zh": "返回栈层级 `level` 中第 `index` 个寄存器的值；省略 `index` 时返回整帧寄存器表。"
        },
        {
          "name": "debug.setstack",
          "sig": "<void> debug.setstack(<number> level, <number> index, <any> value)",
          "aliases": [
            "setstack"
          ],
          "en": "Writes `value` to stack register `index` at stack frame `level`.",
          "zh": "将栈层级 `level` 的第 `index` 个寄存器修改为 `value`。"
        },
        {
          "name": "debug.getlocal",
          "sig": "<string?, any> debug.getlocal(<number> level, <number> index)",
          "aliases": [
            "getlocal",
            "setlocal",
            "debug.setlocal"
          ],
          "en": "Reads or writes local variable slots at stack frame `level`.",
          "zh": "读取或写入调用栈层级 `level` 中的局部变量槽位。"
        },
        {
          "name": "debug.isvalidlevel",
          "sig": "<boolean> debug.isvalidlevel(<number> level)",
          "aliases": [
            "debug.getcallstack"
          ],
          "en": "Returns whether `level` refers to an active stack frame.",
          "zh": "检查 `level` 是否为当前线程的有效调用栈深度。"
        },
        {
          "name": "getfunctionbytecode",
          "sig": "<string> getfunctionbytecode(<function> func)",
          "aliases": [
            "dumpbytecode"
          ],
          "en": "Serializes the Luau prototype of `func` into raw bytecode.",
          "zh": "将 Luau 函数 `func` 的原型序列化为原始字节码字符串。"
        },
        {
          "name": "getfunctionhash",
          "sig": "<string> getfunctionhash(<function> func)",
          "aliases": [],
          "en": "Returns the SHA-384 hex digest of `func`'s bytecode instructions and constants.",
          "zh": "计算并返回 Luau 函数字节码与常量结构的 SHA-384 十六进制哈希。"
        },
        {
          "name": "getobjectreferences",
          "sig": "<table<any>> getobjectreferences(<any> target)",
          "aliases": [
            "getfunctionreferences",
            "closureaddress",
            "getclosureinfo"
          ],
          "en": "Returns live GC tables and closures holding a direct reference to `target`.",
          "zh": "扫描并返回 GC 中所有直接引用 `target` 的存活表与闭包。"
        }
      ]
    },
    {
      "slug": "scripts",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Scripts",
        "zh": "脚本与反编译"
      },
      "lead": {
        "en": "Functions for script environments, bytecode extraction, and Luau decompilation.",
        "zh": "用于提取脚本环境、字节码、线程以及反编译源码的函数。"
      },
      "entries": [
        {
          "name": "decompile",
          "sig": "<string> decompile(<LocalScript | ModuleScript | function | string> target)",
          "aliases": [],
          "en": "Decompiles a script instance, Luau closure, or bytecode string into readable Luau source.",
          "zh": "将脚本实例、Luau 函数或字节码字符串反编译为可读的 Luau 源码。"
        },
        {
          "name": "getscriptbytecode",
          "sig": "<string> getscriptbytecode(<LocalScript | ModuleScript> script)",
          "aliases": [
            "dumpstring"
          ],
          "en": "Returns the decompressed raw Luau bytecode of `script`.",
          "zh": "提取并返回目标脚本解压后的原始 Luau 字节码。"
        },
        {
          "name": "getscriptclosure",
          "sig": "<function> getscriptclosure(<LocalScript | ModuleScript> script)",
          "aliases": [
            "getscriptfunction"
          ],
          "en": "Loads the bytecode of `script` into a callable Luau closure without executing it.",
          "zh": "加载 `script` 的字节码并返回对应的可调用函数（不自动执行）。"
        },
        {
          "name": "getscripthash",
          "sig": "<string> getscripthash(<LocalScript | ModuleScript> script)",
          "aliases": [],
          "en": "Returns the SHA-384 hex hash of `script`'s bytecode.",
          "zh": "返回目标脚本字节码的 SHA-384 十六进制哈希值。"
        },
        {
          "name": "getsenv",
          "sig": "<table<string, any>> getsenv(<LocalScript | ModuleScript> script)",
          "aliases": [
            "getmenv"
          ],
          "en": "Returns the global environment table of a running `script` or loaded `ModuleScript`.",
          "zh": "返回运行中脚本或已加载 `ModuleScript` 的环境表。"
        },
        {
          "name": "getcallingscript",
          "sig": "<BaseScript?> getcallingscript()",
          "aliases": [],
          "en": "Returns the Roblox script instance responsible for the current call stack.",
          "zh": "返回发起当前调用的 Roblox 脚本实例。"
        },
        {
          "name": "getrunningscripts",
          "sig": "<table<LocalScript | ModuleScript>> getrunningscripts()",
          "aliases": [
            "getscripts",
            "getmodules",
            "getloadedmodules"
          ],
          "en": "Returns a list of scripts currently associated with an active Luau thread.",
          "zh": "返回当前拥有活跃线程的所有脚本列表。"
        },
        {
          "name": "getscriptfromthread",
          "sig": "<BaseScript?> getscriptfromthread(<thread> co)",
          "aliases": [
            "getthreadscript",
            "getscriptthread",
            "getallthreads"
          ],
          "en": "Returns the script instance bound to thread `co`.",
          "zh": "返回与指定协程 `co` 关联的脚本实例。"
        }
      ]
    },
    {
      "slug": "instances",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Instances & Reflection",
        "zh": "实例、缓存与反射"
      },
      "lead": {
        "en": "Instance lookup, userdata reference caching, hidden property reflection, and world interaction.",
        "zh": "实例查询、引用缓存控制、隐藏属性读写与场景交互函数。"
      },
      "entries": [
        {
          "name": "gethui",
          "sig": "<Instance> gethui()",
          "aliases": [
            "get_hidden_gui"
          ],
          "en": "Returns a hidden GUI container isolated from standard game hierarchy enumeration.",
          "zh": "返回独立于常规游戏层级遍历之外的隐藏 GUI 容器。"
        },
        {
          "name": "cloneref",
          "sig": "<Instance> cloneref(<Instance> object)",
          "aliases": [
            "clonereference"
          ],
          "en": "Returns a new userdata reference pointing to `object` such that `rawequal(object, copy)` is `false`.",
          "zh": "创建指向同一底层引擎实例的新 userdata 引用（与原引用 `==` 为 `false`）。"
        },
        {
          "name": "compareinstances",
          "sig": "<boolean> compareinstances(<Instance> a, <Instance> b)",
          "aliases": [],
          "en": "Returns whether `a` and `b` point to the same underlying Roblox `Instance`.",
          "zh": "判断两个实例引用（含 `cloneref` 副本）是否指向同一个底层 `Instance`。"
        },
        {
          "name": "cache.invalidate",
          "sig": "<void> cache.invalidate(<Instance> object)",
          "aliases": [
            "cache.iscached",
            "cache.replace",
            "cache.validate"
          ],
          "en": "Manages entries in the Luau Instance bridge cache (`invalidate`, `iscached`, `replace`, `validate`).",
          "zh": "管理 Luau 实例桥接缓存（含 `invalidate`、`iscached`、`replace`、`validate`）。"
        },
        {
          "name": "getinstances",
          "sig": "<table<Instance>> getinstances()",
          "aliases": [
            "getnilinstances",
            "getinstancesbyclass"
          ],
          "en": "Returns all live `Instance` objects in memory. `getnilinstances()` returns only instances whose `Parent` is `nil`.",
          "zh": "返回内存中所有存活的 `Instance`；`getnilinstances()` 仅返回 `Parent` 为 `nil` 的实例。"
        },
        {
          "name": "getcustomasset",
          "sig": "<string> getcustomasset(<string> path, <boolean?> noCache)",
          "aliases": [
            "getsynasset",
            "writecustomasset"
          ],
          "en": "Registers a workspace file and returns a `rbxasset://` content URI usable by GUI and Sound objects.",
          "zh": "将 `workspace` 内的本地文件映射为可供图片或音频组件加载的 `rbxasset://` 资源地址。"
        },
        {
          "name": "gethiddenproperty",
          "sig": "<any, boolean> gethiddenproperty(<Instance> object, <string> property)",
          "aliases": [],
          "en": "Reads the value of `property` on `object` regardless of scriptability, returning the value and whether the property is hidden.",
          "zh": "读取 `object` 上的非公开/隐藏属性 `property`，返回属性值及该属性是否为隐藏属性。"
        },
        {
          "name": "sethiddenproperty",
          "sig": "<boolean> sethiddenproperty(<Instance> object, <string> property, <any> value)",
          "aliases": [],
          "en": "Writes `value` to non-scriptable or hidden `property` on `object`, returning whether the property was hidden.",
          "zh": "向 `object` 的非公开/隐藏属性 `property` 写入 `value`。"
        },
        {
          "name": "isscriptable",
          "sig": "<boolean?> isscriptable(<Instance> object, <string> property)",
          "aliases": [
            "setscriptable",
            "getproperties",
            "gethiddenproperties"
          ],
          "en": "Queries or modifies the scriptable flag on `object`'s `property` descriptor.",
          "zh": "查询或通过 `setscriptable` 修改属性描述符的可脚本化标志。"
        },
        {
          "name": "getcallbackvalue",
          "sig": "<function?> getcallbackvalue(<Instance> object, <string> property)",
          "aliases": [
            "getcallbackmember",
            "setcallbackvalue"
          ],
          "en": "Returns the callback assigned to write-only callback properties such as `RemoteFunction.OnClientInvoke` or `BindableFunction.OnInvoke`.",
          "zh": "读取赋值给 `OnClientInvoke`、`OnInvoke` 等只写回调属性的函数。"
        },
        {
          "name": "firetouchinterest",
          "sig": "<void> firetouchinterest(<BasePart> partA, <BasePart> partB, <number | boolean> toggle)",
          "aliases": [],
          "en": "Simulates a physics touch event between `partA` and `partB` (`0` / `true` begins touch, `1` / `false` ends touch).",
          "zh": "模拟两个 `BasePart` 之间的碰撞接触事件。"
        },
        {
          "name": "fireproximityprompt",
          "sig": "<void> fireproximityprompt(<ProximityPrompt> prompt, <number?> amount, <boolean?> skip)",
          "aliases": [
            "getproximitypromptduration",
            "setproximitypromptduration"
          ],
          "en": "Triggers `prompt` immediately without holding down the interaction key.",
          "zh": "直接触发指定的 `ProximityPrompt` 交互提示。"
        },
        {
          "name": "fireclickdetector",
          "sig": "<void> fireclickdetector(<ClickDetector> detector, <number?> distance, <string?> event)",
          "aliases": [],
          "en": "Fires `detector` (`MouseClick`, `RightMouseClick`, `MouseHoverEnter`, or `MouseHoverLeave`).",
          "zh": "触发指定的 `ClickDetector` 点击或悬停事件。"
        },
        {
          "name": "isnetworkowner",
          "sig": "<boolean> isnetworkowner(<BasePart> part)",
          "aliases": [
            "setsimulationradius",
            "getsimulationradius"
          ],
          "en": "Returns whether the local player currently owns physics simulation for `part`.",
          "zh": "返回本地客户端当前是否拥有 `part` 的物理网络所有权。"
        }
      ]
    },
    {
      "slug": "signals",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Signals & Actors",
        "zh": "信号与 Actor"
      },
      "lead": {
        "en": "RBXScriptSignal connection enumeration, signal firing/replication, and parallel Luau Actor execution.",
        "zh": "信号连接枚举、本地触发、服务端信号复制及并行 Actor 虚拟机执行接口。"
      },
      "entries": [
        {
          "name": "getconnections",
          "sig": "<table<Connection>> getconnections(<RBXScriptSignal> signal)",
          "aliases": [
            "getconnection",
            "disableconnection",
            "enableconnection",
            "isconnectionenabled"
          ],
          "en": "Returns connection objects bound to `signal`. Each entry exposes `Function`, `State`, `Enabled`, `ForeignState`, `LuaConnection`, `Thread`, `:Fire(...)`, `:Defer(...)`, `:Disable()`, `:Enable()`, and `:Disconnect()`.",
          "zh": "返回绑定在 `signal` 上的所有连接对象列表，支持读取 `Function` / `Thread` 及调用 `:Fire(...)`、`:Disable()`、`:Enable()`、`:Disconnect()`。"
        },
        {
          "name": "firesignal",
          "sig": "<void> firesignal(<RBXScriptSignal> signal, <...any> ...)",
          "aliases": [],
          "en": "Invokes all enabled Luau connections bound to `signal` with the supplied arguments.",
          "zh": "以给定参数调用 `signal` 上所有已启用的连接回调。"
        },
        {
          "name": "replicatesignal",
          "sig": "<void> replicatesignal(<RBXScriptSignal> signal, <...any> ...)",
          "aliases": [
            "cansignalreplicate",
            "getsignalarguments",
            "getsignalargumentsinfo",
            "getsignalwhitelist"
          ],
          "en": "Fires a replicable engine signal and replicates the event to the server.",
          "zh": "触发支持网络同步的底层引擎信号并向服务端发送复制事件。"
        },
        {
          "name": "getactors",
          "sig": "<table<Actor>> getactors()",
          "aliases": [
            "get_actors",
            "getdeletedactors",
            "getactorthreads",
            "getcurrentactor",
            "isparallel"
          ],
          "en": "Returns all `Actor` instances in the game.",
          "zh": "返回当前游戏中的所有 `Actor` 实例列表。"
        },
        {
          "name": "run_on_actor",
          "sig": "<void> run_on_actor(<Actor> actor, <string> script, <...any> ...)",
          "aliases": [
            "runonactor",
            "run_on_thread",
            "runonthread"
          ],
          "en": "Compiles and executes `script` on the parallel Luau state owned by `actor`.",
          "zh": "在目标 `actor` 所属的并行 Luau 虚拟机中编译并运行 `script`。"
        },
        {
          "name": "create_comm_channel",
          "sig": "<number, BindableEvent> create_comm_channel()",
          "aliases": [
            "createcommchannel",
            "get_comm_channel",
            "getcommchannel"
          ],
          "en": "Creates a cross-VM communication channel accessible between the main state and Actor states via channel ID.",
          "zh": "创建用于主 VM 与并行 Actor VM 之间收发数据的通信通道，返回通道 ID 与事件对象。"
        }
      ]
    },
    {
      "slug": "filesystem",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Filesystem & Dialogs",
        "zh": "文件系统与对话框"
      },
      "lead": {
        "en": "Sandboxed `workspace/` file I/O, async file operations, directory watching, and native file pickers.",
        "zh": "受限于 `workspace/` 目录的文件读写、异步 IO、目录变更监听与系统文件选择框。"
      },
      "entries": [
        {
          "name": "readfile",
          "sig": "<string> readfile(<string> path)",
          "aliases": [
            "getfilecontents",
            "readfileasync"
          ],
          "en": "Reads and returns the contents of `path`. `readfileasync` performs the read on a worker thread and yields.",
          "zh": "读取并返回文件 `path` 的内容；`readfileasync` 在后台线程异步读取并让出协程。"
        },
        {
          "name": "writefile",
          "sig": "<void> writefile(<string> path, <string> content)",
          "aliases": [
            "setfilecontents",
            "writefileasync"
          ],
          "en": "Writes `content` to `path`, creating parent folders if needed.",
          "zh": "将 `content` 写入 `path`（必要时自动创建父目录）。"
        },
        {
          "name": "appendfile",
          "sig": "<void> appendfile(<string> path, <string> content)",
          "aliases": [
            "appendfileasync"
          ],
          "en": "Appends `content` to the end of `path`.",
          "zh": "在文件 `path` 末尾追加内容 `content`。"
        },
        {
          "name": "loadfile",
          "sig": "<function?, string?> loadfile(<string> path, <string?> chunkname)",
          "aliases": [
            "loadfileasync"
          ],
          "en": "Compiles the Luau file at `path` and returns the resulting function.",
          "zh": "读取并编译 `path` 处的脚本文件，返回可调用函数。"
        },
        {
          "name": "listfiles",
          "sig": "<table<string>> listfiles(<string?> folder)",
          "aliases": [],
          "en": "Returns an array of paths inside `folder` (defaults to workspace root).",
          "zh": "列出 `folder` 目录下的所有子路径（省略时默认列出 `workspace` 根目录）。"
        },
        {
          "name": "isfile / isfolder",
          "sig": "<boolean> isfile(<string> path)",
          "aliases": [
            "isfolder",
            "makefolder",
            "delfile",
            "delfolder",
            "renamefile",
            "movefile",
            "getfilesize",
            "getfileextension"
          ],
          "en": "Checks existence and manages files and directories inside `workspace/`.",
          "zh": "检查路径类型并对 `workspace/` 内的文件与文件夹执行创建、删除、重命名与大小查询。"
        },
        {
          "name": "DirectoryWatcher.new",
          "sig": "<DirectoryWatcher> DirectoryWatcher.new(<string?> path)",
          "aliases": [],
          "en": "Watches `path` for file changes. Exposes `OnChanged`, `OnCreated`, `OnDeleted`, `OnRenamed` signals and `:Destroy()`.",
          "zh": "监听指定子目录的文件变动，提供 `OnChanged`、`OnCreated`、`OnDeleted`、`OnRenamed` 事件与 `:Destroy()` 方法。"
        },
        {
          "name": "openfiledialog",
          "sig": "<FileDialogItem?> openfiledialog(<table?> options)",
          "aliases": [
            "openfilesdialog",
            "openfolderdialog",
            "savefiledialog"
          ],
          "en": "Opens a native Windows file or folder dialog and returns a handle (`:GetName()`, `:Read()`, `:Write(data)`, `:Append(data)`, `:List()`, `:Delete()`).",
          "zh": "打开原生 Windows 文件/文件夹对话框并返回操作句柄（支持 `:GetName()`、`:Read()`、`:Write(data)`、`:List()`、`:Delete()`）。"
        },
        {
          "name": "saveinstance",
          "sig": "<void> saveinstance(<Instance | table?> target, <string | table?> options)",
          "aliases": [],
          "en": "Serializes the place or a specific `Instance` subtree to `.rbxl` / `.rbxm` in `workspace/`.",
          "zh": "将当前场景或指定 `Instance` 子树保存为 `.rbxl` / `.rbxm` 文件。"
        }
      ]
    },
    {
      "slug": "network",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Network, WebSocket & RakNet",
        "zh": "HTTP、WebSocket 与 RakNet"
      },
      "lead": {
        "en": "HTTP client requests, WebSocket connections, and low-level RakNet packet hooks.",
        "zh": "HTTP 客户端请求、WebSocket 长连接及底层 RakNet 网络包拦截接口。"
      },
      "entries": [
        {
          "name": "request",
          "sig": "<HttpResponse> request(<HttpRequest> options)",
          "aliases": [
            "http_request",
            "http.request",
            "syn.request"
          ],
          "en": "Sends an asynchronous HTTP request (`Url`, `Method`, `Headers`, `Body`, `Cookies`) and returns `{ Success, StatusCode, StatusMessage, Headers, Body }`.",
          "zh": "发送异步 HTTP 请求（支持 `Url`、`Method`、`Headers`、`Body`、`Cookies`），返回 `{ Success, StatusCode, StatusMessage, Headers, Body }`。"
        },
        {
          "name": "game:HttpGet",
          "sig": "<string> game:HttpGet(<string> url, <boolean?> cache)",
          "aliases": [
            "httpget",
            "HttpGetAsync",
            "httppost",
            "game:GetObjects",
            "getobjects"
          ],
          "en": "Performs a GET request to `url` and returns the response body.",
          "zh": "向 `url` 发起异步 GET 请求并返回响应正文字符串。"
        },
        {
          "name": "WebSocket.connect",
          "sig": "<WebSocketClient> WebSocket.connect(<string> url)",
          "aliases": [
            "websocket.connect",
            "syn.websocket.connect"
          ],
          "en": "Opens a `ws://` or `wss://` connection. Exposes `:Send(msg)`, `:Close()`, `OnMessage`, and `OnClose`.",
          "zh": "建立 `ws://` 或 `wss://` 连接，返回的对象提供 `:Send(msg)`、`:Close()` 方法以及 `OnMessage`、`OnClose` 信号。"
        },
        {
          "name": "raknet.add_send_hook",
          "sig": "<number> raknet.add_send_hook(<function> callback)",
          "aliases": [
            "raknet.remove_send_hook",
            "raknet.add_receive_hook",
            "raknet.remove_receive_hook"
          ],
          "en": "Registers a callback `fn(packet)` invoked on outgoing or incoming RakNet packets. Each `RakNetPacket` exposes `PacketId`, `Data`, `Size`, `:SetData(bytes)`, and `:Block()`.",
          "zh": "注册收发包回调 `fn(packet)`，回调中的 `RakNetPacket` 提供 `PacketId`、`Data`、`Size` 属性及 `:SetData(bytes)`、`:Block()` 方法。",
          "example": "if raknet.is_enabled() then\n    local id = raknet.add_send_hook(function(pkt)\n        print(pkt.PacketId, pkt.Size)\n    end)\n    task.delay(5, function() raknet.remove_send_hook(id) end)\nend"
        },
        {
          "name": "raknet.send",
          "sig": "<void> raknet.send(<number | string> packet, <string?> payload)",
          "aliases": [
            "raknet.receive",
            "raknet.block_packet",
            "raknet.unblock_packet",
            "raknet.clear_blocks",
            "raknet.get_packet_name",
            "raknet.is_enabled"
          ],
          "en": "Sends or locally injects raw RakNet packets and manages packet ID filters.",
          "zh": "发送或本地注入原始 RakNet 数据包，以及按 Packet ID 屏蔽或解除屏蔽指定包类型。"
        }
      ]
    },
    {
      "slug": "crypt",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Cryptography & Compression",
        "zh": "加密、编码与压缩"
      },
      "lead": {
        "en": "AES encryption, cryptographic hashing, HMAC, key derivation, Base64, LZ4, and Zstandard.",
        "zh": "对称加解密、哈希摘要、HMAC、密钥派生、Base64 编码及 LZ4 / Zstandard 压缩。"
      },
      "entries": [
        {
          "name": "crypt.encrypt",
          "sig": "<string, string> crypt.encrypt(<string> data, <string> key, <string?> iv, <string?> mode)",
          "aliases": [
            "syn.crypt.encrypt"
          ],
          "en": "Encrypts `data` using AES (`CBC`, `ECB`, `CTR`, `GCM`, `CFB`, `CFB8`, `OFB`). Returns Base64-encoded ciphertext and IV.",
          "zh": "使用 AES（支持 `CBC`、`ECB`、`CTR`、`GCM`、`CFB`、`CFB8`、`OFB`）加密 `data`，返回 Base64 密文与 IV。"
        },
        {
          "name": "crypt.decrypt",
          "sig": "<string> crypt.decrypt(<string> ciphertext, <string> key, <string?> iv, <string?> mode)",
          "aliases": [
            "syn.crypt.decrypt"
          ],
          "en": "Decrypts Base64 `ciphertext` encrypted by `crypt.encrypt`.",
          "zh": "解密由 `crypt.encrypt` 生成的 Base64 密文。"
        },
        {
          "name": "crypt.hash",
          "sig": "<string> crypt.hash(<string> data, <string?> algorithm)",
          "aliases": [
            "crypt.digest",
            "crypt.hmac",
            "crypt.derive",
            "crypt.derivekey"
          ],
          "en": "Computes the hex digest of `data` (`sha1`, `sha256`, `sha384`, `sha512`, `sha3-224`, `sha3-256`, `sha3-384`, `sha3-512`, `md5`).",
          "zh": "计算 `data` 的十六进制哈希摘要（支持 `sha1`、`sha256`、`sha384`、`sha512`、`sha3-*`、`md5`）。"
        },
        {
          "name": "crypt.generatekey",
          "sig": "<string> crypt.generatekey(<number?> size)",
          "aliases": [
            "crypt.generatebytes",
            "crypt.random",
            "randomstring"
          ],
          "en": "Generates cryptographically random bytes (default 32 bytes, Base64-encoded).",
          "zh": "生成加密安全的随机密钥或指定长度的随机字节序列。"
        },
        {
          "name": "base64encode",
          "sig": "<string> base64encode(<string> data)",
          "aliases": [
            "base64_encode",
            "crypt.base64encode",
            "base64.encode",
            "base64decode",
            "base64_decode",
            "crypt.base64decode",
            "crypt.hex.encode",
            "crypt.hex.decode"
          ],
          "en": "Encodes or decodes Base64 and hexadecimal strings.",
          "zh": "对二进制字符串进行 Base64 或十六进制编码与解码。"
        },
        {
          "name": "lz4compress",
          "sig": "<string> lz4compress(<string> data)",
          "aliases": [
            "lz4_compress",
            "lz4decompress",
            "lz4_decompress"
          ],
          "en": "Compresses or decompresses `data` using LZ4.",
          "zh": "使用 LZ4 算法压缩或解压数据。"
        },
        {
          "name": "zstdcompress",
          "sig": "<string> zstdcompress(<string> data, <number?> level)",
          "aliases": [
            "zstd_compress",
            "zstddecompress",
            "zstd_decompress"
          ],
          "en": "Compresses or decompresses `data` using RFC 8878 Zstandard.",
          "zh": "使用标准 Zstandard（RFC 8878）算法压缩或解压数据。"
        }
      ]
    },
    {
      "slug": "drawing",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Drawing",
        "zh": "Drawing 渲染库"
      },
      "lead": {
        "en": "Retained `Drawing.new` objects and immediate-mode `DrawingImmediate` primitives rendered via D3D11.",
        "zh": "基于 D3D11 渲染的 `Drawing.new` 保留对象与 `DrawingImmediate` 每帧绘制接口。"
      },
      "entries": [
        {
          "name": "Drawing.new",
          "sig": "<DrawingObject> Drawing.new(<string> type)",
          "aliases": [
            "Drawing.Fonts",
            "cleardrawcache",
            "isrenderobj",
            "getrenderproperty",
            "setrenderproperty"
          ],
          "en": "Creates a render object (`Line`, `Text`, `Image`, `Circle`, `Square`, `Quad`, `Triangle`). Call `:Remove()` or `:Destroy()` to dispose.",
          "zh": "创建指定类型的绘制对象（`Line`、`Text`、`Image`、`Circle`、`Square`、`Quad`、`Triangle`），通过 `:Remove()` 或 `:Destroy()` 销毁。"
        },
        {
          "name": "DrawingImmediate.GetPaint",
          "sig": "<Signal> DrawingImmediate.GetPaint(<number?> zIndex)",
          "aliases": [
            "DrawingImmediate.Line",
            "DrawingImmediate.Circle",
            "DrawingImmediate.FilledCircle",
            "DrawingImmediate.Rectangle",
            "DrawingImmediate.FilledRectangle",
            "DrawingImmediate.Triangle",
            "DrawingImmediate.Quad",
            "DrawingImmediate.Text",
            "DrawingImmediate.OutlinedText"
          ],
          "en": "Returns a per-frame paint signal invoked during D3D11 Present for stateless immediate-mode rendering.",
          "zh": "返回每帧渲染时触发的绘制信号，可在回调中直接调用 `Line`、`FilledRectangle`、`OutlinedText` 等立即绘制函数。",
          "example": "local conn = DrawingImmediate.GetPaint(0):Connect(function()\n    DrawingImmediate.OutlinedText(Vector2.new(24, 24), DrawingImmediate.Fonts.Plex, 15, Color3.new(1, 1, 1), 1, \"Hasl\", false, Color3.new(0, 0, 0), 1)\nend)"
        }
      ]
    },
    {
      "slug": "miscellaneous",
      "group": "Environment",
      "group_zh": "执行环境",
      "title": {
        "en": "Input, Console & Misc",
        "zh": "输入、控制台与杂项"
      },
      "lead": {
        "en": "Keyboard/mouse input simulation, external debug console, regex, FastFlags, UI protection, and compatibility layers.",
        "zh": "键鼠模拟、独立调试控制台、正则表达式、FastFlag 读写、GUI 保护与兼容层。"
      },
      "entries": [
        {
          "name": "mouse1click",
          "sig": "<void> mouse1click()",
          "aliases": [
            "mouse1press",
            "mouse1release",
            "mouse2click",
            "mouse2press",
            "mouse2release",
            "mousemoveabs",
            "mousemoverel",
            "mousescroll"
          ],
          "en": "Simulates mouse clicks, movement, and wheel scrolling when the Roblox window is active.",
          "zh": "模拟鼠标左/右键点击、绝对/相对移动及滚轮滚动。"
        },
        {
          "name": "keypress",
          "sig": "<void> keypress(<number | string | Enum.KeyCode> key)",
          "aliases": [
            "keydown",
            "keyrelease",
            "keyup",
            "keyclick",
            "keytap"
          ],
          "en": "Simulates key presses and releases using virtual-key codes, key names, or `Enum.KeyCode`.",
          "zh": "支持通过虚拟键码、键名字符串或 `Enum.KeyCode` 模拟键盘按下、抬起与点击。"
        },
        {
          "name": "rconsoleprint",
          "sig": "<void> rconsoleprint(<string> text)",
          "aliases": [
            "rconsolecreate",
            "rconsoledestroy",
            "rconsoleclear",
            "rconsoleinfo",
            "rconsolewarn",
            "rconsoleerr",
            "rconsoleinput",
            "rconsolesettitle",
            "printconsole"
          ],
          "en": "Creates and writes formatted text to an external console window.",
          "zh": "创建外部控制台窗口并输出文本或读取用户输入。"
        },
        {
          "name": "MessageBox.new",
          "sig": "<Dialog> MessageBox.new(<table> options)",
          "aliases": [
            "messagebox",
            "MessageBox.Icons"
          ],
          "en": "Creates a native Windows task dialog (`Title`, `Text`, `Buttons`, `Icon`, `Yield`) and returns the clicked button via `:Show()`.",
          "zh": "创建原生 Windows 对话框（支持自定义按钮组、图标与协程等待），调用 `:Show()` 返回所选按钮。"
        },
        {
          "name": "Regex.new",
          "sig": "<Regex> Regex.new(<string> pattern)",
          "aliases": [
            "Regex.Escape"
          ],
          "en": "Compiles an ECMAScript regular expression supporting `:Match(str)`, `:Matches(str)`, and `:Replace(str, repl)`.",
          "zh": "编译正则表达式对象，支持 `:Match(str)`、`:Matches(str)` 与 `:Replace(str, repl)`。"
        },
        {
          "name": "getfflag / setfflag",
          "sig": "<any> getfflag(<string> name)",
          "aliases": [
            "getfastflag",
            "setfflag",
            "setfastflag",
            "getfflagtype"
          ],
          "en": "Reads or modifies a Roblox engine FastFlag in memory.",
          "zh": "读取或修改进程内存中的引擎 FastFlag 值。"
        },
        {
          "name": "protect_gui",
          "sig": "<void> protect_gui(<Instance> instance)",
          "aliases": [
            "syn.protect_gui",
            "unprotect_gui",
            "is_protected_gui",
            "protectinstance",
            "unprotectinstance",
            "issecuredinstance",
            "createsecurefolder"
          ],
          "en": "Hides `instance` and its descendants from game script hierarchy queries (`GetChildren`, `GetDescendants`, `FindFirstChild`, indexing).",
          "zh": "对游戏脚本隐藏 `instance` 及其子对象（过滤 `GetChildren`、`GetDescendants`、`FindFirstChild` 与名称索引）。"
        },
        {
          "name": "setclipboard / setfpscap",
          "sig": "<void> setclipboard(<string> text)",
          "aliases": [
            "toclipboard",
            "getclipboard",
            "setfpscap",
            "getfpscap",
            "isrbxactive",
            "gethwid",
            "getrendersteppedlist",
            "bit"
          ],
          "en": "Clipboard access, framerate cap control, window focus check, hardware ID, RenderStep list, and the 32-bit `bit.*` library.",
          "zh": "系统剪贴板读写、帧率上限控制、窗口焦点检测、硬件标识、RenderStep 查询及 32 位 `bit.*` 位运算库。"
        }
      ]
    },
    {
      "slug": "hasl-sandbox",
      "group": "Hasl Libraries",
      "group_zh": "Hasl 库",
      "title": {
        "en": "hasl_sandbox",
        "zh": "hasl_sandbox"
      },
      "lead": {
        "en": "Tracks threads, connections, hooks, instances, and property changes per script, with optional 8-bit permission enforcement and full state rollback.",
        "zh": "按脚本 ID 记录线程、信号连接、Hook、创建实例与属性修改，支持 8 位权限控制、暂停恢复与状态还原。"
      },
      "hasPermCalc": true,
      "entries": [
        {
          "name": "hasl_sandbox.list",
          "sig": "<table<ScriptEntry>> hasl_sandbox.list()",
          "aliases": [
            "hasl_sandbox.current_id",
            "hasl_sandbox.clear_finished"
          ],
          "en": "Returns tracked script sessions (`id`, `name`, `state`, `perms`, `is_strict`, `threads`, `connections`, `hooks`, `instances`, `props`, `blocked_count`).",
          "zh": "返回已记录的脚本列表（含 `id`、`name`、`state`、`perms`、资源计数及拦截次数）。"
        },
        {
          "name": "hasl_sandbox.stop_and_rollback",
          "sig": "<RollbackStats> hasl_sandbox.stop_and_rollback(<number> scriptId)",
          "aliases": [
            "hasl_sandbox.force_kill"
          ],
          "en": "Stops `scriptId` and reverts its threads, connections, hooks, modified properties, globals, and created instances in reverse order.",
          "zh": "终止 `scriptId` 并按逆序清理其创建的线程、连接、Hook、实例及修改过的属性与全局变量。",
          "example": "local stats = hasl_sandbox.stop_and_rollback(3)\nprint(stats.threads, stats.connections, stats.hooks, stats.instances)"
        },
        {
          "name": "hasl_sandbox.pause / resume",
          "sig": "<boolean> hasl_sandbox.pause(<number> scriptId)",
          "aliases": [
            "hasl_sandbox.resume"
          ],
          "en": "Suspends or resumes threads and signal callbacks owned by `scriptId`.",
          "zh": "暂停或恢复 `scriptId` 名下的所有线程与信号回调。"
        },
        {
          "name": "hasl_sandbox.set_strict_mode",
          "sig": "<void> hasl_sandbox.set_strict_mode(<boolean> enabled)",
          "aliases": [
            "hasl_sandbox.is_strict_mode"
          ],
          "en": "Enables or disables isolated global tables (`_G` / `getgenv()`) and permission bitmask checks for newly executed scripts.",
          "zh": "为后续执行的脚本开启或关闭隔离全局表及权限掩码检查。"
        },
        {
          "name": "hasl_sandbox.set_permissions",
          "sig": "<boolean> hasl_sandbox.set_permissions(<number> scriptId, <number> mask)",
          "aliases": [
            "hasl_sandbox.get_permissions",
            "hasl_sandbox.set_default_perms",
            "hasl_sandbox.get_default_perms"
          ],
          "en": "Reads or updates the 8-bit permission bitmask for a running script or default policy.",
          "zh": "读取或更新指定脚本（或全局默认）的 8 位权限掩码。"
        },
        {
          "name": "hasl_sandbox.blocked_events",
          "sig": "<table<BlockedEvent>> hasl_sandbox.blocked_events(<number?> scriptId)",
          "aliases": [
            "hasl_sandbox.unlock_live",
            "hasl_sandbox.promote_to_live"
          ],
          "en": "Returns permission calls blocked under strict mode (`id`, `perm`, `perm_name`, `detail`). `unlock_live(sid)` grants `255` (`PermAll`) to a running script.",
          "zh": "返回严格模式下被拒绝的操作记录；`unlock_live(sid)` 可将运行中脚本的权限直接提升为 `255`。"
        }
      ]
    },
    {
      "slug": "hasl-debug",
      "group": "Hasl Libraries",
      "group_zh": "Hasl 库",
      "title": {
        "en": "hasl_debug",
        "zh": "hasl_debug"
      },
      "lead": {
        "en": "Source-level breakpoint debugger (`F5` Continue, `F10` Step Over, `F11` Step Into, `Shift+F11` Step Out) and live breakpoint hooks for Roblox scripts.",
        "zh": "支持自写脚本单步断点调试（快捷键 `F5` / `F10` / `F11` / `Shift+F11`）及游戏脚本闭包断点挂接。"
      },
      "entries": [
        {
          "name": "hasl_debug.set_bp",
          "sig": "<number> hasl_debug.set_bp(<string | Instance> target, <number> line, <string?> expr, <boolean?> isLogpoint)",
          "aliases": [
            "hasl_debug.clear_bps",
            "hasl_debug.list_bps",
            "hasl_debug.mute_bps",
            "hasl_debug.break_on_error"
          ],
          "en": "Adds a line breakpoint, conditional breakpoint (`expr`), or non-pausing `{var}` interpolated logpoint (`isLogpoint = true`).",
          "zh": "在目标 chunk 的 `line` 行设置普通断点、条件断点（传入条件表达式 `expr`）或 `{var}` 插值日志断点（`isLogpoint = true`）。"
        },
        {
          "name": "hasl_debug.run",
          "sig": "<boolean, string?> hasl_debug.run(<string> source, <string?> chunkname)",
          "aliases": [],
          "en": "Compiles `source` with line-hook instrumentation and executes it under the debugger.",
          "zh": "以带行号调试钩子的方式编译并运行 `source`。",
          "example": "hasl_debug.set_bp(\"@test\", 3, \"i == 2\")\nhasl_debug.run(\"for i = 1, 4 do\\n  local x = i * 2\\n  print(x)\\nend\", \"@test\")"
        },
        {
          "name": "hasl_debug.state",
          "sig": "<DebuggerState> hasl_debug.state()",
          "aliases": [
            "hasl_debug.continue",
            "hasl_debug.step_over",
            "hasl_debug.step_into",
            "hasl_debug.step_out",
            "hasl_debug.pause",
            "hasl_debug.stop"
          ],
          "en": "Returns current pause status, active line, call frames, locals, and upvalues, paired with stepping controls.",
          "zh": "返回当前暂停状态、行号、调用栈帧、局部变量与 Upvalue，配合 `continue` / `step_over` / `step_into` / `step_out` 控制执行。"
        },
        {
          "name": "hasl_debug.repl",
          "sig": "<boolean, string> hasl_debug.repl(<string> expression, <number?> frame)",
          "aliases": [
            "hasl_debug.select_frame",
            "hasl_debug.set_local",
            "hasl_debug.set_upvalue"
          ],
          "en": "Evaluates `expression` or modifies local/upvalue slots within the paused stack frame.",
          "zh": "在当前暂停栈帧的作用域内求值表达式，或通过 `set_local` / `set_upvalue` 修改变量值。"
        },
        {
          "name": "hasl_debug.attach_game_script",
          "sig": "<number, number, string> hasl_debug.attach_game_script(<Instance | string> script, <number> line, <string?> expr, <boolean?> isLogpoint)",
          "aliases": [
            "hasl_debug.game_scripts",
            "hasl_debug.sync_game_bps",
            "hasl_debug.detach_game_bps"
          ],
          "en": "Hooks live closures belonging to a Roblox `LocalScript` or `ModuleScript`. Paused REPL exposes `arg1..argN`, `args`, named parameters, and `_U` upvalues.",
          "zh": "为正在运行的 Roblox `LocalScript` 或 `ModuleScript` 闭包挂载断点或日志点；命中时可在 REPL 中直接读取 `arg1..argN`、`args`、形参名与 `_U`。"
        }
      ]
    },
    {
      "slug": "hasl-devtools",
      "group": "Hasl Libraries",
      "group_zh": "Hasl 库",
      "title": {
        "en": "DevTools Libraries",
        "zh": "诊断与分析库"
      },
      "lead": {
        "en": "Lua interfaces for Hasl's watch expressions, profiler, state snapshots, hook ledger, CDN router, GC scanner, 3D probe, and script dumper.",
        "zh": "变量监视与写入断点、调用链性能采样、状态快照对比、Hook 账本、GitHub CDN 路由、GC 扫描、3D 射线探针与批量脚本导出的 Lua 接口。"
      },
      "entries": [
        {
          "name": "hasl_watch.set_bp",
          "sig": "<number?, string?> hasl_watch.set_bp(<string> targetExpr, <string?> keyFilter, <boolean?> pauseOnHit)",
          "aliases": [
            "hasl_watch.add",
            "hasl_watch.list",
            "hasl_watch.edit",
            "hasl_watch.clear",
            "hasl_watch.hits",
            "hasl_watch.clear_bps"
          ],
          "en": "Installs a `__newindex` write breakpoint on a table or `Instance` and records `{ target, key, old, new, stack }` in `hasl_watch.hits()`.",
          "zh": "在目标表或实例上设置 `__newindex` 写入断点，通过 `hasl_watch.hits()` 读取变更前后的值与触发调用栈。"
        },
        {
          "name": "hasl_profiler.start",
          "sig": "<void> hasl_profiler.start(<number?> durationMs)",
          "aliases": [
            "hasl_profiler.stop",
            "hasl_profiler.clear",
            "hasl_profiler.status",
            "hasl_profiler.events",
            "hasl_profiler.hotspots",
            "hasl_profiler.script_perf"
          ],
          "en": "Records microsecond execution times for Remote calls, Signals, and RenderSteps, and reports per-script frame budgets and leak counts.",
          "zh": "录制指定时长内的 Remote、Signal 与 RenderStep 调用耗时，通过 `hotspots()` 与 `script_perf()` 查看耗时排行及连接/线程数量。"
        },
        {
          "name": "hasl_snapshot.capture",
          "sig": "<number, number> hasl_snapshot.capture(<Instance | table | string> target, <string?> label)",
          "aliases": [
            "hasl_snapshot.diff",
            "hasl_snapshot.revert",
            "hasl_snapshot.list",
            "hasl_snapshot.clear"
          ],
          "en": "Captures all properties or table keys of `target`, computes diffs between two snapshots via `diff(a, b)`, and reverts individual keys via `revert(id, key)`.",
          "zh": "记录实例属性或表键值快照，使用 `diff(a, b)` 对比两次快照差异，并用 `revert(id, key)` 还原单个字段。"
        },
        {
          "name": "hasl_hooks.list",
          "sig": "<table<HookEntry>> hasl_hooks.list(<number?> scriptId)",
          "aliases": [
            "hasl_hooks.restore",
            "hasl_hooks.restore_script",
            "hasl_hooks.restore_all",
            "hasl_hooks.count",
            "hasl_hooks.session_epoch",
            "hasl_hooks.blocked_calls"
          ],
          "en": "Lists active function, metamethod, signal, proto, and OTH hooks, and restores individual hooks or an entire script's hooks in LIFO order.",
          "zh": "列出当前活跃的各类 Hook 记录，支持按单条 ID 或按脚本逆序恢复。"
        },
        {
          "name": "hasl_http.set_cdn_mode",
          "sig": "<void> hasl_http.set_cdn_mode(<string> mode)",
          "aliases": [
            "hasl_http.get_cdn_mode",
            "hasl_http.set_custom_mirror",
            "hasl_http.get_custom_mirror",
            "hasl_http.reset_cdn_health"
          ],
          "en": "Sets GitHub Raw/Release mirror routing (`\"auto\"`, `\"mirror_first\"`, `\"fallback_only\"`, or `\"direct\"`).",
          "zh": "设置 GitHub 请求的镜像回退模式（`\"auto\"`、`\"mirror_first\"`、`\"fallback_only\"` 或 `\"direct\"`）。"
        },
        {
          "name": "hasl_gc.scan",
          "sig": "<table<any>, string> hasl_gc.scan(<table> filter)",
          "aliases": [],
          "en": "Scans live GC `closures` or `tables` in C++ by `name`, `constant`, `upvalue`, `key`, `value`, and `limit`.",
          "zh": "按 `name`、`constant`、`upvalue`、`key`、`value` 与 `limit` 条件扫描内存中的闭包或表。"
        },
        {
          "name": "hasl_probe.enable",
          "sig": "<boolean> hasl_probe.enable(<boolean?> enabled)",
          "aliases": [
            "hasl_probe.freeze",
            "hasl_probe.status"
          ],
          "en": "Toggles the mouse 3D raycast inspector and returns `{ path, class_name, distance, cframe, vec3 }` via `status()`.",
          "zh": "开启或关闭鼠标 3D 射线拾取，通过 `status()` 读取当前指向实例的路径、类名、距离与坐标。"
        },
        {
          "name": "hasl_dumper.start",
          "sig": "<boolean, string?> hasl_dumper.start(<number?> placeId)",
          "aliases": [
            "hasl_dumper.cancel",
            "hasl_dumper.status"
          ],
          "en": "Decompiles and writes all game `LocalScript` and `ModuleScript` instances to disk on background threads.",
          "zh": "在后台线程批量反编译并按层级目录保存当前场景中的所有 `LocalScript` 与 `ModuleScript`。"
        }
      ]
    }
  ],
  "permissions": [
    {
      "bit": 1,
      "hex": "0x01",
      "name": "ReadScene",
      "en": "Read instances and properties",
      "zh": "读取场景实例与属性"
    },
    {
      "bit": 2,
      "hex": "0x02",
      "name": "WriteScene",
      "en": "Write instance properties",
      "zh": "修改场景实例属性"
    },
    {
      "bit": 4,
      "hex": "0x04",
      "name": "CreateInstances",
      "en": "Call Instance.new / Clone",
      "zh": "创建或克隆实例"
    },
    {
      "bit": 8,
      "hex": "0x08",
      "name": "CallRemotes",
      "en": "Fire/Invoke Remote objects",
      "zh": "调用 RemoteEvent / RemoteFunction"
    },
    {
      "bit": 16,
      "hex": "0x10",
      "name": "NetworkHttp",
      "en": "HTTP and WebSocket requests",
      "zh": "发起 HTTP 与 WebSocket 请求"
    },
    {
      "bit": 32,
      "hex": "0x20",
      "name": "Filesystem",
      "en": "Workspace file access",
      "zh": "读写 workspace 文件"
    },
    {
      "bit": 64,
      "hex": "0x40",
      "name": "Hooks",
      "en": "Install function/signal/proto hooks",
      "zh": "挂载函数、元方法或信号 Hook"
    },
    {
      "bit": 128,
      "hex": "0x80",
      "name": "WriteGlobals",
      "en": "Write to real _G / getgenv()",
      "zh": "写入共享 _G / getgenv()"
    }
  ]
};
