/* Python 设计模式 · 交互玩具原型（下篇：行为型 17-27） */
(function () {
  var T = window.DP_TOYS;
  if (!T) return;
  var esc = T.esc;

  /* ---------------- 17 策略 ---------------- */
  T.register({
    id: "ch17", num: "17", cat: "behav",
    title: "策略 · 网店运费“改价事故模拟器”",
    chapter: "part-04/17-strategy.html",
    mission: "先点「📈 续重费涨到 3 元」，看左边复制粘贴版如何引发“客服报价 ≠ 结算实付”客诉；再切到策略模式并试试「🎉 会员日 partial」。",
    aha: "策略解决的往往不是 if 太多，而是同一套可替换规则在多处重复维护；在 Python 里单操作策略直接传函数 + partial 就够了。",
    render: function (root) {
      var state = { mode: "copy", extraKgFee: 2, memberDay: false, weightKg: 3, subtotal: 68 };
      root.innerHTML =
        '<div class="toy-row" data-out="top-btns"></div>' +
        '<div class="toy-slider-row"><span>包裹重量：</span><input type="range" min="1" max="6" value="3" data-sl="w"><strong data-out="w">3 kg</strong></div>' +
        '<div class="toy-slider-row"><span>商品金额：</span><input type="range" min="30" max="120" step="2" value="68" data-sl="s"><strong data-out="s">¥ 68</strong></div>' +
        '<div data-out="view" style="display:grid;gap:12px"></div>';
      var topEl = root.querySelector('[data-out="top-btns"]');
      var wOut = root.querySelector('[data-out="w"]');
      var sOut = root.querySelector('[data-out="s"]');
      var viewEl = root.querySelector('[data-out="view"]');

      function draw() {
        wOut.textContent = state.weightKg + " kg";
        sOut.textContent = "¥ " + state.subtotal;
        topEl.innerHTML =
          '<button class="toy-btn' + (state.mode === "copy" ? " active" : "") + '" data-m="copy">复制粘贴版（两处各写公式）</button>' +
          '<button class="toy-btn' + (state.mode === "strat" ? " active" : "") + '" data-m="strat">策略对象 / partial 版（唯一出处）</button>' +
          '<button class="toy-btn ' + (state.extraKgFee === 3 ? "warn" : "primary") + '" data-rate="1">' + (state.extraKgFee === 2 ? "📈 把续重费从 2 元涨到 3 元" : "↩ 续重费改回 2 元") + '</button>' +
          '<button class="toy-btn ' + (state.memberDay ? "ok" : "") + '" data-mem="1">' + (state.memberDay ? "✓ 会员日：满 59 包邮 (partial)" : "🎉 开启会员日满 59 包邮") + '</button>';
        var freeOver = state.memberDay ? 59 : 99;
        var checkout = state.subtotal >= freeOver ? 0 : 8 + (state.weightKg - 1) * state.extraKgFee;
        var quote = state.mode === "copy"
          ? (state.subtotal >= 99 ? 0 : 8 + (state.weightKg - 1) * 2)
          : checkout;
        var mismatch = checkout !== quote;
        viewEl.innerHTML =
          '<div class="toy-grid-2">' +
            '<div class="toy-card ' + (mismatch ? "bad" : "ok") + '"><div class="toy-card-title"><span>🎧 客服报价页 quote_all()</span><span class="toy-pill">¥ ' + quote + '.00</span></div><div class="toy-muted">' + (state.mode === "copy" ? "硬编码旧费率：续重 2 元 / 满 99 包邮" : "调用同一策略对象：续重 " + state.extraKgFee + " 元 / 满 " + freeOver + " 包邮") + '</div></div>' +
            '<div class="toy-card ' + (mismatch ? "bad" : "ok") + '"><div class="toy-card-title"><span>🛒 顾客结算页 checkout_fee()</span><span class="toy-pill">¥ ' + checkout + '.00</span></div><div class="toy-muted">使用新费率：续重 ' + state.extraKgFee + ' 元 / 满 ' + freeOver + ' 包邮</div></div>' +
          '</div>' +
          (mismatch ? '<div class="toy-alert bad">🚨 客诉爆炸！客服给顾客报价 ¥' + quote + '，顾客结算却要付 ¥' + checkout + '！因为两处各自复制了一份规则！</div>' : '<div class="toy-alert ok">✅ 两页永远一致：所有页面都插着同一张策略卡带。</div>');
      }
      topEl.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { state.mode = b.dataset.m; draw(); }
        if (b.dataset.rate) { state.extraKgFee = state.extraKgFee === 2 ? 3 : 2; draw(); }
        if (b.dataset.mem) { state.memberDay = !state.memberDay; draw(); }
      });
      root.addEventListener("input", function (e) {
        if (e.target.dataset.sl === "w") { state.weightKg = Number(e.target.value); draw(); }
        if (e.target.dataset.sl === "s") { state.subtotal = Number(e.target.value); draw(); }
      });
      draw();
    }
  });

  /* ---------------- 18 观察者 ---------------- */
  T.register({
    id: "ch18", num: "18", cat: "behav",
    title: "观察者 · 温室温度传感器广播站",
    chapter: "part-04/18-observer.html",
    mission: "把温度拖过 30°C 观察订阅者依次响应；再打开「💥 模拟日志本故障」，对比“朴素循环”和“错误隔离”的区别！",
    aha: "观察者让传感器只管广播事件而不认识下游；真正靠谱的实现还必须约定通知顺序、退订安全和错误隔离。",
    render: function (root) {
      var state = { temp: 26, isolate: false, logCrash: false, subs: { fan: true, logger: true, alert: true } };
      root.innerHTML =
        '<div class="toy-slider-row"><span>温室温度：</span><input type="range" min="18" max="40" value="26"><strong data-out="t">26 °C</strong></div>' +
        '<div data-out="ctrl" style="display:grid;gap:10px"></div>' +
        '<div data-out="view" class="toy-stack"></div>';
      var tOut = root.querySelector('[data-out="t"]');
      var ctrlEl = root.querySelector('[data-out="ctrl"]');
      var viewEl = root.querySelector('[data-out="view"]');

      function draw() {
        tOut.textContent = state.temp + " °C";
        ctrlEl.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm' + (state.logCrash ? " danger" : "") + '" data-crash="1">' + (state.logCrash ? "💥 日志本故障中" : "💥 模拟日志本抛异常") + '</button>' +
            '<button class="toy-btn sm' + (!state.isolate ? " active" : "") + '" data-iso="0">朴素 for 循环</button>' +
            '<button class="toy-btn sm' + (state.isolate ? " active" : "") + '" data-iso="1">错误隔离 (ExceptionGroup)</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<span class="toy-muted">订阅者：</span>' +
            [["fan", "🌀 排风扇"], ["logger", "📝 日志本"], ["alert", "🚨 高温告警"]].map(function (s) {
              return '<button class="toy-btn sm' + (state.subs[s[0]] ? " ok" : "") + '" data-sub="' + s[0] + '">' + (state.subs[s[0]] ? "☑ " : "☐ ") + s[1] + '</button>';
            }).join("") +
          '</div>';
        var hot = state.temp >= 30;
        var res = [];
        var stopped = false;
        if (state.subs.fan) res.push({ name: "🌀 排风扇", status: "ok", text: hot ? "已开启高速排风！" : "温度正常，待机中" });
        if (state.subs.logger) {
          if (state.logCrash) {
            res.push({ name: "📝 日志本", status: "bad", text: "💥 DiskFullError 写入失败！" });
            if (!state.isolate) stopped = true;
          } else {
            res.push({ name: "📝 日志本", status: "ok", text: "已记录：" + state.temp + "°C" });
          }
        }
        if (state.subs.alert) {
          if (stopped) res.push({ name: "🚨 高温告警", status: "bad", text: "☠️ 未收到通知！（被前一个崩溃的日志本中断了！）" });
          else res.push({ name: "🚨 高温告警", status: hot ? "warn" : "ok", text: hot ? "🔥 触发高温警报：发短信给管理员！" : "未达 30°C 阈值" });
        }
        viewEl.innerHTML = res.length ? res.map(function (r) {
          return '<div class="toy-stack-item ' + r.status + '"><strong>' + r.name + '</strong><span>' + esc(r.text) + '</span></div>';
        }).join("") : '<div class="toy-muted">当前没有任何订阅者。</div>';
      }
      root.querySelector('input[type="range"]').addEventListener("input", function (e) { state.temp = Number(e.target.value); draw(); });
      ctrlEl.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.crash) { state.logCrash = !state.logCrash; draw(); }
        if (b.dataset.iso !== undefined) { state.isolate = b.dataset.iso === "1"; draw(); }
        if (b.dataset.sub) { state.subs[b.dataset.sub] = !state.subs[b.dataset.sub]; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 19 命令 ---------------- */
  T.register({
    id: "ch19", num: "19", cat: "behav",
    title: "命令 · 五金仓库撤销栈 & 副作用边界",
    chapter: "part-04/19-command.html",
    mission: "依次点入库、出库、发补货邮件把命令压入历史栈；再连续点「↩ 撤销 Undo」，看库存精准回退、而邮件为何拦住你。",
    aha: "命令模式把操作封装成可排队、记录、撤销的对象；但现实里的外部副作用（发邮件/扣款）无法真正撤销。",
    render: function (root) {
      var state = { stock: 20, history: [], msg: "执行任意操作，把命令对象压入历史栈。", cls: "" };
      function exec(type) {
        if (type === "in") { state.stock += 10; state.history.push({ label: "📦 入库 +10", delta: 10, reversible: true }); state.msg = "已执行入库 +10，命令已入栈。"; state.cls = "ok"; }
        if (type === "out") {
          var actual = Math.min(5, state.stock);
          state.stock -= actual;
          state.history.push({ label: "📤 出库 -" + actual, delta: -actual, reversible: true });
          state.msg = "已执行出库 -" + actual + "，命令已入栈。";
          state.cls = "ok";
        }
        if (type === "mail") { state.history.push({ label: "📧 发送补货邮件给供应商", delta: 0, reversible: false }); state.msg = "邮件已发往外部服务器（不可撤销副作用）。"; state.cls = "warn"; }
        draw();
      }
      function undo() {
        if (!state.history.length) return;
        var top = state.history[state.history.length - 1];
        if (!top.reversible) {
          state.msg = "⚠️ 无法撤销！「" + top.label + "」已经产生外部副作用，只能发一封更正邮件补偿，不能时光倒流！";
          state.cls = "bad";
        } else {
          state.history.pop();
          state.stock -= top.delta;
          state.msg = "↩ 已撤销「" + top.label + "」，库存回退到 " + state.stock + "。";
          state.cls = "ok";
        }
        draw();
      }
      function draw() {
        root.innerHTML =
          '<div class="toy-row">' +
            '<span class="toy-pill">🔩 螺丝库存：' + state.stock + ' 箱</span>' +
            '<button class="toy-btn sm primary" data-cmd="in">📦 入库 +10</button>' +
            '<button class="toy-btn sm primary" data-cmd="out">📤 出库 -5</button>' +
            '<button class="toy-btn sm warn" data-cmd="mail">📧 发补货邮件</button>' +
            '<button class="toy-btn sm" data-undo="1" ' + (state.history.length ? "" : "disabled") + '>↩ 撤销 Undo</button>' +
            '<button class="toy-btn sm" data-reset="1">重置</button>' +
          '</div>' +
          '<div class="toy-alert ' + state.cls + '">' + esc(state.msg) + '</div>' +
          '<div class="toy-stack">' +
            (state.history.length ? state.history.slice().reverse().map(function (c, i) {
              return '<div class="toy-stack-item ' + (c.reversible ? "" : "warn") + '"><span>#' + (state.history.length - i) + ' ' + c.label + '</span><span class="toy-pill ' + (c.reversible ? "ok" : "bad") + '">' + (c.reversible ? "可撤销" : "不可逆副作用") + '</span></div>';
            }).join("") : '<div class="toy-muted">历史命令栈为空。</div>') +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.cmd) exec(b.dataset.cmd);
        if (b.dataset.undo) undo();
        if (b.dataset.reset) { state.stock = 20; state.history = []; state.msg = "已重置库存与命令栈。"; state.cls = ""; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 20 状态 ---------------- */
  T.register({
    id: "ch20", num: "20", cat: "behav",
    title: "状态 · 会议室预订状态机棋盘",
    chapter: "part-04/20-state.html",
    mission: "点击下方操作按钮驱动会议室在 4 个状态间流转；故意在“空闲”时点“签到”或在“使用中”点“审批”，看当前状态如何当场拦截。",
    aha: "状态模式把分散在各方法里的 if state == ... 拆成独立状态对象（或 Python 转换表），每个状态只管自己的合法转移。",
    render: function (root) {
      var NAMES = { free: "空闲 Free", pending: "待审批 Pending", booked: "已预订 Booked", in_use: "使用中 InUse" };
      var TRANS = {
        free: { reserve: "pending" },
        pending: { approve: "booked", cancel: "free" },
        booked: { checkin: "in_use", timeout: "free", cancel: "free" },
        in_use: { finish: "free" }
      };
      var ACTS = [
        ["reserve", "📝 提交预订"], ["approve", "✅ 审批通过"],
        ["checkin", "🚪 签到入场"], ["timeout", "⏰ 超时释放"],
        ["finish", "🏁 结束离场"], ["cancel", "❌ 取消预订"]
      ];
      var state = { cur: "free", msg: "当前空闲，试着点「提交预订」，或者故意点「签到入场」看拦截。", cls: "" };
      function trigger(act, label) {
        var next = TRANS[state.cur][act];
        if (!next) {
          state.cls = "bad";
          state.msg = "⛔ 非法操作！当前状态「" + NAMES[state.cur] + "」拒绝执行「" + label + "」。";
        } else {
          var prev = NAMES[state.cur];
          state.cur = next;
          state.cls = "ok";
          state.msg = "✅ 状态转移：" + prev + " —(" + label + ")→ " + NAMES[next];
        }
        draw();
      }
      function draw() {
        root.innerHTML =
          '<div class="toy-pipe">' +
            ["free", "pending", "booked", "in_use"].map(function (k, idx) {
              return (idx ? '<span class="toy-arrow">→</span>' : "") + '<span class="toy-node' + (state.cur === k ? " ok" : "") + '">' + NAMES[k] + (state.cur === k ? " ●" : "") + '</span>';
            }).join("") +
          '</div>' +
          '<div class="toy-row">' +
            ACTS.map(function (a) {
              var ok = !!TRANS[state.cur][a[0]];
              return '<button class="toy-btn sm' + (ok ? " primary" : "") + '" data-act="' + a[0] + '" data-lbl="' + a[1] + '">' + a[1] + '</button>';
            }).join("") +
          '</div>' +
          '<div class="toy-alert ' + state.cls + '">' + esc(state.msg) + '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b || !b.dataset.act) return;
        trigger(b.dataset.act, b.dataset.lbl);
      });
      draw();
    }
  });

  /* ---------------- 21 模板方法 ---------------- */
  T.register({
    id: "ch21", num: "21", cat: "behav",
    title: "模板方法 · 跳水 vs 歌手比赛计分流水线",
    chapter: "part-04/21-template-method.html",
    mission: "切换「🤿 跳水比赛」与「🎤 歌手比赛」，并点击「🎲 制造同分并列」，观察 4 步骨架中只有第 3 步钩子被替换、其余步骤共享。",
    aha: "模板方法把公共主干（含同分并列排名）锁在父类只写一次，子类只需填写差异步骤；在 Python 里也可以直接传步骤函数。",
    render: function (root) {
      var state = { kind: "diving", tieCase: false };
      function getPlayers() {
        if (state.tieCase) {
          return [
            { name: "选手甲", scores: [9.0, 9.0, 9.0, 9.0, 8.5], diff: 3.0 },
            { name: "选手乙", scores: [9.5, 9.0, 9.0, 9.0, 8.0], diff: 3.0 },
            { name: "选手丙", scores: [8.5, 8.5, 8.5, 9.0, 8.0], diff: 3.0 }
          ];
        }
        return [
          { name: "选手甲", scores: [9.0, 8.5, 9.5, 9.0, 8.0], diff: 3.2 },
          { name: "选手乙", scores: [8.5, 9.0, 9.0, 9.5, 8.5], diff: 3.0 },
          { name: "选手丙", scores: [9.0, 9.0, 9.0, 9.0, 8.0], diff: 3.0 }
        ];
      }
      function calc(p) {
        var s = p.scores.slice().sort(function (a, b) { return a - b; });
        var trimmed = s.slice(1, -1);
        var sum = trimmed.reduce(function (a, b) { return a + b; }, 0);
        return state.kind === "diving" ? +(sum * p.diff).toFixed(2) : +(sum / trimmed.length).toFixed(2);
      }
      function draw() {
        var ranked = getPlayers().map(function (p) { return { name: p.name, score: calc(p), diff: p.diff }; })
          .sort(function (a, b) { return b.score - a.score; });
        var lastRank = 1;
        var lines = ranked.map(function (r, idx) {
          if (idx > 0 && r.score < ranked[idx - 1].score) lastRank = idx + 1;
          return "第 " + lastRank + " 名：" + r.name + " —— " + r.score + " 分" + (idx > 0 && r.score === ranked[idx - 1].score ? "（并列）" : "");
        });
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn' + (state.kind === "diving" ? " active" : "") + '" data-k="diving">🤿 跳水比赛（去极值之和 × 难度系数）</button>' +
            '<button class="toy-btn' + (state.kind === "singer" ? " active" : "") + '" data-k="singer">🎤 歌手比赛（去极值取平均分）</button>' +
            '<button class="toy-btn sm' + (state.tieCase ? " ok" : "") + '" data-tie="1">' + (state.tieCase ? "✓ 同分并列测试数据" : "🎲 换一组同分并列数据") + '</button>' +
          '</div>' +
          '<div class="toy-pipe">' +
            '<span class="toy-node">1. 校验评委打分（固定）</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node">2. 去掉最高最低分（固定）</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node ok">3. ' + (state.kind === "diving" ? "钩子：sum × 难度系数" : "钩子：取平均分") + '</span><span class="toy-arrow">→</span>' +
            '<span class="toy-node">4. 同分并列排名（固定）</span>' +
          '</div>' +
          '<div class="toy-mono">' + esc(lines.join("\n")) + '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.k) { state.kind = b.dataset.k; draw(); }
        if (b.dataset.tie) { state.tieCase = !state.tieCase; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 22 责任链 ---------------- */
  T.register({
    id: "ch22", num: "22", cat: "behav",
    title: "责任链 · 智能音箱语音安检流水线",
    chapter: "part-04/22-chain-of-responsibility.html",
    mission: "打开「🔒 儿童锁」并发送「买游戏皮肤」看它被第一关拦截；再点「↕ 把儿童锁移到后面」亲眼看顺序颠倒如何让儿童锁形同虚设！",
    aha: "责任链让请求依次试过每个处理者，但链条顺序决定拦截是否生效；在 Python 里用普通函数列表遍历最清爽。",
    render: function (root) {
      var state = { childLock: true, lockFirst: true, cmd: "买 500 元游戏皮肤" };
      var CMDS = ["播放儿歌", "买 500 元游戏皮肤", "明天天气怎么样", "把客厅灯调暗"];
      function run() {
        var chain = state.lockFirst
          ? ["lock", "music", "shop", "fallback"]
          : ["music", "shop", "lock", "fallback"];
        var trace = [];
        var handled = "";
        for (var i = 0; i < chain.length; i++) {
          var node = chain[i];
          if (node === "lock") {
            if (state.childLock && state.cmd.indexOf("买") !== -1) {
              trace.push({ id: "lock", name: "🔒 儿童锁", status: "bad", note: "拦截付费！" });
              handled = "🛡️ 已被儿童锁拦截：禁止未经授权的购物指令。"; break;
            }
            trace.push({ id: "lock", name: "🔒 儿童锁", status: "lit", note: "放行" });
          } else if (node === "music") {
            if (state.cmd.indexOf("播放") !== -1) {
              trace.push({ id: "music", name: "🎵 音乐处理", status: "ok", note: "已接单" });
              handled = "🎵 正在为你播放儿歌……"; break;
            }
            trace.push({ id: "music", name: "🎵 音乐处理", status: "lit", note: "跳过" });
          } else if (node === "shop") {
            if (state.cmd.indexOf("买") !== -1) {
              trace.push({ id: "shop", name: "🛍️ 购物处理", status: state.childLock ? "bad" : "ok", note: "扣款下单！" });
              handled = state.childLock ? "😱 惨案！虽然开了儿童锁，但儿童锁排在购物后面，500 元已经扣款成功！" : "🛍️ 已下单：500 元游戏皮肤。"; break;
            }
            trace.push({ id: "shop", name: "🛍️ 购物处理", status: "lit", note: "跳过" });
          } else {
            trace.push({ id: "fallback", name: "💬 兜底回复", status: "warn", note: "兜底" });
            handled = "💬 抱歉，我还听不懂「" + state.cmd + "」。";
          }
        }
        return { trace: trace, handled: handled };
      }
      function draw() {
        var r = run();
        var bad = r.handled.indexOf("😱") === 0;
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn sm' + (state.childLock ? " ok" : "") + '" data-lock="1">' + (state.childLock ? "🔒 儿童锁：已开启" : "🔓 儿童锁：已关闭") + '</button>' +
            '<button class="toy-btn sm primary" data-ord="1">↕ ' + (state.lockFirst ? "把儿童锁移到购物后面（试错）" : "把儿童锁移回最前面（修复）") + '</button>' +
          '</div>' +
          '<div class="toy-row">' +
            '<span class="toy-muted">发语音：</span>' +
            CMDS.map(function (c) { return '<button class="toy-btn sm' + (state.cmd === c ? " active" : "") + '" data-cmd="' + c + '">' + c + '</button>'; }).join("") +
          '</div>' +
          '<div class="toy-pipe">' +
            r.trace.map(function (t, i) {
              return (i ? '<span class="toy-arrow">→</span>' : "") + '<span class="toy-node ' + t.status + '">' + t.name + ' <small>(' + t.note + ')</small></span>';
            }).join("") +
          '</div>' +
          '<div class="toy-alert ' + (bad ? "bad" : "ok") + '">' + esc(r.handled) + '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.lock) { state.childLock = !state.childLock; draw(); }
        if (b.dataset.ord) { state.lockFirst = !state.lockFirst; draw(); }
        if (b.dataset.cmd) { state.cmd = b.dataset.cmd; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 23 迭代器 ---------------- */
  T.register({
    id: "ch23", num: "23", cat: "behav",
    title: "迭代器 · 分页云相册按需翻页机",
    chapter: "part-04/23-iterator.html",
    mission: "先点「一次性 list() 全拉」看 5 次网络请求瞬间拉满；再点「重置」后用「next() 逐张拉取」，只看 3 张就停下看看省了多少流量！",
    aha: "迭代器（在 Python 里通常是一个 yield 生成器）让你用统一 for 循环按需拉取分页数据，随时停止就不浪费后面的请求。",
    render: function (root) {
      var TOTAL = 15, PAGE_SIZE = 3;
      var state = { fetchedPages: 0, shown: 0 };
      function draw() {
        var pct = (state.fetchedPages / 5) * 100;
        var savedPages = 5 - state.fetchedPages;
        var photos = [];
        for (var i = 1; i <= state.shown; i++) photos.push('<span class="toy-pill ok">🖼️ 照片 #' + i + '</span>');
        root.innerHTML =
          '<div class="toy-row">' +
            '<button class="toy-btn danger" data-act="all">📦 一次性 list() 拉全部 15 张</button>' +
            '<button class="toy-btn primary" data-act="next" ' + (state.shown >= TOTAL ? "disabled" : "") + '>▶ next() 按需取下一张</button>' +
            '<button class="toy-btn sm" data-act="reset">重置</button>' +
            (state.shown > 0 && savedPages > 0 ? '<span class="toy-pill ok">⚡ 随时停止可省 ' + savedPages + ' 次请求</span>' : "") +
          '</div>' +
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title"><span>网络翻页请求次数</span><span class="toy-pill ' + (state.fetchedPages >= 5 ? "bad" : "ok") + '">' + state.fetchedPages + ' / 5 页</span></div>' +
              '<div class="toy-meter"><div class="toy-meter-fill ' + (state.fetchedPages >= 5 ? "bad" : "ok") + '" style="width:' + pct + '%"></div></div>' +
              '<div class="toy-muted">每页 3 张；按需生成器只会在当前页耗尽时才发下一次请求。</div></div>' +
            '<div class="toy-card"><div class="toy-card-title"><span>已展示给用户的照片</span><span class="toy-pill">' + state.shown + ' / ' + TOTAL + '</span></div>' +
              '<div class="toy-row">' + (photos.length ? photos.join("") : '<span class="toy-muted">尚未拉取</span>') + '</div></div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.act === "all") { state.fetchedPages = 5; state.shown = TOTAL; draw(); }
        if (b.dataset.act === "next" && state.shown < TOTAL) {
          state.shown++;
          state.fetchedPages = Math.ceil(state.shown / PAGE_SIZE);
          draw();
        }
        if (b.dataset.act === "reset") { state.fetchedPages = 0; state.shown = 0; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 24 中介者 ---------------- */
  T.register({
    id: "ch24", num: "24", cat: "behav",
    title: "中介者 · 机票表单“蜘蛛网解耦器”",
    chapter: "part-04/24-mediator.html",
    mission: "切换「国内/国际航线」与「单程/往返」并输入护照号，观察所有控件如何只向中间 Mediator 汇报、由塔台统一刷新界面。",
    aha: "中介者把 N 个控件两两互连的蜘蛛网收拢成星形结构；但如果把所有业务都塞进去，中介者也会膨胀成上帝对象。",
    render: function (root) {
      var state = { intl: false, roundTrip: false, passport: "", view: "mediator" };
      root.innerHTML =
        '<div class="toy-row" data-out="view-tabs"></div>' +
        '<div class="toy-grid-2">' +
          '<div class="toy-card"><div class="toy-card-title">机票预订表单</div>' +
            '<div class="toy-row" data-out="form-btns"></div>' +
            '<input class="toy-input" data-out="pass-input" placeholder="国际航线必填护照号（至少4位）" hidden>' +
            '<div class="toy-muted" data-out="pass-hint">国内航线：护照栏自动隐藏</div>' +
            '<button class="toy-btn" data-out="search-btn">🔍 查询航班</button>' +
          '</div>' +
          '<div class="toy-card" data-out="graph"></div>' +
        '</div>';
      var tabsEl = root.querySelector('[data-out="view-tabs"]');
      var btnsEl = root.querySelector('[data-out="form-btns"]');
      var passInput = root.querySelector('[data-out="pass-input"]');
      var passHint = root.querySelector('[data-out="pass-hint"]');
      var searchBtn = root.querySelector('[data-out="search-btn"]');
      var graphEl = root.querySelector('[data-out="graph"]');

      function draw() {
        var canSearch = !state.intl || state.passport.trim().length >= 4;
        tabsEl.innerHTML =
          '<button class="toy-btn sm' + (state.view === "mesh" ? " active" : "") + '" data-v="mesh">🕸️ 无中介者（6 条两两互连）</button>' +
          '<button class="toy-btn sm' + (state.view === "mediator" ? " active" : "") + '" data-v="mediator">🎯 中介者塔台（4 条星形连线）</button>';
        btnsEl.innerHTML =
          '<button class="toy-btn sm' + (!state.intl ? " primary" : "") + '" data-intl="0">国内航线</button>' +
          '<button class="toy-btn sm' + (state.intl ? " primary" : "") + '" data-intl="1">✈️ 国际航线</button>' +
          '<button class="toy-btn sm' + (state.roundTrip ? " ok" : "") + '" data-rt="1">' + (state.roundTrip ? "☑ 往返" : "☐ 单程") + '</button>';
        passInput.hidden = !state.intl;
        passHint.hidden = state.intl;
        searchBtn.disabled = !canSearch;
        searchBtn.className = "toy-btn" + (canSearch ? " ok" : "");
        searchBtn.textContent = canSearch ? "🔍 查询航班（已就绪）" : "🔍 查询航班（请先填至少 4 位护照号）";
        graphEl.className = "toy-card " + (state.view === "mediator" ? "ok" : "warn");
        graphEl.innerHTML =
          '<div class="toy-card-title">协作关系图</div>' +
          '<div class="toy-mono">' + (state.view === "mediator"
            ? " [航线] ──┐\n [往返] ──┼──▶ 🎯 FormMediator ──▶ 统一刷新全部控件\n [护照] ──┘\n\n控件互不认识，联动规则集中在一处！"
            : " [航线] ↔ [护照] ↔ [查询按钮]\n    ↕        ↕         ↕\n [往返] ↔ [返程日期] ←─┘\n\n改一条联动规则要顺着回调跳 4 个类！") +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.v) { state.view = b.dataset.v; draw(); }
        if (b.dataset.intl !== undefined) { state.intl = b.dataset.intl === "1"; draw(); if (state.intl) passInput.focus(); }
        if (b.dataset.rt) { state.roundTrip = !state.roundTrip; draw(); }
      });
      passInput.addEventListener("input", function () { state.passport = passInput.value; draw(); });
      draw();
    }
  });

  /* ---------------- 25 备忘录 ---------------- */
  T.register({
    id: "ch25", num: "25", cat: "behav",
    title: "备忘录 · 农场小游戏时光倒流机",
    chapter: "part-04/25-memento.html",
    mission: "先种菜、点「💾 保存黑盒存档」，再点「🌧️ 遭遇暴雨翻车」让金币清零，最后点存档槽一键「⏪ 读档」时光倒流！也可以试试「🕵️ 外部偷改存档」。",
    aha: "备忘录把完整状态打包成不可篡改的独立快照交给管理者保管，读档时原样恢复且不暴露内部细节。",
    render: function (root) {
      var state = { day: 1, gold: 100, crops: 2, saves: [], msg: "先点「保存存档」，再试试遭遇暴雨翻车！", cls: "" };
      function draw() {
        root.innerHTML =
          '<div class="toy-row">' +
            '<span class="toy-pill">📅 第 ' + state.day + ' 天</span>' +
            '<span class="toy-pill ok">💰 金币：' + state.gold + '</span>' +
            '<span class="toy-pill">🌾 作物：' + state.crops + ' 块</span>' +
          '</div>' +
          '<div class="toy-row">' +
            '<button class="toy-btn sm primary" data-act="plant">🌱 种菜 (-20金/+1田)</button>' +
            '<button class="toy-btn sm ok" data-act="harvest">🌾 丰收 (+50金)</button>' +
            '<button class="toy-btn sm danger" data-act="storm">🌧️ 遭遇暴雨翻车！</button>' +
            '<button class="toy-btn sm" data-act="save">💾 保存黑盒存档</button>' +
          '</div>' +
          '<div class="toy-alert ' + state.cls + '">' + esc(state.msg) + '</div>' +
          '<div class="toy-stack">' +
            (state.saves.length ? state.saves.map(function (s, idx) {
              return '<div class="toy-stack-item"><span>🔒 存档 #' + (idx + 1) + '（' + s.label + '）</span>' +
                '<span class="toy-row"><button class="toy-btn sm" data-tamper="' + idx + '">🕵️ 外部偷改</button><button class="toy-btn sm ok" data-load="' + idx + '">⏪ 读档</button></span></div>';
            }).join("") : '<div class="toy-muted">暂无存档。点击「💾 保存黑盒存档」创建快照。</div>') +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.act === "plant") { state.day++; state.gold = Math.max(0, state.gold - 20); state.crops++; state.cls = ""; state.msg = "种下了一块新田。"; draw(); }
        if (b.dataset.act === "harvest") { state.day++; state.gold += 50; state.cls = "ok"; state.msg = "大丰收！金币 +50。"; draw(); }
        if (b.dataset.act === "storm") { state.day++; state.gold = 0; state.crops = 0; state.cls = "bad"; state.msg = "⛈️ 暴雨冲毁了农场！金币和作物全归零——快点下方存档时光倒流！"; draw(); }
        if (b.dataset.act === "save") {
          state.saves.push({ day: state.day, gold: state.gold, crops: state.crops, label: "第 " + state.day + " 天快照" });
          state.cls = "ok"; state.msg = "💾 已保存不可变黑盒快照（后续修改不会污染这份存档）。";
          draw();
        }
        if (b.dataset.tamper !== undefined) {
          state.cls = "bad";
          state.msg = "🛡️ FrozenInstanceError！存档是不可变黑盒快照，外部管理者无法偷改里面的金币数！";
          draw();
        }
        if (b.dataset.load !== undefined) {
          var s = state.saves[Number(b.dataset.load)];
          state.day = s.day; state.gold = s.gold; state.crops = s.crops;
          state.cls = "ok"; state.msg = "⏪ 时光倒流成功！已完整恢复到「" + s.label + "」。";
          draw();
        }
      });
      draw();
    }
  });

  /* ---------------- 26 访问者 ---------------- */
  T.register({
    id: "ch26", num: "26", cat: "behav",
    title: "访问者 · 文章内容块双分派扫描仪",
    chapter: "part-04/26-visitor.html",
    mission: "依次派出 3 位 Visitor 巡检员扫过 4 种内容块；再点「⚠️ 试试新增 Video 节点」，感受访问者模式的真实代价！",
    aha: "当节点种类固定而操作不断增加时，访问者把每个操作收拢在一个类里；一旦节点频繁新增，所有访问者都要一起改。",
    render: function (root) {
      var BLOCKS = [
        { type: "Heading", text: "Python 设计模式导读" },
        { type: "Paragraph", text: "不从模式名称开始，而从它要解决的问题开始。" },
        { type: "Image", src: "map.png", alt: "" },
        { type: "Code", text: "def total(items): return sum(items)" }
      ];
      var state = { visitor: "words", addVideo: false };
      function scan() {
        var list = state.addVideo ? BLOCKS.concat([{ type: "Video", src: "demo.mp4" }]) : BLOCKS;
        if (state.visitor === "words") {
          var count = list.reduce(function (acc, b) { return acc + (b.text ? b.text.length : 0); }, 0);
          return { title: "🔢 WordCountVisitor", items: list.map(function (b) { return b.type === "Video" ? "Video → ❌ 缺少 visit_video()！" : b.type + " → +" + (b.text ? b.text.length : 0) + " 字"; }), summary: state.addVideo ? "⚠️ 新增 1 种 Video 节点，全部 3 个 Visitor 都必须补写 visit_video()！" : "总字符数：" + count + " 字（图片跳过）" };
        }
        if (state.visitor === "a11y") {
          return { title: "♿ AccessibilityVisitor", items: list.map(function (b) { return b.type === "Video" ? "Video → ❌ 缺少 visit_video()！" : (b.type === "Image" && !b.alt ? "Image → ⚠️ 缺少 alt 替代文本！" : b.type + " → ✓ 通过"); }), summary: state.addVideo ? "⚠️ 同样报错：必须修改所有已有 Visitor！" : "发现 1 处无障碍问题：map.png 缺少 alt 描述。" };
        }
        return { title: "🌐 HtmlExportVisitor", items: list.map(function (b) { return b.type === "Video" ? "Video → ❌ 缺少 visit_video()！" : b.type + " → 导出 HTML"; }), summary: state.addVideo ? "⚠️ 3 个 Visitor 全都要改——这就是访问者最怕“节点种类常变”的原因！" : "已导出完整 HTML 片段，4 个节点类一行未改。" };
      }
      function draw() {
        var r = scan();
        var list = state.addVideo ? BLOCKS.concat([{ type: "Video", src: "demo.mp4" }]) : BLOCKS;
        root.innerHTML =
          '<div class="toy-row">' +
            '<span class="toy-muted">派出巡检员：</span>' +
            [["words", "🔢 字数统计员"], ["a11y", "♿ 无障碍检查员"], ["html", "🌐 HTML 导出员"]].map(function (v) {
              return '<button class="toy-btn sm' + (state.visitor === v[0] ? " active" : "") + '" data-v="' + v[0] + '">' + v[1] + '</button>';
            }).join("") +
            '<button class="toy-btn sm' + (state.addVideo ? " danger" : "") + '" data-vid="1">' + (state.addVideo ? "↩ 移除 Video 节点" : "⚠️ 试试新增 Video 节点") + '</button>' +
          '</div>' +
          '<div class="toy-grid-2">' +
            '<div class="toy-card"><div class="toy-card-title">文章结构（' + list.length + ' 种节点）</div>' +
              list.map(function (b) { return '<div class="toy-stack-item ' + (b.type === "Video" ? "bad" : "") + '"><strong>' + b.type + '</strong><span class="toy-muted">' + esc(b.text || b.src) + '</span></div>'; }).join("") +
            '</div>' +
            '<div class="toy-card ' + (state.addVideo ? "bad" : "ok") + '"><div class="toy-card-title">' + r.title + ' 扫描结果</div>' +
              r.items.map(function (line) { return '<div class="toy-stack-item ' + (line.indexOf("❌") !== -1 ? "bad" : (line.indexOf("⚠️") !== -1 ? "warn" : "")) + '">' + esc(line) + '</div>'; }).join("") +
              '<div class="toy-alert ' + (state.addVideo ? "bad" : "ok") + '">' + esc(r.summary) + '</div>' +
            '</div>' +
          '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.v) { state.visitor = b.dataset.v; draw(); }
        if (b.dataset.vid) { state.addVideo = !state.addVideo; draw(); }
      });
      draw();
    }
  });

  /* ---------------- 27 解释器 ---------------- */
  T.register({
    id: "ch27", num: "27", cat: "behav",
    title: "解释器 · 活动规则安全 AST 求值器（拒绝 eval）",
    chapter: "part-04/27-interpreter.html",
    mission: "调整参与者年龄/VIP，自己修改下方规则表达式实时观察语法树求值；再点「☠️ 恶意注入攻击」看解释器当场拒绝危险代码！",
    aha: "解释器把极小受控语法拆成白名单 AST 节点求值——永远不要把用户输入交给 eval()；一旦规则变复杂，立刻换成熟解析库。",
    render: function (root) {
      var PRESETS = [
        "age >= 18 and vip",
        "age >= 21 or score >= 100",
        "__import__('os').system('rm -rf /')"
      ];
      var state = { age: 20, vip: true, score: 80, rule: PRESETS[0] };
      root.innerHTML =
        '<div class="toy-row" data-out="env"></div>' +
        '<div class="toy-row" data-out="presets"></div>' +
        '<input class="toy-input" data-out="rule-input" value="' + esc(state.rule) + '" aria-label="规则表达式">' +
        '<div data-out="ast"></div>';
      var envEl = root.querySelector('[data-out="env"]');
      var presetsEl = root.querySelector('[data-out="presets"]');
      var ruleInput = root.querySelector('[data-out="rule-input"]');
      var astEl = root.querySelector('[data-out="ast"]');

      function evaluate(rule) {
        var r = rule.trim();
        if (/__|import|eval|exec|open|system|\(|\)/.test(r)) {
          return { safe: false, error: "🛡️ 安全拦截！检测到非法语法或函数调用——本解释器只接受白名单比较与 and/or，绝不使用 eval()！" };
        }
        var env = { age: state.age, vip: state.vip, score: state.score };
        function evalAtom(tok) {
          tok = tok.trim();
          if (tok === "vip") return { label: "vip (" + env.vip + ")", val: env.vip };
          var m = tok.match(/^(age|score)\s*(>=|<=|>|<|==)\s*(\d+)$/);
          if (!m) return null;
          var lhs = env[m[1]], op = m[2], rhs = Number(m[3]);
          var ok = op === ">=" ? lhs >= rhs : op === "<=" ? lhs <= rhs : op === ">" ? lhs > rhs : op === "<" ? lhs < rhs : lhs === rhs;
          return { label: m[1] + "(" + lhs + ") " + op + " " + rhs, val: ok };
        }
        var op = r.indexOf(" and ") !== -1 ? "and" : (r.indexOf(" or ") !== -1 ? "or" : null);
        if (op) {
          var parts = r.split(" " + op + " ");
          if (parts.length !== 2) return { safe: false, error: "仅支持最多两个子条件的演示语法（如 age >= 18 and vip）。" };
          var a = evalAtom(parts[0]), b = evalAtom(parts[1]);
          if (!a || !b) return { safe: false, error: "无法解析的规则词法，仅允许变量 age / score / vip。" };
          return { safe: true, op: op, left: a, right: b, val: op === "and" ? (a.val && b.val) : (a.val || b.val) };
        }
        var single = evalAtom(r);
        if (!single) return { safe: false, error: "无法解析的规则词法，仅允许变量 age / score / vip。" };
        return { safe: true, op: null, left: single, val: single.val };
      }
      function draw() {
        envEl.innerHTML =
          '<span class="toy-pill">年龄：' + state.age + '</span>' +
          '<button class="toy-btn sm" data-age="-5">-5岁</button><button class="toy-btn sm" data-age="5">+5岁</button>' +
          '<button class="toy-btn sm' + (state.vip ? " ok" : "") + '" data-vip="1">' + (state.vip ? "⭐ VIP: True" : "VIP: False") + '</button>' +
          '<span class="toy-pill">积分：' + state.score + '</span>' +
          '<button class="toy-btn sm" data-sc="1">切换积分(80/120)</button>';
        presetsEl.innerHTML =
          '<button class="toy-btn sm' + (state.rule === PRESETS[0] ? " primary" : "") + '" data-r="0">age >= 18 and vip</button>' +
          '<button class="toy-btn sm' + (state.rule === PRESETS[1] ? " primary" : "") + '" data-r="1">age >= 21 or score >= 100</button>' +
          '<button class="toy-btn sm danger" data-r="2">☠️ 恶意注入攻击</button>';
        var res = evaluate(state.rule);
        astEl.innerHTML = !res.safe
          ? '<div class="toy-alert bad">' + esc(res.error) + '</div>'
          : '<div class="toy-pipe">' +
              '<span class="toy-node ' + (res.left.val ? "ok" : "bad") + '">' + esc(res.left.label) + ' → ' + res.left.val + '</span>' +
              (res.op ? '<span class="toy-arrow">' + res.op.toUpperCase() + '</span><span class="toy-node ' + (res.right.val ? "ok" : "bad") + '">' + esc(res.right.label) + ' → ' + res.right.val + '</span>' : "") +
              '<span class="toy-arrow">⇒</span>' +
              '<span class="toy-node ' + (res.val ? "ok" : "bad") + '">最终资格：' + (res.val ? "✅ 通过" : "❌ 不符合") + '</span>' +
            '</div>';
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.age) { state.age = Math.max(10, state.age + Number(b.dataset.age)); draw(); }
        if (b.dataset.vip) { state.vip = !state.vip; draw(); }
        if (b.dataset.sc) { state.score = state.score === 80 ? 120 : 80; draw(); }
        if (b.dataset.r !== undefined) { state.rule = PRESETS[Number(b.dataset.r)]; ruleInput.value = state.rule; draw(); }
      });
      ruleInput.addEventListener("input", function () { state.rule = ruleInput.value; draw(); });
      draw();
    }
  });
})();
