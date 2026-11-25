/* Python 设计模式 · 交互玩具原型（上篇：创建型 05-09 + 结构型 10-16） */
(function () {
  var T = window.DP_TOYS;
  if (!T) return;
  var esc = T.esc;

  /* ---------------- 05 工厂方法 ---------------- */
  T.register({
    id: "ch05", num: "05", cat: "create",
    title: "工厂方法 · 任务清单文档流水线",
    chapter: "part-02/05-factory-method.html",
    mission: "先切换三种文档类型观察固定流程如何调用子类工厂；再点「+ 客户要纯文本版」，对比“子类工厂”与“Python 传类参数”的类数量变化。",
    aha: "工厂方法让父类固定流程、子类决定创建哪种产品；但在 Python 里类本身可传递，自由组合维度时传参数比继承更轻。",
    render: function (root) {
      var tasks = [
        { name: "登录页改版", done: true },
        { name: "修复导出乱码", done: false },
        { name: "接入短信验证码", done: true }
      ];
      var state = { mode: "gof", doc: "weekly", fmt: "markdown", extraDemand: false };
      var DOCS = {
        weekly: { label: "周会纪要", defaultFmt: "markdown", onlyDone: false, cls: "WeeklyNotes" },
        client: { label: "客户进度报告", defaultFmt: "html", onlyDone: true, cls: "ClientReport" },
        release: { label: "发布说明", defaultFmt: "text", onlyDone: true, cls: "ReleaseNotes" }
      };
      function formatDoc(title, list, fmt) {
        if (fmt === "markdown") return "# " + title + "\n" + list.map(function (t) { return "- [" + (t.done ? "x" : " ") + "] " + t.name; }).join("\n");
        if (fmt === "html") return "<h1>" + title + "</h1>\n" + list.map(function (t) { return "<li>" + (t.done ? "✔" : "…") + " " + t.name + "</li>"; }).join("\n");
        return title + "\n========\n" + list.map(function (t) { return "* " + t.name; }).join("\n");
      }
      function draw() {
        var d = DOCS[state.doc];
        var fmt = state.mode === "gof" ? d.defaultFmt : state.fmt;
        var filtered = d.onlyDone ? tasks.filter(function (t) { return t.done; }) : tasks;
        var out = formatDoc(d.label, filtered, fmt);
        var classCount = state.mode === "gof" ? (state.extraDemand ? "6 个子类（开始组合爆炸！）" : "3 个子类") : "0 个子类（1 个函数 + 传渲染器类）";
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn' + (state.mode === "gof" ? " active" : "") + '" data-m="gof">GoF 工厂方法（子类定格式）</button>' +
            '<button class="toy-btn' + (state.mode === "py" ? " active" : "") + '" data-m="py">Python 写法（把类当参数传）</button>' +
            '<button class="toy-btn' + (state.extraDemand ? " danger" : "") + '" data-extra="1">' + (state.extraDemand ? "✓ 已加需求：客户也要纯文本/MD版" : "+ 新需求：客户也要纯文本版") + '</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<span class="toy-muted">选择文档：</span>' +
            Object.keys(DOCS).map(function (k) {
              return '<button class="toy-btn sm' + (state.doc === k ? " primary" : "") + '" data-doc="' + k + '">' + DOCS[k].label + '</button>';
            }).join("") +
            (state.mode === "py" ? '<span class="toy-muted" style="margin-left:8px">自由换渲染器：</span>' +
              [["markdown", "MarkdownRenderer"], ["html", "HtmlRenderer"], ["text", "PlainTextRenderer"]].map(function (f) {
                return '<button class="toy-btn sm' + (state.fmt === f[0] ? " ok" : "") + '" data-fmt="' + f[0] + '">' + f[1] + '</button>';
              }).join("") : "") +
          '</div>' +
          '<div class="toy-pipe">' +
            '<span class="toy-node lit">1. 写标题「' + d.label + '」</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node lit">2. 筛选(' + (d.onlyDone ? "仅已完成" : "全部") + ')</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node ok">3. ' + (state.mode === "gof" ? d.cls + ".create_renderer()" : "参数 make_renderer") + ' → ' + fmt + '</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node">4. 拼接输出</span>' +
          '</div>' +
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title"><span>生成结果</span><span class="toy-pill">' + fmt + '</span></div><div class="toy-mono">' + esc(out) + '</div></div>' +
            '<div class="toy-card ' + (state.extraDemand && state.mode === "gof" ? "bad" : "ok") + '">' +
              '<div class="toy-card-title"><span>结构成本</span><span class="toy-pill ' + (state.extraDemand && state.mode === "gof" ? "bad" : "ok") + '">' + classCount + '</span></div>' +
              '<div class="toy-muted">' +
                (state.mode === "gof"
                  ? (state.extraDemand
                    ? "⚠️ 客户报告既要 HTML 又要纯文本和 Markdown，只能狂写 ClientReportHtml、ClientReportText、ClientReportMd……两个独立维度被继承焊死了！"
                    : "父类 Document.build() 固定流程，子类 " + d.cls + " 只重写 create_renderer()。")
                  : "✅ 同一函数 build_document(title, items, make_renderer=...) 直接传入渲染器类，任意搭配都不用新建子类！") +
              '</div>' +
            '</div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; state.fmt = DOCS[state.doc].defaultFmt; draw(); }
        if (b.dataset.doc) { state.doc = b.dataset.doc; if (state.mode === "gof") state.fmt = DOCS[state.doc].defaultFmt; draw(); }
        if (b.dataset.fmt) { state.fmt = b.dataset.fmt; draw(); }
        if (b.dataset.extra) { state.extraDemand = !state.extraDemand; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 06 抽象工厂 ---------------- */
  T.register({
    id: "ch06", num: "06", cat: "create",
    title: "抽象工厂 · 图书馆还书提醒“三家族”",
    chapter: "part-02/06-abstract-factory.html",
    mission: "先在「散装开关模式」里故意把“演练发送器”和“正式记录器”混搭并点击运行，亲眼看正式提醒被吞掉的事故；再切到「抽象工厂家族锁」。",
    aha: "抽象工厂把必须配套切换的一组部件锁进同一个家族工厂，杜绝“只换一半”的隐蔽事故。",
    render: function (root) {
      var FAMILIES = {
        live: { name: "正式家族 LiveServices", sender: "FileSender (写 outbox.txt)", log: "FileSentLog (写 sent.json)" },
        dry: { name: "演练家族 DryRunServices", sender: "PrintSender (只打印屏幕)", log: "ReadOnlySentLog (只读不写回)" },
        mem: { name: "测试家族 MemoryServices", sender: "MemorySender (存内存)", log: "MemorySentLog (存内存)" }
      };
      var state = { mode: "loose", sender: "dry", log: "live", family: "dry", sentJson: [], outbox: [], screen: [], lastMsg: "" };
      function runOnce() {
        var s = state.mode === "factory" ? state.family : state.sender;
        var l = state.mode === "factory" ? state.family : state.log;
        var loans = ["王芳《城南旧事》", "李雷《活着》"];
        var newly = loans.filter(function (k) { return state.sentJson.indexOf(k) === -1; });
        if (!newly.length && l !== "mem") {
          state.lastMsg = "😱 0 条发送！因为 sent.json 里已经记着“发过了”——读者根本没收到真实短信！";
          draw(); return;
        }
        if (s === "live") state.outbox = state.outbox.concat(newly);
        if (s === "dry") state.screen = state.screen.concat(newly.map(function (x) { return "[演练] " + x; }));
        if (l === "live") state.sentJson = state.sentJson.concat(newly);
        if (s !== l) {
          state.lastMsg = s === "dry" && l === "live"
            ? "🚨 混搭事故！演练只打印了屏幕，却把借阅写进了正式 sent.json！现在再切正式运行试试看！"
            : "🚨 混搭事故！发送器和记录器来自不同家族，状态已错乱！";
        } else {
          state.lastMsg = "✅ 家族一致（" + FAMILIES[s].name + "）：本次处理 " + newly.length + " 条，系统状态完全自洽。";
        }
        draw();
      }
      function draw() {
        var s = state.mode === "factory" ? state.family : state.sender;
        var l = state.mode === "factory" ? state.family : state.log;
        var mismatch = s !== l;
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn' + (state.mode === "loose" ? " active" : "") + '" data-m="loose">散装开关模式（允许混搭）</button>' +
            '<button class="toy-btn' + (state.mode === "factory" ? " active" : "") + '" data-m="factory">抽象工厂模式（整套锁定）</button>' +
            '<button class="toy-btn sm" data-reset="1">重置文件状态</button>' +
          '</div>' +
          (state.mode === "loose"
            ? '<div class="toy-grid-2">' +
                '<div class="toy-card"><div class="toy-card-title">部件 1：发送器 Sender</div><div class="toy-row">' +
                  ["live", "dry", "mem"].map(function (k) { return '<button class="toy-btn sm' + (state.sender === k ? " primary" : "") + '" data-s="' + k + '">' + k + '</button>'; }).join("") +
                '</div><div class="toy-muted">' + FAMILIES[state.sender].sender + '</div></div>' +
                '<div class="toy-card"><div class="toy-card-title">部件 2：记录器 SentLog</div><div class="toy-row">' +
                  ["live", "dry", "mem"].map(function (k) { return '<button class="toy-btn sm' + (state.log === k ? " primary" : "") + '" data-l="' + k + '">' + k + '</button>'; }).join("") +
                '</div><div class="toy-muted">' + FAMILIES[state.log].log + '</div></div>' +
              '</div>'
            : '<div class="toy-card ok"><div class="toy-card-title">一键切换整套家族工厂（不可拆散）</div><div class="toy-row">' +
                ["live", "dry", "mem"].map(function (k) { return '<button class="toy-btn' + (state.family === k ? " primary" : "") + '" data-f="' + k + '">' + FAMILIES[k].name + '</button>'; }).join("") +
              '</div><div class="toy-muted">当前配套：' + FAMILIES[state.family].sender + '  +  ' + FAMILIES[state.family].log + '</div></div>') +
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-run="1">▶ 运行 send_reminders()</button>' +
            (mismatch ? '<span class="toy-pill bad">⚠️ 部件跨家族混搭！</span>' : '<span class="toy-pill ok">✓ 部件同属一个家族</span>') +
          '</div>' +
          (state.lastMsg ? '<div class="toy-alert ' + (state.lastMsg.indexOf("✅") === 0 ? "ok" : "bad") + '">' + esc(state.lastMsg) + '</div>' : "") +
          '<div class="toy-grid-3">' +
            '<div class="toy-card"><div class="toy-card-title">正式发件箱 outbox.txt</div><div class="toy-mono">' + esc(state.outbox.length ? state.outbox.join("\n") : "(空)") + '</div></div>' +
            '<div class="toy-card"><div class="toy-card-title">正式记录 sent.json</div><div class="toy-mono">' + esc(state.sentJson.length ? JSON.stringify(state.sentJson) : "[]") + '</div></div>' +
            '<div class="toy-card"><div class="toy-card-title">演练屏幕输出</div><div class="toy-mono">' + esc(state.screen.length ? state.screen.join("\n") : "(空)") + '</div></div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; draw(); }
        if (b.dataset.s) { state.sender = b.dataset.s; draw(); }
        if (b.dataset.l) { state.log = b.dataset.l; draw(); }
        if (b.dataset.f) { state.family = b.dataset.f; draw(); }
        if (b.dataset.run) runOnce();
        if (b.dataset.reset) { state.sentJson = []; state.outbox = []; state.screen = []; state.lastMsg = "已清空发件箱与记录。"; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 07 建造者 ---------------- */
  T.register({
    id: "ch07", num: "07", cat: "create",
    title: "建造者 · 租房搜索双表示同步工坊",
    chapter: "part-02/07-builder.html",
    mission: "勾选「近地铁」并切换排序，观察同一指挥者同步驱动 SQL 与中文说明；再点「💉 SQL 注入测试」看白名单拦截。",
    aha: "建造者不是为了写链式调用，而是让同一套构建步骤（指挥者）同步产出多种始终一致的表示。",
    render: function (root) {
      var SORTS = {
        price: ["rent", "按租金从低到高"],
        price_desc: ["rent DESC", "按租金从高到低"],
        area: ["area DESC", "按面积从大到小"]
      };
      var state = { mode: "builder", district: "朝阳", maxRent: 6000, minRooms: 2, subway: false, sort: "price", injected: false };
      function draw() {
        var conds = [], params = [], parts = [];
        if (state.district) { conds.push("district = ?"); params.push(state.district); parts.push(state.district + "区"); }
        if (state.maxRent) { conds.push("rent <= ?"); params.push(state.maxRent); parts.push("月租不超过 " + state.maxRent + " 元"); }
        if (state.minRooms) { conds.push("rooms >= ?"); params.push(state.minRooms); parts.push("至少 " + state.minRooms + " 室"); }
        if (state.subway) {
          conds.push("near_subway = 1");
          if (state.mode === "builder") parts.push("近地铁");
        }
        var sql = "SELECT title, rent FROM listings" + (conds.length ? "\nWHERE " + conds.join(" AND ") : "");
        var desc = (parts.join("，") || "全部房源");
        var sortAlert = "";
        if (state.injected) {
          sortAlert = '<div class="toy-alert bad">🛡️ 注入拦截！收到恶意排序 <code>rent; DROP TABLE listings</code>，指挥者检查 SORTS 白名单后直接抛出 <code>ValueError</code>，数据表安然无恙！</div>';
          sql += "\n-- 已拦截非法排序参数 --";
        } else {
          sql += "\nORDER BY " + SORTS[state.sort][0];
          desc += "；" + SORTS[state.sort][1];
        }
        var bugWarn = (state.mode === "dup" && state.subway)
          ? '<div class="toy-alert bad">🐛 同步事故！你在 search() 里加了 near_subway = 1，但忘了改 describe()——页面说明漏掉了“近地铁”，用户以为房源莫名消失！</div>'
          : "";
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn' + (state.mode === "dup" ? " active" : "") + '" data-m="dup">旧写法（两处各自读表单）</button>' +
            '<button class="toy-btn' + (state.mode === "builder" ? " active" : "") + '" data-m="builder">建造者（指挥者统一驱动）</button>' +
            '<button class="toy-btn danger" data-inj="1">' + (state.injected ? "清除注入测试" : "💉 SQL 注入测试") + '</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<button class="toy-btn sm' + (state.district === "朝阳" ? " primary" : "") + '" data-d="朝阳">朝阳</button>' +
            '<button class="toy-btn sm' + (state.district === "海淀" ? " primary" : "") + '" data-d="海淀">海淀</button>' +
            '<button class="toy-btn sm' + (state.subway ? " ok" : "") + '" data-sub="1">' + (state.subway ? "☑ 近地铁" : "☐ 近地铁") + '</button>' +
            Object.keys(SORTS).map(function (k) {
              return '<button class="toy-btn sm' + (!state.injected && state.sort === k ? " active" : "") + '" data-sort="' + k + '">' + SORTS[k][1] + '</button>';
            }).join("") +
          '</div>' +
          sortAlert + bugWarn +
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title"><span>表示 1：SqlBuilder</span><span class="toy-pill">参数化防注入</span></div><div class="toy-mono">' + esc(sql + "\nparams = " + JSON.stringify(params)) + '</div></div>' +
            '<div class="toy-card ' + (state.mode === "dup" && state.subway ? "bad" : "ok") + '"><div class="toy-card-title"><span>表示 2：DescriptionBuilder</span><span class="toy-pill">' + (state.mode === "dup" && state.subway ? "已漏项" : "完全同步") + '</span></div><div class="toy-mono">' + esc(desc) + '</div></div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; draw(); }
        if (b.dataset.d) { state.district = b.dataset.d; draw(); }
        if (b.dataset.sub) { state.subway = !state.subway; draw(); }
        if (b.dataset.sort) { state.sort = b.dataset.sort; state.injected = false; draw(); }
        if (b.dataset.inj) { state.injected = !state.injected; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 08 原型 ---------------- */
  T.register({
    id: "ch08", num: "08", cat: "create",
    title: "原型 · 健身计划复印机（浅拷贝惨案 vs 智能深拷贝）",
    chapter: "part-02/08-prototype.html",
    mission: "先用「浅拷贝」克隆小陈的计划，再点「把小陈深蹲改为 4 组」，看原模板如何被隔空污染；再切到「原型 clone()」对比，并试试更新动作库视频。",
    aha: "原型模式把“哪些深拷贝独立、哪些继续共享”的复制规则收归类自己负责，避免浅拷贝暗改原件。",
    render: function (root) {
      var state = { mode: "shallow", templateSets: 3, chenSets: 3, video: "squat_v1.mp4", cloned: false };
      function draw() {
        var polluted = state.cloned && state.mode === "shallow" && state.chenSets !== 3;
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn' + (state.mode === "shallow" ? " active" : "") + '" data-m="shallow">浅拷贝 copy() / replace()</button>' +
            '<button class="toy-btn' + (state.mode === "proto" ? " active" : "") + '" data-m="proto">原型 clone()（计划独立 + 视频库共享）</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-act="clone">📋 从模板克隆给小陈</button>' +
            '<button class="toy-btn" data-act="inc" ' + (state.cloned ? "" : "disabled") + '>🏋️ 小陈深蹲组数 +1</button>' +
            '<button class="toy-btn ok" data-act="vid">🎬 动作库更新深蹲视频</button>' +
            '<button class="toy-btn sm" data-act="reset">重置</button>' +
          '</div>' +
          (polluted
            ? '<div class="toy-alert bad">🚨 浅拷贝惨案！你只改了小陈的深蹲，但 <code>template.days is chen.days</code> 为 True，原模板也被悄悄改成了 ' + state.templateSets + ' 组！</div>'
            : (state.cloned && state.mode === "proto" && state.chenSets !== 3
              ? '<div class="toy-alert ok">✅ 原型深拷贝隔离成功！小陈深蹲已改为 ' + state.chenSets + ' 组，原模板仍完好保持 3 组；同时更新动作库视频两边同步生效！</div>'
              : "")) +
          '<div class="toy-grid-2">' +
            '<div class="toy-card ' + (polluted ? "bad" : "") + '">' +
              '<div class="toy-card-title"><span>📋 新手计划模板</span><span class="toy-pill">days id: 0x10A0</span></div>' +
              '<div class="toy-mono">周一：深蹲 ' + state.templateSets + ' 组 × 10 次\n视频：' + state.video + ' (共享库 0x99F0)</div>' +
            '</div>' +
            '<div class="toy-card ' + (polluted ? "bad" : (state.cloned ? "ok" : "")) + '">' +
              '<div class="toy-card-title"><span>🧑 小陈的计划</span><span class="toy-pill">' + (!state.cloned ? "未克隆" : (state.mode === "shallow" ? "days id: 0x10A0 (同一地址!)" : "days id: 0x20B8 (独立副本)")) + '</span></div>' +
              '<div class="toy-mono">' + (state.cloned ? ('周一：深蹲 ' + state.chenSets + ' 组 × 10 次\n视频：' + state.video + ' (共享库 0x99F0)') : "点击上方「从模板克隆给小陈」开始实验") + '</div>' +
            '</div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; state.templateSets = 3; state.chenSets = 3; state.cloned = false; draw(); }
        if (b.dataset.act === "clone") { state.cloned = true; state.chenSets = state.templateSets; draw(); }
        if (b.dataset.act === "inc") {
          state.chenSets += 1;
          if (state.mode === "shallow") state.templateSets = state.chenSets;
          draw();
        }
        if (b.dataset.act === "vid") { state.video = state.video === "squat_v1.mp4" ? "squat_v2_高清.mp4" : "squat_v1.mp4"; draw(); }
        if (b.dataset.act === "reset") { state.templateSets = 3; state.chenSets = 3; state.video = "squat_v1.mp4"; state.cloned = false; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 09 单例 ---------------- */
  T.register({
    id: "ch09", num: "09", cat: "create",
    title: "单例 · 银行取号大厅与多进程撞号实验",
    chapter: "part-02/09-singleton.html",
    mission: "依次体验「各自 new 撞号」→「进程内单例顺延」→ 点击「多进程部署」看单例瞬间失效 → 切到「外部 SQLite 计数器」。",
    aha: "“大家共用一个”优先靠依赖注入传入；而且单例只在单进程内有效，跨进程必须把状态放到外部存储。",
    render: function (root) {
      var state = { mode: "separate", c1: 0, c2: 0, shared: 0, log: [] };
      function pad(n) { return "A" + String(n).padStart(3, "0"); }
      function take(who) {
        var num = "";
        if (state.mode === "separate") {
          if (who === "大厅") { state.c1++; num = pad(state.c1); }
          else { state.c2++; num = pad(state.c2); }
        } else if (state.mode === "singleton") {
          state.shared++; num = pad(state.shared);
        } else if (state.mode === "multiproc") {
          if (who === "进程1") { state.c1++; num = pad(state.c1); }
          else { state.c2++; num = pad(state.c2); }
        } else {
          state.shared++; num = pad(state.shared);
        }
        var dup = state.log.some(function (x) { return x.num === num; });
        state.log.unshift({ who: who, num: num, dup: dup });
        if (state.log.length > 8) state.log.pop();
        draw();
      }
      function draw() {
        var hasDup = state.log.some(function (x) { return x.dup; });
        var labels = state.mode === "multiproc" || state.mode === "sqlite" ? ["进程1", "进程2"] : ["大厅", "手机"];
        root.innerHTML =
          '<div class="toy-row">' +
            [["separate", "1. 各自 new 实例"], ["singleton", "2. 单进程单例"], ["multiproc", "3. 多进程部署(单例)"], ["sqlite", "4. 外部 SQLite 共享"]].map(function (m) {
              return '<button class="toy-btn sm' + (state.mode === m[0] ? " active" : "") + '" data-m="' + m[0] + '">' + m[1] + '</button>';
            }).join("") +
          '</div>' +
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-take="' + labels[0] + '">🎫 ' + labels[0] + ' 取号</button>' +
            '<button class="toy-btn primary" data-take="' + labels[1] + '">📱 ' + labels[1] + ' 取号</button>' +
            '<button class="toy-btn sm" data-reset="1">清空记录</button>' +
          '</div>' +
          (hasDup ? '<div class="toy-alert bad">🚨 撞号事故！两个入口发出了相同的号码！' + (state.mode === "multiproc" ? "（每个进程有独立内存，单例只保证本进程内唯一！）" : "（大厅和手机各 new 了一个计数器！）") + '</div>' :
            (state.log.length ? '<div class="toy-alert ok">✅ 号码连续无重复。' + (state.mode === "sqlite" ? "（由进程外数据库事务 BEGIN IMMEDIATE 保证全局唯一）" : "") + '</div>' : "")) +
          '<div class="toy-stack">' +
            (state.log.length ? state.log.map(function (x) {
              return '<div class="toy-stack-item ' + (x.dup ? "bad" : "ok") + '"><span>' + x.who + ' 领取号码</span><strong>' + x.num + (x.dup ? " ⚠️ 重复！" : "") + '</strong></div>';
            }).join("") : '<div class="toy-muted">交替点击上方两个取号按钮观察号码序列。</div>') +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; state.c1 = 0; state.c2 = 0; state.shared = 0; state.log = []; draw(); }
        if (b.dataset.take) take(b.dataset.take);
        if (b.dataset.reset) { state.c1 = 0; state.c2 = 0; state.shared = 0; state.log = []; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 10 适配器 ---------------- */
  T.register({
    id: "ch10", num: "10", cat: "struct",
    title: "适配器 · 云考勤机接口“转接头”",
    chapter: "part-03/10-adapter.html",
    mission: "先不插转接头直接对接，看字段名与时区全报错；再点击「🔌 插上 Adapter 转接头」并切换时区，看数据流顺畅打通。",
    aha: "适配器不只是改个方法名，还承担字段映射、单位与时区翻译，让老报表与新 SDK 都无需大改。",
    render: function (root) {
      var state = { adapted: false, tz: 8 };
      var raw = { staffCode: "E-042", ts_ms: 1741568400000, direction: "IN" };
      function draw() {
        var hour = (1 + state.tz + 24) % 24;
        var hh = String(hour).padStart(2, "0") + ":00";
        var translated = { emp_id: "E-042", kind: "in", local_time: "2025-03-10 " + hh + " (UTC+" + state.tz + ")" };
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn ' + (state.adapted ? "ok" : "primary") + '" data-toggle="1">' + (state.adapted ? "🔌 已插上 CloudAdapter 转接头（点此拔掉）" : "🔌 插上 CloudAdapter 转接头") + '</button>' +
            (state.adapted ? '<button class="toy-btn sm' + (state.tz === 8 ? " active" : "") + '" data-tz="8">北京时间 UTC+8</button><button class="toy-btn sm' + (state.tz === 0 ? " active" : "") + '" data-tz="0">UTC+0</button>' : "") +
          '</div>' +
          '<div class="toy-pipe">' +
            '<div class="toy-node">云考勤机 SDK<br><small>staffCode / ts_ms</small></div>' +
            '<span class="toy-arrow">→</span>' +
            (state.adapted ? '<div class="toy-node ok">🔌 CloudAdapter<br><small>映射字段 + 转 UTC+' + state.tz + '</small></div><span class="toy-arrow">→</span>' : '<div class="toy-node bad">⚡ 接口错位火花！</div><span class="toy-arrow">✕</span>') +
            '<div class="toy-node ' + (state.adapted ? "ok" : "") + '">老考勤报表<br><small>emp_id / local_time</small></div>' +
          '</div>' +
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title">云考勤机原始输出</div><div class="toy-mono">' + esc(JSON.stringify(raw, null, 2)) + '</div></div>' +
            '<div class="toy-card ' + (state.adapted ? "ok" : "bad") + '"><div class="toy-card-title">报表收到的数据</div><div class="toy-mono">' +
              esc(state.adapted ? JSON.stringify(translated, null, 2) : "KeyError: 'emp_id'\nTypeError: 报表不认识毫秒时间戳 ts_ms！") +
            '</div></div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.toggle) { state.adapted = !state.adapted; draw(); }
        if (b.dataset.tz) { state.tz = Number(b.dataset.tz); draw(); }
      });
      draw();
    }
  });

  /* ---------------- 11 桥接 ---------------- */
  T.register({
    id: "ch11", num: "11", cat: "struct",
    title: "桥接 · 图表 × 画布“类爆炸消除器”",
    chapter: "part-03/11-bridge.html",
    mission: "点击「+ 加一种图表」和「+ 加一种画布」，亲眼看左边继承组合 M×N 爆炸，而右边桥接只按 M+N 增长。",
    aha: "当对象沿着两个独立维度变化时，桥接把乘法（M×N）拆成加法（M+N），通过组合自由搭配。",
    render: function (root) {
      var ALL_CHARTS = ["柱状图", "条形图", "折线图", "面积图"];
      var ALL_CANVAS = ["文本终端", "SVG", "PDF", "Canvas"];
      var state = { charts: 2, canvas: 2, selC: 0, selV: 0 };
      function draw() {
        var mult = state.charts * state.canvas;
        var add = state.charts + state.canvas;
        var cells = [];
        for (var i = 0; i < state.charts; i++) {
          for (var j = 0; j < state.canvas; j++) {
            var lit = i === state.selC && j === state.selV;
            cells.push('<div class="toy-cell ' + (mult >= 9 ? "bad " : "") + (lit ? "lit" : "") + '" data-c="' + i + '" data-v="' + j + '">' + ALL_CANVAS[j] + ALL_CHARTS[i] + '</div>');
          }
        }
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm" data-add="c" ' + (state.charts >= 4 ? "disabled" : "") + '>+ 加一种图表 (' + state.charts + '/4)</button>' +
            '<button class="toy-btn sm" data-add="v" ' + (state.canvas >= 4 ? "disabled" : "") + '>+ 加一种画布 (' + state.canvas + '/4)</button>' +
            '<button class="toy-btn sm" data-reset="1">重置 2×2</button>' +
          '</div>' +
          '<div class="toy-grid-2">' +
            '<div class="toy-card ' + (mult >= 9 ? "bad" : "") + '">' +
              '<div class="toy-card-title"><span>继承组合 (M × N)</span><span class="toy-pill ' + (mult >= 9 ? "bad" : "") + '">' + mult + ' 个类</span></div>' +
              '<div class="toy-matrix" style="grid-template-columns:repeat(' + state.canvas + ',minmax(0,1fr))">' + cells.join("") + '</div>' +
            '</div>' +
            '<div class="toy-card ok">' +
              '<div class="toy-card-title"><span>桥接拆分 (M + N)</span><span class="toy-pill ok">' + add + ' 个组件</span></div>' +
              '<div class="toy-row">' + ALL_CHARTS.slice(0, state.charts).map(function (n, idx) {
                return '<button class="toy-btn sm' + (idx === state.selC ? " primary" : "") + '" data-c="' + idx + '">' + n + '</button>';
              }).join("") + '</div>' +
              '<div class="toy-muted">↕ 组合一座桥（chart.draw(canvas)）</div>' +
              '<div class="toy-row">' + ALL_CANVAS.slice(0, state.canvas).map(function (n, idx) {
                return '<button class="toy-btn sm' + (idx === state.selV ? " ok" : "") + '" data-v="' + idx + '">' + n + '</button>';
              }).join("") + '</div>' +
              '<div class="toy-mono">当前运行：' + ALL_CHARTS[state.selC] + '(canvas=' + ALL_CANVAS[state.selV] + '())\n五月 ████ 40mm | 六月 ████████ 80mm</div>' +
            '</div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var el = e.target.closest("[data-add],[data-reset],[data-c],[data-v]"); if (!el) return;
        if (el.dataset.add === "c" && state.charts < 4) state.charts++;
        if (el.dataset.add === "v" && state.canvas < 4) state.canvas++;
        if (el.dataset.reset) { state.charts = 2; state.canvas = 2; state.selC = 0; state.selV = 0; }
        if (el.dataset.c !== undefined) state.selC = Number(el.dataset.c);
        if (el.dataset.v !== undefined) state.selV = Number(el.dataset.v);
        draw();
      });
      draw();
    }
  });

  /* ---------------- 12 组合 ---------------- */
  T.register({
    id: "ch12", num: "12", cat: "struct",
    title: "组合 · 装修预算递归树",
    chapter: "part-03/12-composite.html",
    mission: "增减任意单品数量或切换“全屋打包 9 折”，观察每个房间容器与整套房如何用同一个 cost() 递归汇总。",
    aha: "组合让“单个项目”和“项目组”实现同一接口，调用方只需调一次根节点的 cost()，无需到处写 isinstance 判断层级。",
    render: function (root) {
      var state = { floor: 8000, light: 1200, bed: 4500, closet: 6000, discount: false };
      function draw() {
        var living = state.floor + state.light;
        var bedRoom = state.bed + state.closet;
        var rawTotal = living + bedRoom;
        var finalTotal = state.discount ? Math.round(rawTotal * 0.9) : rawTotal;
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm" data-k="floor" data-d="1000">地板 +1000</button>' +
            '<button class="toy-btn sm" data-k="floor" data-d="-1000">地板 -1000</button>' +
            '<button class="toy-btn sm" data-k="light" data-d="400">灯具 +400</button>' +
            '<button class="toy-btn sm" data-k="closet" data-d="1000">衣柜 +1000</button>' +
            '<button class="toy-btn sm' + (state.discount ? " ok" : "") + '" data-disc="1">' + (state.discount ? "☑ 全屋打包 9 折" : "☐ 全屋打包 9 折") + '</button>' +
            '<button class="toy-btn sm" data-reset="1">重置</button>' +
          '</div>' +
          '<div class="toy-tree">' +
            '<div class="toy-tree-item group"><span>🏠 全屋预算 (Composite) ' + (state.discount ? '[× 0.9 折扣]' : '') + '</span><strong>¥ ' + finalTotal.toLocaleString() + '</strong></div>' +
            '<div class="toy-tree-item group toy-tree-indent"><span>🛋️ 客厅 (Composite)</span><strong>¥ ' + living.toLocaleString() + '</strong></div>' +
            '<div class="toy-tree-item toy-tree-indent" style="margin-left:40px"><span>木地板 (Leaf)</span><span>¥ ' + state.floor.toLocaleString() + '</span></div>' +
            '<div class="toy-tree-item toy-tree-indent" style="margin-left:40px"><span>吸顶灯 (Leaf)</span><span>¥ ' + state.light.toLocaleString() + '</span></div>' +
            '<div class="toy-tree-item group toy-tree-indent"><span>🛏️ 卧室 (Composite)</span><strong>¥ ' + bedRoom.toLocaleString() + '</strong></div>' +
            '<div class="toy-tree-item toy-tree-indent" style="margin-left:40px"><span>实木床 (Leaf)</span><span>¥ ' + state.bed.toLocaleString() + '</span></div>' +
            '<div class="toy-tree-item toy-tree-indent" style="margin-left:40px"><span>定制衣柜 (Leaf)</span><span>¥ ' + state.closet.toLocaleString() + '</span></div>' +
          '</div>' +
          '<div class="toy-muted">无论树有几层，外部代码永远只调用一句 <code>home.cost()</code> → ¥ ' + finalTotal.toLocaleString() + '。</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.k) { state[b.dataset.k] = Math.max(0, state[b.dataset.k] + Number(b.dataset.d)); draw(); }
        if (b.dataset.disc) { state.discount = !state.discount; draw(); }
        if (b.dataset.reset) { state.floor = 8000; state.light = 1200; state.bed = 4500; state.closet = 6000; state.discount = false; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 13 装饰器 ---------------- */
  T.register({
    id: "ch13", num: "13", cat: "struct",
    title: "装饰器 · 客服记录叠层顺序实验室",
    chapter: "part-03/13-decorator.html",
    mission: "点击「↕ 调换顺序」把「截断」放到「手机号打码」前面，亲眼看见手机号被拦腰截断后逃过打码导致隐私泄露！",
    aha: "装饰器把职责做成可自由嵌套的包装层，接口不变，但“谁包在外面先执行”会直接改变最终结果。",
    render: function (root) {
      var raw = "客户反馈物流太慢，请联系 13812345678 尽快处理";
      var state = { maskFirst: false, useMask: true, useTrunc: true, usePrefix: false };
      function applyStep(text, step) {
        if (step === "mask") return text.replace(/1[3-9]\d{9}/g, "138****5678");
        if (step === "trunc") return text.length > 20 ? text.slice(0, 20) + "…" : text;
        if (step === "prefix") return "[导出] " + text;
        return text;
      }
      function draw() {
        var steps = state.maskFirst ? ["mask", "trunc"] : ["trunc", "mask"];
        if (state.usePrefix) steps.push("prefix");
        var active = steps.filter(function (s) {
          return (s === "mask" && state.useMask) || (s === "trunc" && state.useTrunc) || (s === "prefix" && state.usePrefix);
        });
        var cur = raw;
        var trace = [];
        active.forEach(function (s) {
          cur = applyStep(cur, s);
          var label = s === "mask" ? "🔒 手机号打码" : (s === "trunc" ? "✂️ 截断20字" : "🏷️ 加前缀");
          trace.push({ label: label, out: cur });
        });
        var leaked = /\d{6}/.test(cur) && state.useMask;
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-swap="1">↕ 调换「打码」与「截断」顺序</button>' +
            '<button class="toy-btn sm' + (state.useMask ? " ok" : "") + '" data-tog="useMask">' + (state.useMask ? "☑ 打码层" : "☐ 打码层") + '</button>' +
            '<button class="toy-btn sm' + (state.useTrunc ? " ok" : "") + '" data-tog="useTrunc">' + (state.useTrunc ? "☑ 截断层" : "☐ 截断层") + '</button>' +
            '<button class="toy-btn sm' + (state.usePrefix ? " ok" : "") + '" data-tog="usePrefix">' + (state.usePrefix ? "☑ 前缀层" : "☐ 前缀层") + '</button>' +
          '</div>' +
          '<div class="toy-card"><div class="toy-card-title">原始客服记录</div><div class="toy-mono">' + esc(raw) + '</div></div>' +
          '<div class="toy-pipe">' +
            '<span class="toy-node">输入</span>' +
            trace.map(function (t) { return '<span class="toy-arrow">→</span><span class="toy-node lit">' + t.label + '</span>'; }).join("") +
          '</div>' +
          (leaked
            ? '<div class="toy-alert bad">🚨 隐私泄露！先截断把 <code>13812345678</code> 切成了残缺数字 <code>138123</code>，后面的打码正则认不出来，明文号码直接漏出去了！点击「调换顺序」修复它！</div>'
            : '<div class="toy-alert ok">✅ 安全！先打码再截断，即使被截断也不会泄露真实手机号。</div>') +
          '<div class="toy-card ' + (leaked ? "bad" : "ok") + '"><div class="toy-card-title">最终导出结果</div><div class="toy-mono">' + esc(cur) + '</div></div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.swap) { state.maskFirst = !state.maskFirst; draw(); }
        if (b.dataset.tog) { state[b.dataset.tog] = !state[b.dataset.tog]; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 14 外观 ---------------- */
  T.register({
    id: "ch14", num: "14", cat: "struct",
    title: "外观 · 设计工作室一键备份台",
    chapter: "part-03/14-facade.html",
    mission: "先在「手动调子系统」里按顺序点 4 个步骤（试着故意漏一步或颠倒顺序）；再点「✨ Facade 一键备份」，并试试直接调底层校验。",
    aha: "外观为复杂子系统提供“最常走的安全捷径”，减少调用方踩坑，但绝不封死高级用户直接调用底层子系统。",
    render: function (root) {
      var STEPS = ["1. 扫描相对路径", "2. 生成 SHA256 清单", "3. 打包 ZIP", "4. 轮换清理旧备份"];
      var state = { done: [], msg: "按 1→2→3→4 手动执行，或直接点右侧一键外观。", status: "" };
      function draw() {
        root.innerHTML =
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title">手动操作 4 个子系统</div><div class="toy-row">' +
              STEPS.map(function (s, idx) {
                var isDone = state.done.indexOf(idx) !== -1;
                return '<button class="toy-btn sm' + (isDone ? " ok" : "") + '" data-step="' + idx + '">' + s + '</button>';
              }).join("") +
            '</div><div class="toy-muted">顺序错了会打包进旧清单或覆盖同名文件。</div></div>' +
            '<div class="toy-card ok"><div class="toy-card-title">✨ BackupFacade 外观入口</div><div class="toy-row">' +
              '<button class="toy-btn primary" data-facade="1">一键安全备份 backup()</button>' +
              '<button class="toy-btn sm" data-verify="1">🔍 直接调底层 verify()</button>' +
              '<button class="toy-btn sm" data-reset="1">重置</button>' +
            '</div><div class="toy-muted">外观替你编排正确顺序，同时仍保留底层校验入口。</div></div>' +
          '</div>' +
          '<div class="toy-alert ' + state.status + '">' + esc(state.msg) + '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.step !== undefined) {
          var idx = Number(b.dataset.step);
          if (idx !== state.done.length) {
            state.status = "bad";
            state.msg = "🚨 顺序出错！还没完成「" + STEPS[state.done.length] + "」就先执行「" + STEPS[idx] + "」，备份包已损坏或漏清单！";
          } else {
            state.done.push(idx);
            state.status = state.done.length === 4 ? "ok" : "";
            state.msg = state.done.length === 4 ? "✅ 手动 4 步终于全部做对（但每次备份都要记清顺序和路径陷阱）。" : "已完成 " + STEPS[idx] + "，请继续下一步。";
          }
          draw();
        }
        if (b.dataset.facade) {
          state.done = [0, 1, 2, 3];
          state.status = "ok";
          state.msg = "✅ backup() 一键按正确顺序编排了 4 个子系统：扫描 → 清单 → ZIP → 保留最新 3 份！";
          draw();
        }
        if (b.dataset.verify) {
          state.status = "ok";
          state.msg = "🔍 高级用法：直接绕过外观调用底层 manifest.verify()，校验通过（外观不锁死子系统）！";
          draw();
        }
        if (b.dataset.reset) { state.done = []; state.status = ""; state.msg = "已重置，可以重新体验手动踩坑或一键备份。"; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 15 享元 ---------------- */
  T.register({
    id: "ch15", num: "15", cat: "struct",
    title: "享元 · 地铁闸机刷卡内存爆破实验",
    chapter: "part-03/15-flyweight.html",
    mission: "把刷卡记录滑块从 100 拉到 200,000 条，实时对比“每条存完整车站”与“共享 20 个车站享元池”的内存占用！",
    aha: "只有当大量对象重复保存相同不可变数据时享元才划算；只有几十条记录时强上享元纯属自找麻烦。",
    render: function (root) {
      var state = { count: 50000 };
      root.innerHTML =
        '<div class="toy-slider-row">' +
          '<span>刷卡记录数：</span>' +
          '<input type="range" min="100" max="200000" step="100" value="50000">' +
          '<strong data-out="n">50,000</strong>' +
        '</div>' +
        '<div data-out="view" style="display:grid;gap:12px"></div>';
      var nEl = root.querySelector('[data-out="n"]');
      var viewEl = root.querySelector('[data-out="view"]');
      function draw() {
        var n = state.count;
        nEl.textContent = n.toLocaleString();
        var naiveMB = (n * 420 / (1024 * 1024));
        var flyMB = (20 * 420 + n * 72) / (1024 * 1024);
        var pctNaive = Math.min(100, (naiveMB / 85) * 100);
        var pctFly = Math.min(100, (flyMB / 85) * 100);
        var saved = Math.round((1 - flyMB / naiveMB) * 100);
        var verdict = n < 500
          ? '<div class="toy-alert warn">💡 记录只有 ' + n + ' 条，两种写法内存都不到 0.3 MB——此时引入享元池根本不值得！</div>'
          : '<div class="toy-alert ok">✅ ' + n.toLocaleString() + ' 条刷卡记录共享 20 个不可变 Station 对象，内存直降约 ' + saved + '%！</div>';
        viewEl.innerHTML =
          '<div class="toy-grid-2">' +
            '<div class="toy-card ' + (naiveMB > 30 ? "bad" : "") + '">' +
              '<div class="toy-card-title"><span>普通写法（每条存完整车站）</span><span class="toy-pill ' + (naiveMB > 30 ? "bad" : "") + '">' + naiveMB.toFixed(2) + ' MB</span></div>' +
              '<div class="toy-meter"><div class="toy-meter-fill ' + (naiveMB > 30 ? "bad" : "warn") + '" style="width:' + pctNaive + '%"></div></div>' +
              '<div class="toy-muted">创建了 ' + n.toLocaleString() + ' 份重复的站名、线路、坐标字符串</div>' +
            '</div>' +
            '<div class="toy-card ok">' +
              '<div class="toy-card-title"><span>享元池（20 个共享车站 + slots）</span><span class="toy-pill ok">' + flyMB.toFixed(2) + ' MB</span></div>' +
              '<div class="toy-meter"><div class="toy-meter-fill ok" style="width:' + pctFly + '%"></div></div>' +
              '<div class="toy-muted">车站对象恒定 20 个，每条记录仅存 1 个轻量引用</div>' +
            '</div>' +
          '</div>' +
          verdict;
      }
      root.querySelector('input[type="range"]').addEventListener("input", function (e) {
        state.count = Number(e.target.value); draw();
      });
      draw();
    }
  });

  /* ---------------- 16 代理 ---------------- */
  T.register({
    id: "ch16", num: "16", cat: "struct",
    title: "代理 · 在线课程门卫 & 懒加载缓存",
    chapter: "part-03/16-proxy.html",
    mission: "先用「游客」身份点击付费讲义看门卫拦截；切到「付费学员」后连续点两次同一讲义，观察磁盘读取次数变化。",
    aha: "代理和真实对象长得一模一样，站在中间不动声色地完成权限检查、延迟加载和结果缓存。",
    render: function (root) {
      var LESSONS = [
        { id: 0, title: "01 试看：什么是设计模式", free: true, body: "【免费讲义】从真实问题出发，不背诵 23 个名字……" },
        { id: 1, title: "02 付费：代理 vs 装饰器", free: false, body: "【付费讲义】代理控制访问与生命周期，装饰器叠加职责……" },
        { id: 2, title: "03 付费：实战重构案例", free: false, body: "【付费讲义】把 CSV/JSON 导入器一步步演化为可维护代码……" }
      ];
      var state = { useProxy: true, paid: false, diskReads: 0, cache: {}, output: "先用游客点付费课看拦截；也可以切到「无代理模式」看打开目录瞬间全读盘！", cls: "" };
      function openLesson(id) {
        var l = LESSONS[id];
        if (!state.useProxy) {
          state.cls = "bad";
          state.output = "⚠️ 无代理直连：连游客都能直接打开「" + l.title + "」→ " + l.body + "（而且打开目录时就已经把 3 个文件全读进内存了！）";
        } else if (!l.free && !state.paid) {
          state.cls = "bad";
          state.output = "⛔ 门卫代理拦截：游客无权查看「" + l.title + "」（磁盘读取保持 " + state.diskReads + "，未白白读盘！）";
        } else if (state.cache[id]) {
          state.cls = "ok";
          state.output = "⚡ 缓存命中（0 次新读盘）：" + l.body;
        } else {
          state.diskReads++;
          state.cache[id] = true;
          state.cls = "warn";
          state.output = "💿 首次按需读盘（总读盘 +1）：" + l.body + "（已写入代理缓存，再点一次试试！）";
        }
        draw();
      }
      function draw() {
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm' + (!state.useProxy ? " active" : "") + '" data-pm="0">无代理（打开目录即全读盘）</button>' +
            '<button class="toy-btn sm' + (state.useProxy ? " active" : "") + '" data-pm="1">代理模式（门卫 + 懒加载缓存）</button>' +
            '<button class="toy-btn sm' + (!state.paid ? " primary" : "") + '" data-role="0">👤 游客</button>' +
            '<button class="toy-btn sm' + (state.paid ? " primary" : "") + '" data-role="1">⭐ 付费学员</button>' +
            '<span class="toy-pill ' + (state.diskReads >= 3 && !state.useProxy ? "bad" : "") + '">💿 磁盘读取：' + state.diskReads + '</span>' +
            '<button class="toy-btn sm" data-reset="1">清空缓存</button>' +
          '</div>' +
          '<div class="toy-row">' +
            LESSONS.map(function (l) {
              var tag = !state.useProxy ? "已预读" : (l.free ? "免费" : (state.cache[l.id] ? "已缓存" : "付费"));
              return '<button class="toy-btn" data-open="' + l.id + '">' + l.title + ' <span class="toy-pill">' + tag + '</span></button>';
            }).join("") +
          '</div>' +
          '<div class="toy-alert ' + state.cls + '">' + esc(state.output) + '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.pm !== undefined) {
          state.useProxy = b.dataset.pm === "1";
          state.cache = {};
          state.diskReads = state.useProxy ? 0 : 3;
          state.cls = state.useProxy ? "ok" : "bad";
          state.output = state.useProxy ? "✅ 已开启代理：仅加载课程目录，磁盘读取归零！" : "⚠️ 无代理模式：刚打开目录页就把 3 节大讲义全读进内存了（读盘 = 3），且毫无权限保护！";
          draw();
        }
        if (b.dataset.role !== undefined) { state.paid = b.dataset.role === "1"; draw(); }
        if (b.dataset.open !== undefined) openLesson(Number(b.dataset.open));
        if (b.dataset.reset) { state.diskReads = state.useProxy ? 0 : 3; state.cache = {}; state.output = "已重置缓存与计数。"; state.cls = ""; draw(); }
      });
      draw();
    }
  });
})();
