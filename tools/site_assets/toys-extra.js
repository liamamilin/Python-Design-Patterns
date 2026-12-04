/* Python 设计模式 · 交互玩具补充篇（基础 01-04 + Python视角 28-31 + 实战重构 32-34）
   每章紧扣原始认知矛盾：先让读者亲手触发问题边界，再观察模型如何解释差异。 */
(function () {
  var T = window.DP_TOYS;
  if (!T) return;
  var esc = T.esc;

  /* ---------------- 01 从数据与处理理解程序 ---------------- */
  T.register({
    id: "ch01", num: "01", cat: "base",
    title: "咖啡店小票 · 纯计算 vs 状态与副作用边界仪",
    chapter: "part-01/01-data-and-processing.html",
    mission: "连续点击两次「▶ 执行结算」，再依次开启「会员积分累计（状态）」与「扣减库存（副作用）」，亲眼看同一份订单重跑两次为什么结果不再一样！",
    aha: "「输入 → 处理 → 结果」只对纯计算成立；一旦引入持久状态与外部副作用，重复执行就会改变世界，这也是后面设计变难的起点。",
    render: function (root) {
      var state = { useState: false, useSide: false, runs: 0, points: 0, beans: 10, log: [] };
      function runOrder() {
        state.runs += 1;
        var price = 2 * 28 + 18;
        var note = "第 " + state.runs + " 次结算：2×拿铁 + 1×可颂 = ¥" + price;
        if (state.useState) {
          state.points += price;
          note += " | 会员积分→" + state.points;
        }
        if (state.useSide) {
          state.beans -= 2;
          note += " | 咖啡豆库存→" + state.beans + "份" + (state.beans < 0 ? " ⚠️超卖!" : "");
        }
        state.log.unshift(note);
        if (state.log.length > 5) state.log.pop();
        draw();
      }
      function draw() {
        var isPure = !state.useState && !state.useSide;
        var repeated = state.runs >= 2;
        var alertHtml = "";
        if (repeated && isPure) {
          alertHtml = '<div class="toy-alert ok">✅ 纯函数区：连跑 ' + state.runs + ' 次，小票金额永远是 ¥74，世界没有任何残留变化——重试、测试都毫无心理负担。</div>';
        } else if (repeated && !isPure) {
          alertHtml = '<div class="toy-alert bad">🚨 边界已突破！网络抖动导致同一订单重跑 ' + state.runs + ' 次：' +
            (state.useState ? '积分被重复累加到 ' + state.points + '；' : '') +
            (state.useSide ? '库存被重复扣成 ' + state.beans + '！' : '') +
            '单纯的“输入→输出”模型已经不够描述这个程序了。</div>';
        }
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm' + (state.useState ? " active" : "") + '" data-tog="useState">' + (state.useState ? "☑ 开启：会员积分累计（内部状态）" : "☐ 开启：会员积分累计（内部状态）") + '</button>' +
            '<button class="toy-btn sm' + (state.useSide ? " active" : "") + '" data-tog="useSide">' + (state.useSide ? "☑ 开启：扣减库存（外部副作用）" : "☐ 开启：扣减库存（外部副作用）") + '</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-act="run">▶ 执行结算（模拟用户点单 / 重试）</button>' +
            '<button class="toy-btn sm" data-act="reset">重置收银机</button>' +
            '<span class="toy-pill ' + (isPure ? "ok" : "warn") + '">' + (isPure ? "纯计算（可随意重跑）" : "含状态/副作用（重跑会出事）") + '</span>' +
          '</div>' +
          alertHtml +
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title"><span>固定输入数据</span><span class="toy-pill">从未改变</span></div><div class="toy-mono">[\n  {"name": "拿铁", "price": 28, "qty": 2},\n  {"name": "可颂", "price": 18, "qty": 1}\n]</div></div>' +
            '<div class="toy-card ' + (!isPure && repeated ? "bad" : "") + '"><div class="toy-card-title"><span>执行历史（已跑 ' + state.runs + ' 次）</span><span class="toy-pill">积分 ' + state.points + ' · 库存 ' + state.beans + '</span></div><div class="toy-mono">' + esc(state.log.length ? state.log.join("\n") : "点击「执行结算」至少两次观察差异") + '</div></div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.tog) { state[b.dataset.tog] = !state[b.dataset.tog]; draw(); }
        if (b.dataset.act === "run") runOrder();
        if (b.dataset.act === "reset") { state.runs = 0; state.points = 0; state.beans = 10; state.log = []; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 02 当简单代码开始难以改变 ---------------- */
  T.register({
    id: "ch02", num: "02", cat: "base",
    title: "班级成绩单 · 需求演化漏改事故模拟器",
    chapter: "part-01/02-when-simple-code-resists-change.html",
    mission: "在「分散硬编码」模式下把体育及格线改成 70，模拟只改了主表却忘了改统计汇总——亲眼看“及格人数”和“明细表”对不上的隐蔽 Bug！再切到「规则收拢到数据」。",
    aha: "代码变难不是因为写了 if，而是同一条业务事实（如体育 70 分及格）被复制散落在多处，改一处漏一处必然产生静默错误。",
    render: function (root) {
      var scores = [
        { name: "小周", subject: "数学", score: 65 },
        { name: "小吴", subject: "体育", score: 65 },
        { name: "小郑", subject: "体育", score: 78 }
      ];
      var state = { mode: "scattered", peLine: 60, forgotStats: true };
      function draw() {
        var detailLines = scores.map(function (s) {
          var line = s.subject === "体育" ? state.peLine : 60;
          return s.name + "（" + s.subject + " " + s.score + "分）→ " + (s.score >= line ? "及格" : "不及格");
        });
        var statsLine = (state.mode === "scattered" && state.forgotStats) ? 60 : state.peLine;
        var passCount = scores.filter(function (s) {
          var line = s.subject === "体育" ? statsLine : 60;
          return s.score >= line;
        }).length;
        var realPass = scores.filter(function (s) {
          var line = s.subject === "体育" ? state.peLine : 60;
          return s.score >= line;
        }).length;
        var mismatch = passCount !== realPass;
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn' + (state.mode === "scattered" ? " active" : "") + '" data-m="scattered">分散硬编码（明细与汇总各写一遍 60/70）</button>' +
            '<button class="toy-btn' + (state.mode === "unified" ? " active" : "") + '" data-m="unified">单一事实来源（PASS_LINE 字典驱动两处）</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<span class="toy-muted">新需求：体育及格线改为</span>' +
            '<button class="toy-btn sm' + (state.peLine === 60 ? " primary" : "") + '" data-pe="60">60 分（原需求）</button>' +
            '<button class="toy-btn sm' + (state.peLine === 70 ? " danger" : "") + '" data-pe="70">70 分（新要求！）</button>' +
            (state.mode === "scattered" && state.peLine === 70
              ? '<button class="toy-btn sm' + (state.forgotStats ? " warn" : " ok") + '" data-fog="1">' + (state.forgotStats ? "当前模拟：漏改了汇总函数" : "当前模拟：两处都手动改对了") + '</button>'
              : "") +
          '</div>' +
          (mismatch
            ? '<div class="toy-alert bad">🚨 静默错账！明细表里小吴明明写着「不及格」（只有 2 人及格），底部汇总却印着「及格人数：3 / 3」——程序一行错没报，但成绩单已经发给家长了！</div>'
            : (state.peLine === 70 && state.mode === "unified"
              ? '<div class="toy-alert ok">✅ 只改了一行 <code>PASS_LINE["体育"] = 70</code>，明细和汇总自动同步，不可能出现两边口径打架！</div>'
              : '<div class="toy-alert">💡 点击「70 分（新要求！）」触发一次真实的维护变动。</div>')) +
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title"><span>1. 明细打印 format_rows()</span><span class="toy-pill">体育线=' + state.peLine + '</span></div><div class="toy-mono">' + esc(detailLines.join("\n")) + '</div></div>' +
            '<div class="toy-card ' + (mismatch ? "bad" : "ok") + '"><div class="toy-card-title"><span>2. 汇总统计 count_passed()</span><span class="toy-pill ' + (mismatch ? "bad" : "ok") + '">体育线=' + statsLine + '</span></div><div class="toy-mono">及格人数：' + passCount + ' / ' + scores.length + (mismatch ? '\n⚠️ 与明细表实际 ' + realPass + ' 人矛盾！' : '\n✓ 与明细表完全一致') + '</div></div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; draw(); }
        if (b.dataset.pe) { state.peLine = Number(b.dataset.pe); draw(); }
        if (b.dataset.fog) { state.forgotStats = !state.forgotStats; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 03 Python 组织程序的基本工具 ---------------- */
  T.register({
    id: "ch03", num: "03", cat: "base",
    title: "Python 对象与引用透视镜 · 赋值 ≠ 复制",
    chapter: "part-01/03-python-building-blocks.html",
    mission: "分别尝试「直接赋值 b = a」「浅拷贝 b = a.copy()」「改用不可变 tuple」，再点击修改 `b` 中的内容，亲眼看两个变量名背后究竟指着几个对象！",
    aha: "在 Python 里变量只是贴在对象上的标签，赋值从不复制对象。弄清共享与可变性，后面原型、享元、备忘录的坑才一眼看穿。",
    render: function (root) {
      var state = { op: "alias", a: ["拿铁", ["少冰"]], b: ["拿铁", ["少冰"]], mutatedTop: false, mutatedInner: false };
      function resetOp(op) {
        state.op = op;
        state.a = ["拿铁", ["少冰"]];
        state.b = ["拿铁", ["少冰"]];
        state.mutatedTop = false;
        state.mutatedInner = false;
        draw();
      }
      function draw() {
        var sameOuter = state.op === "alias";
        var sameInner = state.op === "alias" || state.op === "shallow";
        var aStr = state.op === "tuple" ? '("拿铁", ("少冰",))' : JSON.stringify(state.a);
        var bStr = state.op === "tuple" ? (state.mutatedTop ? '("拿铁", ("少冰",), "加浓缩")  # 新建元组' : '("拿铁", ("少冰",))') : JSON.stringify(state.b);
        var msg = "";
        if (state.op === "tuple") {
          msg = '<div class="toy-alert ok">🔒 不可变元组：任何修改都会造出新对象，无法原地串改，天然杜绝别名污染。</div>';
        } else if (state.mutatedTop && sameOuter) {
          msg = '<div class="toy-alert bad">🚨 隔空串改！你只执行了 <code>b.append("加浓缩")</code>，但 <code>a is b</code> 为 True，<code>a</code> 也被一起改了！</div>';
        } else if (state.mutatedInner && sameInner) {
          msg = '<div class="toy-alert bad">🚨 浅拷贝陷阱！外层列表分家了（<code>a is not b</code>），但内层 <code>["少冰"]</code> 仍指向同一地址 <code>0x20B0</code>，改 <code>b[1]</code> 照样污染了 <code>a[1]</code>！</div>';
        } else if (state.mutatedTop || state.mutatedInner) {
          msg = '<div class="toy-alert ok">✅ 完全隔离！<code>a</code> 与 <code>b</code> 互不影响。</div>';
        }
        root.innerHTML =
          '<div class="toy-row">' +
            [["alias", "b = a（直接赋值）"], ["shallow", "b = a.copy()（浅拷贝）"], ["deep", "b = deepcopy(a)（深拷贝）"], ["tuple", "改用不可变 tuple"]].map(function (x) {
              return '<button class="toy-btn sm' + (state.op === x[0] ? " active" : "") + '" data-op="' + x[0] + '">' + x[1] + '</button>';
            }).join("") +
          '</div>' +
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-act="top">' + (state.op === "tuple" ? 'b = b + ("加浓缩",)' : 'b.append("加浓缩")') + '</button>' +
            '<button class="toy-btn danger" data-act="inner" ' + (state.op === "tuple" ? "disabled" : "") + '>b[1].append("去糖")（改内层列表）</button>' +
            '<button class="toy-btn sm" data-act="reset">重置</button>' +
          '</div>' +
          msg +
          '<div class="toy-grid-2">' +
            '<div class="toy-card ' + ((state.mutatedTop && sameOuter) || (state.mutatedInner && sameInner) ? "bad" : "") + '">' +
              '<div class="toy-card-title"><span>标签 a</span><span class="toy-pill">外层 0x10A0 · 内层 0x20B0</span></div>' +
              '<div class="toy-mono">' + esc(aStr) + '</div>' +
            '</div>' +
            '<div class="toy-card ok">' +
              '<div class="toy-card-title"><span>标签 b</span><span class="toy-pill">外层 ' + (sameOuter ? "0x10A0(同!)" : "0x30C8") + ' · 内层 ' + (sameInner ? "0x20B0(同!)" : "0x40D4") + '</span></div>' +
              '<div class="toy-mono">' + esc(bStr) + '</div>' +
            '</div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.op) resetOp(b.dataset.op);
        if (b.dataset.act === "top") {
          state.mutatedTop = true;
          if (state.op !== "tuple") {
            state.b.push("加浓缩");
            if (state.op === "alias") state.a.push("加浓缩");
          }
          draw();
        }
        if (b.dataset.act === "inner") {
          state.mutatedInner = true;
          state.b[1].push("去糖");
          if (state.op === "alias" || state.op === "shallow") state.a[1].push("去糖");
          draw();
        }
        if (b.dataset.act === "reset") resetOp(state.op);
      });
      draw();
    }
  });

  /* ---------------- 04 从问题选择模式 ---------------- */
  T.register({
    id: "ch04", num: "04", cat: "base",
    title: "三层地图定位仪 · 这到底归设计模式管吗？",
    chapter: "part-01/04-choosing-a-pattern.html",
    mission: "给 5 个真实开发难题分配它们所属的“问题尺度层”，亲手区分「第一层运行机制」「第二层程序内部组织（本书主体）」「第三层外部世界」。",
    aha: "不是所有难题都该找设计模式：对象引用串改归第一层，跨进程抢号归第三层，只有程序内部的变化与协作才归第二层。",
    render: function (root) {
      var CASES = [
        { text: "复制配置后改副本，结果原配置里的列表也被改了", layer: 1, why: "第一层（代码怎样运行）：这是 Python 引用与浅拷贝问题，先看第 03 章，再看第 08 章原型。" },
        { text: "停车场计费从 1 种涨到 5 种，每次加规则都要改同一段超长 if", layer: 2, why: "第二层（程序内部组织）：变化落在算法替换，属于本书主体（第 17 章策略 / 第 28 章函数分派）。" },
        { text: "用了单例模式做取号机，但部署 4 个进程后依然撞号", layer: 3, why: "第三层（程序与外部世界）：跨进程状态同步超出内存内设计模式边界，需要数据库或外部协调（第 09 章）。" },
        { text: "给旧报表接入新云考勤 SDK，字段名和时间戳单位全对不上", layer: 2, why: "第二层（程序内部组织）：两个接口不兼容，用第 10 章适配器隔离变化。" },
        { text: "在函数头上加了 @login_required 就算用了 GoF 装饰器模式吗？", layer: 1, why: "第一层（语言机制）：@ 是 Python 语法糖，不是必然等价于 GoF 装饰器对象包装（见第 13、30 章）。" }
      ];
      var state = { idx: 0, picked: null, right: 0, done: {} };
      function draw() {
        var c = CASES[state.idx];
        var ok = state.picked === c.layer;
        root.innerHTML =
          '<div class="toy-row">' +
            CASES.map(function (_, i) {
              var cls = i === state.idx ? " active" : (state.done[i] ? " ok" : "");
              return '<button class="toy-btn sm' + cls + '" data-i="' + i + '">难题 ' + (i + 1) + (state.done[i] ? " ✓" : "") + '</button>';
            }).join("") +
            '<span class="toy-pill ok">已定位 ' + Object.keys(state.done).length + ' / ' + CASES.length + '</span>' +
          '</div>' +
          '<div class="toy-card"><div class="toy-card-title"><span>当前难题</span><span class="toy-pill">先定层，再找招</span></div><div>' + esc(c.text) + '</div></div>' +
          '<div class="toy-grid-3">' +
            '<button class="toy-btn' + (state.picked === 1 ? (ok ? " ok" : " danger") : "") + '" data-l="1">第一层：代码怎样运行<br><small class="toy-muted">引用 / 可变性 / 语法机制</small></button>' +
            '<button class="toy-btn' + (state.picked === 2 ? (ok ? " ok" : " danger") : "") + '" data-l="2">第二层：程序内部组织<br><small class="toy-muted">创建 / 组合 / 协作（本书主体）</small></button>' +
            '<button class="toy-btn' + (state.picked === 3 ? (ok ? " ok" : " danger") : "") + '" data-l="3">第三层：程序与外部世界<br><small class="toy-muted">多进程 / 存储 / 网络 / 架构</small></button>' +
          '</div>' +
          (state.picked !== null
            ? '<div class="toy-alert ' + (ok ? "ok" : "bad") + '">' + (ok ? "✅ 定位准确！" : "❌ 再想一层：") + esc(c.why) + '</div>'
            : '<div class="toy-muted">先判断它属于哪一层，避免拿着设计模式的锤子去敲多进程或语法问题。</div>');
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.i !== undefined) { state.idx = Number(b.dataset.i); state.picked = null; draw(); }
        if (b.dataset.l !== undefined) {
          state.picked = Number(b.dataset.l);
          if (state.picked === CASES[state.idx].layer) state.done[state.idx] = true;
          draw();
        }
      });
      draw();
    }
  });

  /* ---------------- 28 函数就是一种设计工具 ---------------- */
  T.register({
    id: "ch28", num: "28", cat: "py",
    title: "函数 vs 小类 · 什么时候类真的多余，什么时候该请回类？",
    chapter: "part-05/28-functions-as-design-tools.html",
    mission: "给命令行记账工具逐项勾选需求，观察「函数 + 字典分派」与「类体系」的拐点究竟出现在哪一步。",
    aha: "只有一个方法的类，在 Python 里往往就是个多写了 5 行样板的函数；但一旦需要跨调用维护多份可变状态或提供多个协作方法，类会立刻更清晰。",
    render: function (root) {
      var state = { methods: 1, hasState: false, needInspect: false };
      function draw() {
        var preferClass = state.methods >= 2 || (state.hasState && state.needInspect);
        var clsLines = 18 + state.methods * 6 + (state.hasState ? 5 : 0);
        var fnLines = 6 + state.methods * 7 + (state.hasState ? 8 : 0) + (state.needInspect ? 6 : 0);
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm' + (state.methods === 1 ? " active" : "") + '" data-m="1">只有 1 个操作（classify）</button>' +
            '<button class="toy-btn sm' + (state.methods === 3 ? " active" : "") + '" data-m="3">需要 3 个协作方法（分类+统计+重置）</button>' +
            '<button class="toy-btn sm' + (state.hasState ? " active" : "") + '" data-tog="hasState">' + (state.hasState ? "☑ 需记住累计命中次数（可变状态）" : "☐ 需记住累计命中次数（可变状态）") + '</button>' +
            '<button class="toy-btn sm' + (state.needInspect ? " active" : "") + '" data-tog="needInspect">' + (state.needInspect ? "☑ 外部需检查/序列化规则配置" : "☐ 外部需检查/序列化规则配置") + '</button>' +
          '</div>' +
          '<div class="toy-alert ' + (preferClass ? "warn" : "ok") + '">' +
            (preferClass
              ? "🏛️ 拐点已到：此时硬塞闭包 + nonlocal 会让状态藏得看不见，改用 dataclass / 普通类来打包状态与多方法更清晰！"
              : "⚡ 函数完胜：无状态或仅单方法分派时，直接写函数放进 `COMMANDS = {'add': cmd_add, 'total': cmd_total}` 字典，零样板代码！") +
          '</div>' +
          '<div class="toy-grid-2">' +
            '<div class="toy-card ' + (!preferClass ? "ok" : "") + '"><div class="toy-card-title"><span>函数 + 字典分派</span><span class="toy-pill">约 ' + fnLines + ' 行</span></div><div class="toy-mono">' +
              esc(!state.hasState && state.methods === 1
                ? 'RULES = [\n  lambda note, amt: "大额" if amt > 50000 else None,\n  lambda note, amt: "饮品" if "拿铁" in note else None,\n]'
                : 'def make_classifier():\n  hits = 0  # nonlocal 藏在闭包里\n  def classify(note): ...\n  def reset(): ...\n  return classify, reset  # 开始别扭了') +
            '</div></div>' +
            '<div class="toy-card ' + (preferClass ? "ok" : "") + '"><div class="toy-card-title"><span>类 / dataclass 封装</span><span class="toy-pill">约 ' + clsLines + ' 行</span></div><div class="toy-mono">' +
              esc(!preferClass
                ? 'class DrinkRule(ABC):\n  @abstractmethod\n  def match(self, note, amt): ...\n# 只为包 1 行逻辑建了一整套继承树'
                : '@dataclass\nclass KeywordRule:\n  keywords: tuple[str, ...]\n  hits: int = 0\n  def match(self, note): ...\n  def reset(self): self.hits = 0') +
            '</div></div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.methods = Number(b.dataset.m); draw(); }
        if (b.dataset.tog) { state[b.dataset.tog] = !state[b.dataset.tog]; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 29 类型与接口的轻量表达 ---------------- */
  T.register({
    id: "ch29", num: "29", cat: "py",
    title: "宠物医院预约 · 谁在什么时候拦住这个 Bug？",
    chapter: "part-05/29-types-and-interfaces.html",
    mission: "依次喂入 4 种常见错误数据，亲眼看「类型标注」「Protocol」「ABC」「运行时校验」各自在哪个阶段生效——以及什么情况下 Python 运行时压根不管！",
    aha: "类型标注和 Protocol 是给静态检查器（mypy/pyright）看的，运行时默认零拦截；外部不可信输入（JSON/表单）仍必须靠运行时校验。",
    render: function (root) {
      var BUGS = [
        { id: "str", label: '传入 visits="3"（字符串当整数）', staticCheck: "拦住（str ≠ int）", runtimeNoCheck: "💥 漏进运行！返回 '333' 或 TypeError", runtimeCheck: "🛡️ 校验拦住：ValueError", note: "类型标注只管静态检查，Python 解释器运行函数时不会替你检查参数类型！" },
        { id: "swap", label: "把 OwnerId 和 PetId 传反了（都是 int）", staticCheck: "仅 NewType 拦住（普通 int 放行！）", runtimeNoCheck: "💥 静默串号！给狗主人开了猫的药", runtimeCheck: "⚠️ 若只查 isinstance(x, int) 照样漏过", note: "NewType 在静态阶段区分同为 int 的业务语义，运行时零开销。" },
        { id: "missing", label: "少实现了一个 notify() 方法", staticCheck: "Protocol / ABC 都能静态拦住", runtimeNoCheck: "ABC 在实例化时即报 TypeError；Protocol 等调用时才报 AttributeError", runtimeCheck: "🛡️ 实例化或调用时抛出异常", note: "ABC 靠继承在实例化当下拦截；Protocol 不要求继承，靠鸭子类型 + 静态检查。" },
        { id: "neg", label: "外部 JSON 传入 price = -50（负数费用）", staticCheck: "❌ 静态工具完全看不出（-50 也是 int）", runtimeNoCheck: "💥 医院倒贴顾客 50 元！", runtimeCheck: "🛡️ __post_init__ 校验拦住：费用必须 > 0", note: "类型系统管的是“形状”，业务范围（如 >0）必须靠运行时校验把关。" }
      ];
      var state = { sel: 0 };
      function draw() {
        var b = BUGS[state.sel];
        root.innerHTML =
          '<div class="toy-row">' +
            BUGS.map(function (x, i) {
              return '<button class="toy-btn sm' + (i === state.sel ? " active" : "") + '" data-i="' + i + '">' + (i + 1) + '. ' + x.label + '</button>';
            }).join("") +
          '</div>' +
          '<div class="toy-grid-3">' +
            '<div class="toy-card"><div class="toy-card-title">1. 静态检查期 (mypy/pyright)</div><div class="toy-mono">' + esc(b.staticCheck) + '</div></div>' +
            '<div class="toy-card bad"><div class="toy-card-title">2. 仅写标注 · 运行时</div><div class="toy-mono">' + esc(b.runtimeNoCheck) + '</div></div>' +
            '<div class="toy-card ok"><div class="toy-card-title">3. 加上运行时校验</div><div class="toy-mono">' + esc(b.runtimeCheck) + '</div></div>' +
          '</div>' +
          '<div class="toy-alert warn">💡 ' + esc(b.note) + '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.i !== undefined) { state.sel = Number(b.dataset.i); draw(); }
      });
      draw();
    }
  });

  /* ---------------- 30 Python 装饰器、上下文管理器和生成器 ---------------- */
  T.register({
    id: "ch30", num: "30", cat: "py",
    title: "批量重命名照片 · 撞名事故与 with 原子回滚",
    chapter: "part-05/30-decorators-context-managers-generators.html",
    mission: "故意让第 3 张照片撞名并点击「▶ 执行批量重命名」，对比「普通 for 循环留下半成品烂摊子」与「with 上下文管理器自动回滚」。",
    aha: "Python 的 with（资源/事务护栏）、yield（惰性迭代）与 @（登记或包装）已经吸收了大量经典样板，别把语法糖和 GoF 模式画等号。",
    render: function (root) {
      var INIT = ["IMG_0101.jpg", "IMG_0102.jpg", "IMG_0103.jpg", "IMG_0104.jpg"];
      var state = { mode: "bare", failAt3: true, files: INIT.slice(), msg: "点击「执行批量重命名」观察第 3 张撞名时的文件夹状态。", cls: "" };
      function run() {
        if (!state.failAt3) {
          state.files = ["西湖_001.jpg", "西湖_002.jpg", "西湖_003.jpg", "西湖_004.jpg"];
          state.cls = "ok";
          state.msg = "✅ 全部 4 张照片重命名完成！";
        } else if (state.mode === "bare") {
          state.files = ["西湖_001.jpg", "西湖_002.jpg", "IMG_0103.jpg (撞名失败!)", "IMG_0104.jpg"];
          state.cls = "bad";
          state.msg = "🚨 灾难现场！前 2 张已经改名，后 2 张没改，目录里新旧名字混成一团——还得人工一个个改回去！";
        } else {
          state.files = INIT.slice();
          state.cls = "ok";
          state.msg = "🛡️ with __exit__ 捕获异常，自动把已改名的前 2 张按逆序回滚为原文件名——要么全改，要么全不改！";
        }
        draw();
      }
      function draw() {
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm' + (state.mode === "bare" ? " active" : "") + '" data-m="bare">普通 for 循环</button>' +
            '<button class="toy-btn sm' + (state.mode === "with" ? " active" : "") + '" data-m="with">with atomic_rename() 上下文管理器</button>' +
            '<button class="toy-btn sm' + (state.failAt3 ? " danger" : " ok") + '" data-fail="1">' + (state.failAt3 ? "☑ 模拟第 3 张目标文件名已存在" : "☐ 一切顺利无撞名") + '</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-run="1">▶ 执行批量重命名</button>' +
            '<button class="toy-btn sm" data-reset="1">还原文件夹</button>' +
          '</div>' +
          '<div class="toy-alert ' + state.cls + '">' + esc(state.msg) + '</div>' +
          '<div class="toy-pipe">' +
            state.files.map(function (f) {
              var c = f.indexOf("失败") !== -1 ? "bad" : (f.indexOf("西湖") === 0 ? "lit" : "");
              return '<span class="toy-node ' + c + '">' + esc(f) + '</span>';
            }).join("") +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; state.files = INIT.slice(); state.cls = ""; draw(); }
        if (b.dataset.fail) { state.failAt3 = !state.failAt3; draw(); }
        if (b.dataset.run) run();
        if (b.dataset.reset) { state.files = INIT.slice(); state.cls = ""; state.msg = "已还原原始照片目录。"; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 31 简单代码与模式代码的取舍 ---------------- */
  T.register({
    id: "ch31", num: "31", cat: "py",
    title: "咖啡店会员积分 · 规则顺序依赖与权衡仪",
    chapter: "part-05/31-simple-versus-pattern-code.html",
    mission: "调换「周三翻倍」与「首单加赠 20 分」的顺序，再拖动规则数量滑块，亲眼看“规则间有顺序依赖”如何让看似优雅的独立规则列表暗藏陷阱。",
    aha: "把逻辑拆成独立规则对象的前提是规则彼此独立；一旦存在先后顺序依赖，直白函数里一眼可见的执行顺序反而更安全。",
    render: function (root) {
      var state = { doubleFirst: true, ruleCount: 3 };
      function draw() {
        var base = 50;
        var res = state.doubleFirst ? (base * 2 + 20) : ((base + 20) * 2);
        var verdict = state.ruleCount <= 4
          ? '<div class="toy-alert ok">💡 当前只有 ' + state.ruleCount + ' 条规则且存在顺序耦合：一个 15 行的直白函数让人一眼看清“先翻倍还是先加赠”，强拆成插件列表反而隐藏了顺序！</div>'
          : '<div class="toy-alert warn">⚖️ 规则涨到 ' + state.ruleCount + ' 条且高频增删：适合拆成带明确 <code>priority</code> 阶段（基础分→倍率→加赠）的管线，并用测试锁死顺序。</div>';
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn primary" data-swap="1">↕ 调换两条规则的执行顺序</button>' +
            '<span class="toy-pill">消费 ¥50（周三 + 首单）</span>' +
            '<span class="toy-pill ' + (res === 140 ? "warn" : "ok") + '">最终积分：' + res + ' 分</span>' +
          '</div>' +
          '<div class="toy-pipe">' +
            '<span class="toy-node">基础 50 分</span><span class="toy-arrow">→</span>' +
            (state.doubleFirst
              ? '<span class="toy-node lit">1. 周三 ×2 (=100)</span><span class="toy-arrow">→</span><span class="toy-node lit">2. 首单 +20 (=120)</span>'
              : '<span class="toy-node warn">1. 首单 +20 (=70)</span><span class="toy-arrow">→</span><span class="toy-node warn">2. 周三 ×2 (=140)</span>') +
          '</div>' +
          '<div class="toy-slider-row">' +
            '<span>当前积分规则数：</span>' +
            '<input type="range" min="2" max="12" step="1" value="' + state.ruleCount + '">' +
            '<strong>' + state.ruleCount + ' 条</strong>' +
          '</div>' +
          verdict;
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.swap) { state.doubleFirst = !state.doubleFirst; draw(); }
      });
      root.addEventListener("input", function (e) {
        if (e.target.type === "range") { state.ruleCount = Number(e.target.value); draw(); }
      });
      draw();
    }
  });

  /* ---------------- 32 第一次实现：不使用模式 ---------------- */
  T.register({
    id: "ch32", num: "32", cat: "case",
    title: "茶叶店导入工具 v1 · 过早抽象税计算器",
    chapter: "part-06/32-first-version.html",
    mission: "对比「先用 40 行函数+测试跑通 CSV」与「第一天就提前上齐抽象工厂/策略/适配器」的真实维护账单，体验为什么第六部分故意从零模式起步。",
    aha: "在第二个真实变化到来之前，任何“为了将来可能扩展”预埋的抽象层都是在为未知猜测付利息；先把第一版跑通并用测试锁住行为。",
    render: function (root) {
      var state = { style: "simple" };
      function draw() {
        var isSimple = state.style === "simple";
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn' + (isSimple ? " active" : "") + '" data-s="simple">务实 v1（零模式 + 完整边界测试）</button>' +
            '<button class="toy-btn' + (!isSimple ? " active" : "") + '" data-s="over">架构师幻想版（第一天就上 4 个模式）</button>' +
          '</div>' +
          '<div class="toy-grid-3">' +
            '<div class="toy-card ' + (isSimple ? "ok" : "bad") + '"><div class="toy-card-title">代码文件 / 类数</div><div class="toy-mono">' + (isSimple ? "1 个文件 · 0 个抽象类\n~45 行核心逻辑" : "6 个文件 · 9 个类\n~210 行样板接口") + '</div></div>' +
            '<div class="toy-card ' + (isSimple ? "ok" : "warn") + '"><div class="toy-card-title">已验证的真实边界</div><div class="toy-mono">' + (isSimple ? "✓ CSV 缺列拦截\n✓ 负价格/超大价格拦截\n✓ 重复 SKU 报告" : "⚠️ 精力花在写接口上\n边界测试反倒没写全") + '</div></div>' +
            '<div class="toy-card"><div class="toy-card-title">猜中未来需求的概率</div><div class="toy-mono">' + (isSimple ? "不靠猜：等第 33 章\n真变化来了再精准重构" : "极低：预留了 XML 解析器\n结果来的是奇怪字段的 JSON") + '</div></div>' +
          '</div>' +
          '<div class="toy-alert ' + (isSimple ? "ok" : "bad") + '">' +
            (isSimple
              ? "✅ 30 分钟上线，3 个边界测试兜底，代码短到 5 分钟就能推倒重来——这就是最好的重构起点。"
              : "🚨 还没第二家供应商，就已经背上了 9 个类的阅读负担；更惨的是真实变化往往落在你没预留的那个接口上。") +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.s) { state.style = b.dataset.s; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 33 需求改变：有选择地重构 ---------------- */
  T.register({
    id: "ch33", num: "33", cat: "case",
    title: "茶叶店重构手术台 · 只在真的痛的地方动刀",
    chapter: "part-06/33-selective-refactoring.html",
    mission: "依次点击同一周到来的 3 个真实变化，把每个痛点精准对应到最小重构手段，看为什么不需要硬塞 23 种模式。",
    aha: "好重构像微创手术：输入格式变了只隔离读取与字段适配，校验规则变了只抽规则列表，输出去处变了只隔离写入——不碰没痛的地方。",
    render: function (root) {
      var CHANGES = [
        { id: "json", title: "变化 1：新供应商给 JSON（code/title/qty）", pain: "字段名和格式全变了，硬塞 if 会污染主流程", fix: "READERS 字典 + 字段适配函数（简单工厂 + 适配器思想）", untouched: "校验与报告逻辑一行不用改" },
        { id: "rule", title: "变化 2：新增“单价上限与停售 SKU”校验", pain: "check_row() 里校验条件越来越长，测试难隔离", fix: "独立规则函数列表 RULES（策略思想）", untouched: "CSV/JSON 读取与 SQLite 写入一行不用改" },
        { id: "sqlite", title: "变化 3：除了打印报告，还要落库 SQLite", pain: "主流程既算业务又拼 SQL，测试必须碰数据库", fix: "输出目标抽成可替换写入器（接口隔离 / 依赖注入）", untouched: "解析与校验逻辑全部零改动" }
      ];
      var state = { active: { json: true, rule: false, sqlite: false } };
      function draw() {
        var activeCount = Object.keys(state.active).filter(function (k) { return state.active[k]; }).length;
        root.innerHTML =
          '<div class="toy-row">' +
            CHANGES.map(function (c) {
              var on = !!state.active[c.id];
              return '<button class="toy-btn sm' + (on ? " active" : "") + '" data-c="' + c.id + '">' + (on ? "☑ " : "☐ ") + c.title + '</button>';
            }).join("") +
          '</div>' +
          '<div class="toy-pipe">' +
            '<span class="toy-node ' + (state.active.json ? "lit" : "") + '">1. 读取与适配' + (state.active.json ? " (CSV+JSON)" : " (仅CSV)") + '</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node ' + (state.active.rule ? "lit" : "") + '">2. 规则校验' + (state.active.rule ? " (RULES列表)" : " (基础检查)") + '</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node ' + (state.active.sqlite ? "lit" : "") + '">3. 结果输出' + (state.active.sqlite ? " (报告+SQLite)" : " (仅报告)") + '</span>' +
          '</div>' +
          (activeCount === 0
            ? '<div class="toy-alert ok">✅ 0 个变化发生：保持第 32 章的朴素单函数，不需要任何重构！</div>'
            : '<div class="toy-stack">' + CHANGES.filter(function (c) { return state.active[c.id]; }).map(function (c) {
                return '<div class="toy-stack-item ok"><div><strong>' + esc(c.title) + '</strong><div class="toy-muted">痛点：' + esc(c.pain) + ' → 精准方案：<code>' + esc(c.fix) + '</code>（' + esc(c.untouched) + '）</div></div></div>';
              }).join("") + '</div>');
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.c) { state.active[b.dataset.c] = !state.active[b.dataset.c]; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 34 回顾：能解释自己为什么这样写 ---------------- */
  T.register({
    id: "ch34", num: "34", cat: "case",
    title: "终极对照 · 设计 A（函数与数据）vs 设计 B（类体系）未来压力测试",
    chapter: "part-06/34-retrospective.html",
    mission: "设计 A 与设计 B 今天通过完全一样的测试。逐个点选 4 种不同的未来演化剧本，亲眼看“谁更好”是如何随未来变化方向而翻转的！",
    aha: "没有脱离未来假设的“最佳设计”。真正成熟的工程能力，是能清楚说出：我选这个方案押注了哪种变化，如果未来走反了，退路在哪里。",
    render: function (root) {
      var FUTURES = [
        { id: "xml", label: "剧本 1：下个月只加一种 XML 价目表", win: "A", a: "写 1 个 15 行函数挂进 READERS 字典，零继承开销。", b: "要新建 XmlImporter 子类并对齐基类签名，略重。" },
        { id: "state", label: "剧本 2：每个供应商需要独立 Token、限速器与断点续传状态", win: "B", a: "函数参数表开始膨胀，状态得靠字典或闭包到处透传。", b: "每个供应商类天然持有自己的会话与状态，结构清晰得多！" },
        { id: "rule", label: "剧本 3：运营每周增删 3 条小校验规则", win: "A", a: "每条规则就是 1 个 4 行纯函数，单测极快，新人 5 分钟上手。", b: "每加一条规则都得建类写 __init__，样板明显变多。" },
        { id: "audit", label: "剧本 4：所有导入器统一增加耗时监控、失败重试与审计日志", win: "B", a: "可以用装饰器包装，但多步骤钩子一多就得拼高阶函数。", b: "基类模板方法（第 21 章）天然把公共步骤与横切监控收拢在一处。" }
      ];
      var state = { sel: 0 };
      function draw() {
        var f = FUTURES[state.sel];
        root.innerHTML =
          '<div class="toy-row">' +
            FUTURES.map(function (x, i) {
              return '<button class="toy-btn sm' + (i === state.sel ? " active" : "") + '" data-i="' + i + '">' + x.label + '</button>';
            }).join("") +
          '</div>' +
          '<div class="toy-grid-2">' +
            '<div class="toy-card ' + (f.win === "A" ? "ok" : "") + '"><div class="toy-card-title"><span>设计 A：函数 + 数据字典（第 33 章）</span><span class="toy-pill ' + (f.win === "A" ? "ok" : "") + '">' + (f.win === "A" ? "本剧本更省心 ✓" : "可行但略吃力") + '</span></div><div class="toy-muted">' + esc(f.a) + '</div></div>' +
            '<div class="toy-card ' + (f.win === "B" ? "ok" : "") + '"><div class="toy-card-title"><span>设计 B：抽象基类 + 子类体系（第 34 章）</span><span class="toy-pill ' + (f.win === "B" ? "ok" : "") + '">' + (f.win === "B" ? "本剧本更省心 ✓" : "可行但略重") + '</span></div><div class="toy-muted">' + esc(f.b) + '</div></div>' +
          '</div>' +
          '<div class="toy-alert ok">🎯 结论：两种设计今天都正确。区别在于你对未来的判断——<strong>不要问“哪个更高级”，要问“下一次最可能变哪里”。</strong></div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.i !== undefined) { state.sel = Number(b.dataset.i); draw(); }
      });
      draw();
    }
  });
})();
