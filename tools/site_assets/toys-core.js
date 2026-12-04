/* Python 设计模式 · 2 分钟可交互网页玩具核心框架
   负责注册全书 34 章认知玩具、渲染统一外壳、记录学习进度，并在章节页与实验室自动挂载。 */
(function () {
  var STORAGE_KEY = "dp-toys-done-v1";
  var CAT_NAME = {
    base: "基础思维",
    create: "创建型",
    struct: "结构型",
    behav: "行为型",
    py: "Python 视角",
    case: "实战重构"
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  function loadDone() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveDone(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function isDone(id) {
    return !!loadDone()[id];
  }

  function toggleDone(id) {
    var map = loadDone();
    if (map[id]) delete map[id];
    else map[id] = true;
    saveDone(map);
    document.dispatchEvent(new CustomEvent("dp-toy-progress", { detail: { id: id, done: !!map[id], count: Object.keys(map).length } }));
    return !!map[id];
  }

  var registry = {};
  var order = [];

  function register(spec) {
    registry[spec.id] = spec;
    if (order.indexOf(spec.id) === -1) order.push(spec.id);
    order.sort(function (a, b) {
      return Number(registry[a].num) - Number(registry[b].num);
    });
  }

  function mount(container, id, opts) {
    opts = opts || {};
    var spec = registry[id];
    if (!spec || !container) return;
    var root = document.body.dataset.root || "";
    var done = isDone(id);
    var labLink = opts.inLab
      ? (spec.chapter ? '<a class="toy-link" href="../book/' + spec.chapter + '">📖 读第 ' + spec.num + ' 章</a>' : "")
      : '<a class="toy-link" href="' + root + '../playground/index.html#' + id + '">🎮 实验室全屏玩</a>';

    container.className = "toy-box";
    container.dataset.cat = spec.cat;
    container.innerHTML =
      '<div class="toy-head">' +
        '<div class="toy-head-left">' +
          '<span class="toy-badge">第 ' + spec.num + ' 章 · ' + (CAT_NAME[spec.cat] || spec.cat) + '</span>' +
          '<span class="toy-title">' + esc(spec.title) + '</span>' +
        '</div>' +
        '<div class="toy-head-right">' + labLink + '</div>' +
      '</div>' +
      '<div class="toy-mission"><b>2 分钟玩法：</b>' + esc(spec.mission) + '</div>' +
      '<div class="toy-stage"></div>' +
      '<div class="toy-foot">' +
        '<div class="toy-insight"><strong>悟懂要点：</strong>' + esc(spec.aha) + '</div>' +
        '<button type="button" class="toy-done-btn' + (done ? ' is-done' : '') + '">' +
          (done ? '✓ 已悟懂' : '💡 玩懂了，打卡') +
        '</button>' +
      '</div>';

    var stage = container.querySelector(".toy-stage");
    var doneBtn = container.querySelector(".toy-done-btn");
    doneBtn.addEventListener("click", function () {
      var now = toggleDone(id);
      doneBtn.classList.toggle("is-done", now);
      doneBtn.textContent = now ? "✓ 已悟懂" : "💡 玩懂了，打卡";
    });

    spec.render(stage, { esc: esc });
  }

  function mountAll() {
    var nodes = document.querySelectorAll("[data-toy]");
    Array.prototype.forEach.call(nodes, function (el) {
      if (el.dataset.toyMounted) return;
      el.dataset.toyMounted = "1";
      mount(el, el.dataset.toy, { inLab: el.dataset.toyMode === "lab" });
    });
  }

  window.DP_TOYS = {
    esc: esc,
    register: register,
    mount: mount,
    mountAll: mountAll,
    get: function (id) { return registry[id]; },
    list: function () { return order.map(function (id) { return registry[id]; }); },
    isDone: isDone,
    doneCount: function () { return Object.keys(loadDone()).length; },
    catName: CAT_NAME
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAll);
  } else {
    setTimeout(mountAll, 0);
  }
})();
