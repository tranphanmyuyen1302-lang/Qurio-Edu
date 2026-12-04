
(() => {
  "use strict";

  // =====================================
  // QURIO - ADAPTIVE LEARNING SYSTEM
  // =====================================

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  const BANK_BY_GRADE = window.QurioQuestionBank || {};

  const EMOJI = {
    math: "📐",
    physics: "⚡",
    informatics: "💻",
    chemistry: "🧪",
    biology: "🧬",
    english: "📖",
    history: "📜",
    geography: "🌍"
  };

  const STORAGE_KEY = "qurio_roadmap_v1";
  const GOAL_KEY = "qurio_goals_v2";

  let activeGrade = "11";
  let BANK = BANK_BY_GRADE[activeGrade];

  let subject = "math";
  let selected = 0;
  let records = {};
  let answers = {};
  let revision = 0;

  let testQuestions = [];
  let testSubject = "math";
  let testMode = "assessment";
  let testTopic = 0;
  let testGrade = "11";
  let testAccount = "";

  // =====================================
  // HÀM TIỆN ÍCH
  // =====================================

  function text(selector, value) {
    const el = $(selector);
    if (el) el.textContent = value;
  }

  function hidden(selector, value) {
    const el = $(selector);
    if (el) el.hidden = value;
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[ch]
    );
  }

  function toast(message) {
    const el = $("#roadToast");

    if (!el) {
      console.log(message);
      return;
    }

    el.textContent = message;
    el.style.display = "block";

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
      el.style.display = "none";
    }, 3300);
  }

  function readJSON(key, fallback = {}) {
    try {
      const data = JSON.parse(
        localStorage.getItem(key) || "null"
      );

      return data ?? fallback;

    } catch (_) {
      return fallback;
    }
  }

  function account() {
    const user = readJSON(
      "nguoiDungHienTai",
      {}
    );

    return String(
      user.email ||
      user.Email ||
      user.tenDangNhap ||
      "local"
    );
  }

  let loadedAccount = account();

  function storageKey(
    grade = activeGrade,
    user = loadedAccount
  ) {
    const base = STORAGE_KEY + "_" + user;

    return grade === "11"
      ? base
      : base + "_grade_" + grade;
  }

  function goalStorageKey() {
    const base = GOAL_KEY + "_" + loadedAccount;

    return activeGrade === "11"
      ? base
      : base + "_grade_" + activeGrade;
  }

  // =====================================
  // KIỂM TRA DỮ LIỆU
  // =====================================

  function normalizeRecords(data) {

    const result = {};

    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) return result;

    for (const id of Object.keys(BANK || {})) {

      const row = data[id];

      if (!row || !Array.isArray(row.scores)) {
        continue;
      }

      if (row.scores.length !== 5) {
        continue;
      }

      const scores = row.scores.map(value => {

        if (!Number.isFinite(value)) return null;

        return Math.max(
          0,
          Math.min(100, Math.round(value))
        );

      });

      result[id] = {
        scores,
        attempts: Math.max(
          0,
          Number(row.attempts) || 0
        ),
        updatedAt: String(row.updatedAt || ""),
        history: Array.isArray(row.history)
          ? row.history
              .filter(h => h && typeof h === "object")
              .slice(-50)
          : []
      };

    }

    return result;

  }

  function load() {
    return normalizeRecords(
      readJSON(storageKey(), {})
    );
  }

  // =====================================
  // LƯU DỮ LIỆU
  // =====================================

  function save() {

    if (account() !== loadedAccount) {

      toast("Tài khoản đã thay đổi. Hãy tải lại trang.");

      return false;

    }

    try {

      localStorage.setItem(
        storageKey(),
        JSON.stringify(records)
      );

      // Google Sheets hiện dùng cấu trúc Khối 11.

      if (activeGrade === "11") {

        const snapshot = JSON.parse(
          JSON.stringify(records)
        );

        window.dispatchEvent(
          new CustomEvent("qurio:learning-sync", {
            detail: {
              records: snapshot
            }
          })
        );

        if (
          typeof window.QurioLearningSync?.save
          === "function"
        ) {

          Promise.resolve(
            window.QurioLearningSync.save(snapshot)
          ).catch(error => {

            console.warn(
              "Qurio: Chưa đồng bộ được dữ liệu.",
              error
            );

          });

        }

      }

      return true;

    } catch (error) {

      console.error("Qurio save:", error);

      toast("Không thể lưu kết quả trên thiết bị.");

      return false;

    }

  }

  // =====================================
  // ĐỒNG BỘ KHỐI 11
  // =====================================

  async function refreshCloud() {

    if (activeGrade !== "11") return;

    if (
      typeof window.QurioLearningSync?.refresh
      !== "function"
    ) return;

    const oldAccount = loadedAccount;
    const oldRevision = revision;
    const oldRecords = JSON.stringify(records);

    try {

      const result =
        await window.QurioLearningSync.refresh();

      if (
        result?.ok &&
        activeGrade === "11" &&
        loadedAccount === oldAccount &&
        account() === oldAccount &&
        revision === oldRevision &&
        JSON.stringify(records) === oldRecords
      ) {

        records = normalizeRecords(result.records);

        render();

      }

    } catch (error) {

      console.warn(
        "Qurio: Sử dụng dữ liệu trên thiết bị.",
        error
      );

    }

  }

  // =====================================
  // THUẬT TOÁN PHÂN TÍCH NĂNG LỰC
  // =====================================

  function current() {
    return records[subject] || null;
  }

  function mean(scores) {

    const values = (scores || [])
      .filter(Number.isFinite);

    if (!values.length) return null;

    return Math.round(
      values.reduce((sum, n) => sum + n, 0) /
      values.length
    );

  }

  function status(value) {

    if (value == null) return "Chưa đánh giá";

    if (value >= 80) return "Vững";

    if (value >= 60) return "Cần củng cố";

    return "Cần ưu tiên";

  }

  function cls(value) {

    if (value == null) return "unknown";

    if (value >= 80) return "mastered";

    if (value >= 60) return "practice";

    return "priority";

  }

  function priorityOrder(scores, topics) {

    return topics.map((topic, index) => {

      const score = scores?.[index];

      const missing = topic[2].filter(i =>
        Number.isFinite(scores?.[i]) &&
        scores[i] < 60
      ).length;

      return {
        index,
        weight:
          (score == null ? 0 : 100 - score) +
          missing * 25
      };

    }).sort((a, b) =>
      b.weight - a.weight ||
      a.index - b.index

    ).map(item => item.index);

  }

  // =====================================
  // HỒ SƠ NĂNG LỰC ĐA MÔN
  // =====================================

  function renderMulti() {

    const ids = Object.keys(BANK);

    const evaluated = ids.filter(id =>
      records[id]?.scores?.some(Number.isFinite)
    );

    const allScores = evaluated.flatMap(id =>
      records[id].scores.filter(Number.isFinite)
    );

    const average = mean(allScores);

    text(
      "#multiAverage",
      average == null ? "—" : average + "%"
    );

    text(
      "#multiAssessed",
      evaluated.length + "/" + ids.length
    );

    text(
      "#multiWeak",
      allScores.length
        ? allScores.filter(v => v < 60).length
        : "—"
    );

    hidden(
      "#multiMapEmpty",
      evaluated.length > 0
    );

    hidden(
      "#multiMap",
      evaluated.length === 0
    );

    $("#multiSubjects").innerHTML = ids.map(id => {

      const scores = records[id]?.scores;
      const average = mean(scores);

      const weak = (scores || []).filter(v =>
        Number.isFinite(v) && v < 60
      ).length;

      return `
        <button
          type="button"
          class="multi-subject ${id === subject ? "active" : ""}"
          data-subject="${id}">

          <span class="multi-emoji">
            ${EMOJI[id] || "📚"}
          </span>

          <span>
            <b>${escapeHTML(BANK[id].name)}</b>

            <small>
              ${average == null
                ? "Chưa đánh giá"
                : weak + " chủ đề cần ưu tiên"}
            </small>
          </span>

          <strong>
            ${average == null ? "—" : average + "%"}
          </strong>

          <div class="multi-meter">
            <i style="width:${average || 0}%"></i>
          </div>

        </button>
      `;

    }).join("");

    $("#multiMap").innerHTML = `
      <div class="multi-hub">
        Qurio
        <small>Khối ${activeGrade}</small>
      </div>

      <div class="multi-branches">

        ${ids.map(id => {

          const average = mean(
            records[id]?.scores
          );

          return `
            <button
              type="button"
              data-subject="${id}"
              class="multi-branch">

              <span>
                ${EMOJI[id] || "📚"}
                ${escapeHTML(BANK[id].name)}
              </span>

              <b>
                ${average == null
                  ? "Chưa đánh giá"
                  : average + "%"}
              </b>

            </button>
          `;

        }).join("")}

      </div>
    `;

    $$(
      "#multiSubjects [data-subject]," +
      "#multiMap [data-subject]"
    ).forEach(button => {

      button.onclick = () => {

        selectSubject(button.dataset.subject);

        if (
          !current()?.scores?.some(Number.isFinite)
        ) {

          openTest();

        } else {

          $(".road-toolbar")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });

        }

      };

    });

    const tasks = evaluated.flatMap(id => {

      const scores = records[id].scores;

      return BANK[id].topics.map((topic, index) => {

        const score = scores[index];

        return {
          id,
          title: topic[0],
          score,
          weight:
            100 - (score || 0) +
            topic[2].filter(i =>
              Number.isFinite(scores[i]) &&
              scores[i] < 60
            ).length * 25
        };

      });

    }).filter(item =>
      Number.isFinite(item.score) &&
      item.score < 80

    ).sort((a, b) =>
      b.weight - a.weight ||
      a.score - b.score

    ).slice(0, 6);

    $("#multiJourney").innerHTML = tasks.length

      ? tasks.map((task, index) => `
        <div class="multi-task">

          <span>${index + 1}</span>

          <div>
            <b>${escapeHTML(task.title)}</b>

            <small>
              ${escapeHTML(BANK[task.id].name)}
              · ${task.score}% thành thạo ước lượng
            </small>
          </div>

          <em>
            ${task.score < 60
              ? "Ưu tiên"
              : "Củng cố"}
          </em>

        </div>
      `).join("")

      : `
        <p class="multi-empty">
          Chưa xác định được chủ đề cần ôn.
          Hãy hoàn thành các bài đánh giá năng lực.
        </p>
      `;

  }

  // =====================================
  // BẢN ĐỒ KIẾN THỨC
  // =====================================

  function renderGraph(bank, scores) {

    const positions = [
      [50, 12],
      [18, 29],
      [82, 29],
      [24, 77],
      [76, 77]
    ];

    const nodes = $("#graphNodes");
    const svg = $("#edges");

    nodes.replaceChildren();
    svg.replaceChildren();

    bank.topics.forEach((topic, index) => {

      const button = document.createElement("button");

      button.type = "button";

      button.className =
        "node " +
        cls(scores?.[index]) +
        (selected === index ? " selected" : "");

      button.style.left =
        positions[index][0] + "%";

      button.style.top =
        positions[index][1] + "%";

      button.textContent = topic[0];

      const score = document.createElement("b");

      score.textContent =
        scores?.[index] == null
          ? "—"
          : scores[index] + "%";

      button.append(score);

      button.onclick = () => {

        selected = index;
        render();

      };

      nodes.append(button);

    });

    const NS = "http://www.w3.org/2000/svg";

    function line(x1, y1, x2, y2, color, dashed) {

      const element =
        document.createElementNS(NS, "line");

      const attributes = {
        x1,
        y1,
        x2,
        y2,
        stroke: color,
        "stroke-width": 2,
        "stroke-dasharray": dashed ? "5 5" : "0"
      };

      Object.entries(attributes).forEach(
        ([key, value]) =>
          element.setAttribute(key, value)
      );

      svg.append(element);

    }

    positions.forEach(position => {

      line(
        300,
        133,
        position[0] * 6,
        position[1] * 3.1,
        "#d9cef5",
        true
      );

    });

    bank.topics.forEach((topic, index) => {

      topic[2].forEach(i => {

        if (!positions[i]) return;

        line(
          positions[i][0] * 6,
          positions[i][1] * 3.1,
          positions[index][0] * 6,
          positions[index][1] * 3.1,
          "#b59cf1",
          false
        );

      });

    });

    const topic = bank.topics[selected];
    const value = scores?.[selected];

    $("#topicDetail").innerHTML = `
      <strong>
        ${escapeHTML(topic[0])}
        · ${status(value)}
        ${value == null ? "" : " · " + value + "%"}
      </strong>

      <p>
        ${escapeHTML(topic[1])}

        ${topic[2].length
          ? " · Kiến thức tiên quyết: " +
            topic[2].map(i =>
              escapeHTML(bank.topics[i][0])
            ).join(", ")
          : ""}
      </p>
    `;

  }

  // =====================================
  // HIỂN THỊ LỘ TRÌNH
  // =====================================

  function render() {

    if (!BANK || !BANK[subject]) return;

    renderMulti();
    renderHistory();

    const bank = BANK[subject];
    const scores = current()?.scores || null;

    const assessed =
      scores?.some(Number.isFinite) || false;

    hidden("#unsupported", true);

    hidden("#mapEmpty", assessed);
    hidden("#mapResult", !assessed);

    hidden("#journeyEmpty", assessed);
    hidden("#journey", !assessed);
    hidden("#practiceArea", !assessed);

    const average = mean(scores);

    text(
      "#average",
      average == null ? "—" : average + "%"
    );

    text(
      "#weak",
      assessed
        ? scores.filter(v =>
            Number.isFinite(v) && v < 60
          ).length
        : "—"
    );

    text(
      "#completed",
      assessed
        ? scores.filter(v =>
            Number.isFinite(v) && v >= 80
          ).length + "/5"
        : "—"
    );

    text(
      "#state",
      assessed ? "Đã cá nhân hóa" : "Chờ đánh giá"
    );

    const order = priorityOrder(
      scores,
      bank.topics
    );

    $("#journey").innerHTML = order.map(
      (index, position) => {

        const score = scores?.[index];

        return `
          <div class="step">

            <div class="step-num">
              ${position + 1}
            </div>

            <div class="step-body">

              <strong>
                ${escapeHTML(bank.topics[index][0])}
              </strong>

              <small>
                ${score == null
                  ? "Chưa đánh giá"
                  : score + "% thành thạo"}
              </small>

              <div class="step-meter">
                <i style="width:${score || 0}%"></i>
              </div>

            </div>

            <span class="step-tag ${cls(score)}">
              ${status(score)}
            </span>

          </div>
        `;

      }
    ).join("");

    renderGraph(bank, scores);

    const first = order[0];

    const target = bank.topics[first];

    const targetScore = scores?.[first];

    text(
      "#recommendTitle",
      assessed
        ? "Ưu tiên: " + target[0]
        : "Bắt đầu từ bài đánh giá năng lực"
    );

    text(
      "#recommendText",
      assessed
        ? "Hãy củng cố chủ đề " +
          target[0] +
          " và luyện tập để cập nhật năng lực."
        : "Làm bài kiểm tra để Qurio xác định chủ đề cần ưu tiên."
    );

    text(
      "#recommendAction",
      assessed
        ? "✦ Tạo bài luyện tập thích ứng bằng AI"
        : "Bắt đầu đánh giá →"
    );

    text(
      "#practiceDescription",
      assessed
        ? "Gợi ý tiếp theo: " +
          target[0] +
          (targetScore == null
            ? ""
            : " (" + targetScore + "%)")
        : ""
    );

    text(
      "#explain",
      assessed

        ? "Qurio ưu tiên " +
          target[0] +
          " dựa trên mức thành thạo và kiến thức tiên quyết đã thiết lập. " +
          "Kết quả mới chiếm 65%, kết quả trước đó chiếm 35% khi cập nhật. " +
          "Điểm năng lực mang tính ước lượng."

        : "Qurio phân tích câu trả lời theo từng chủ đề để xây dựng lộ trình học tập phù hợp."

    );

  }

  // =====================================
  // CHUYỂN MÔN HỌC
  // =====================================

  function selectSubject(value) {

    if (!BANK[value]) return;

    if (subject !== value) {

      subject = value;
      selected = 0;
      revision++;

      text("#roadmapAiResult", "");

      hidden("#aiProgressLink", true);
      hidden("#viewAiProgress", true);

    }

    if ($("#subject")) {
      $("#subject").value = subject;
    }

    if ($("#setupSubject")) {
      $("#setupSubject").value = subject;
    }

    render();

  }

  // =====================================
  // CHUYỂN KHỐI LỚP
  // =====================================

  function hasOpenTest() {

    return [
      "#testModal",
      "#feedbackModal",
      "#diagModal",
      "#diagResultModal"
    ].some(selector => {

      const el = $(selector);

      return el && !el.hidden;

    });

  }

  function updateGradeSelectors() {

    [
      "#grade",
      "#multiGrade",
      "#setupGrade"
    ].forEach(selector => {

      const element = $(selector);

      if (element) element.value = activeGrade;

    });

    text(
      "#multiGradeLabel",
      "Khối " + activeGrade
    );

  }

  function syncGrade(value) {

    const nextGrade = String(value);

    if (!BANK_BY_GRADE[nextGrade]) {

      updateGradeSelectors();

      toast("Chưa tải được ngân hàng câu hỏi.");

      return false;

    }

    if (hasOpenTest()) {

      updateGradeSelectors();

      toast("Hãy hoàn thành hoặc đóng bài đánh giá trước.");

      return false;

    }

    const changed = activeGrade !== nextGrade;

    if (changed) {

      activeGrade = nextGrade;

      BANK = BANK_BY_GRADE[activeGrade];

      revision++;

      records = load();

      selected = 0;

      if (!BANK[subject]) subject = "math";

      text("#roadmapAiResult", "");

      hidden("#aiProgressLink", true);
      hidden("#viewAiProgress", true);

    }

    updateGradeSelectors();

    $("#subject").value = subject;

    hidden("#multiSubjects", false);
    hidden("#multiJourney", false);

    hidden(
      "#diagnosticPanel",
      activeGrade !== "11"
    );

    render();

    if (changed && activeGrade === "11") {
      refreshCloud();
    }

    return true;

  }

  // =====================================
  // MỞ BÀI ĐÁNH GIÁ
  // =====================================

// =====================================
// QURIO - AI ADAPTIVE PRACTICE
// =====================================

let generatingPractice = false;

async function generateAdaptivePractice() {

  if (generatingPractice) return;

  const bank = BANK[subject];

  const record = current();

  const scores = record?.scores;

  if (!scores?.some(Number.isFinite)) {

    openTest();

    return;

  }

  if (!window.QurioAuth?.request) {

    toast("Vui lòng đăng nhập để sử dụng AI.");

    return;

  }

  const requestGrade = activeGrade;
  const requestSubject = subject;
  const requestAccount = account();
  const requestRevision = revision;

  function isCurrent() {

    return (
      activeGrade === requestGrade &&
      subject === requestSubject &&
      account() === requestAccount &&
      revision === requestRevision
    );

  }

  // =====================================
  // 1. PHÂN TÍCH ĐỒ THỊ KIẾN THỨC
  // =====================================

  const knowledgeGraph = bank.topics.map(
    (topic, index) => ({

      id: index,

      title: topic[0],

      description: topic[1],

      mastery: scores[index],

      prerequisites: topic[2].map(i => ({

        id: i,

        title: bank.topics[i][0],

        mastery: scores[i]

      }))

    })
  );

  const order = priorityOrder(
    scores,
    bank.topics
  );

  const targetIndex = order[0];

  const target = knowledgeGraph[targetIndex];

  // Kiểm tra kiến thức nền của chủ đề.

  const weakPrerequisites =
    target.prerequisites.filter(item =>
      item.mastery === null ||
      item.mastery < 60
    );

  // Ưu tiên kiến thức nền còn yếu nhất.

  const learningTarget =
    weakPrerequisites.length

      ? weakPrerequisites.sort((a, b) =>
          (a.mastery ?? -1) -
          (b.mastery ?? -1)
        )[0]

      : target;

  const learningTopic = learningTarget.id;

  const mastery =
    scores[learningTopic] ?? 0;

  // =====================================
  // 2. PHÂN TÍCH LỖI SAI GẦN ĐÂY
  // =====================================

  const history = record.history || [];

  const mistakes = history.slice(-8)
    .flatMap(attempt =>

      Array.isArray(attempt.answers)

        ? attempt.answers

        : []

    )
    .filter(answer => {

      if (!answer) return false;

      if (
        answer.chosen === undefined ||
        answer.correct === undefined
      ) return false;

      return answer.chosen !== answer.correct;

    })
    .slice(-10)
    .map(answer => ({

      question: String(
        answer.question || ""
      ).slice(0, 300),

      chosen:
        answer.options?.[answer.chosen] || "",

      correct:
        answer.options?.[answer.correct] || "",

      explanation:
        answer.explanation || "",

      topic: answer.topic ?? null

    }));

  // =====================================
  // 3. ĐIỀU CHỈNH ĐỘ KHÓ
  // =====================================

  const difficulty = mastery < 60

    ? "easy"

    : mastery < 80

      ? "medium"

      : "hard";

  const difficultyName = mastery < 60

    ? "Củng cố kiến thức nền"

    : mastery < 80

      ? "Thông hiểu và vận dụng"

      : "Vận dụng nâng cao";

  const profile = {

    grade: Number(activeGrade),

    subject: bank.name,

    mastery,

    knowledgeGraph,

    targetTopic: target.title,

    learningTopic: learningTarget.title,

    weakPrerequisites,

    mistakes,

    difficulty

  };

  // =====================================
  // 4. HIỂN THỊ TRẠNG THÁI AI
  // =====================================

  const button = $("#practiceButton");

  const recommendButton = $("#recommendAction");

  const oldText = button?.textContent;

  const oldRecommendText =
    recommendButton?.textContent;

  generatingPractice = true;

  if (button) {

    button.disabled = true;

    button.textContent =
      "✨ AI đang tạo bài luyện tập...";

  }

  if (recommendButton) {

    recommendButton.disabled = true;

    recommendButton.textContent =
      "Đang phân tích năng lực...";

  }

  const loader = document.createElement("div");

  loader.id = "qurioAdaptiveLoader";

  loader.innerHTML = `
    <div class="qurio-adaptive-loading-card">

      <div class="qurio-adaptive-spinner"></div>

      <h3>Qurio AI đang tạo bài luyện tập</h3>

      <p>
        Đang phân tích đồ thị kiến thức,
        mức độ thành thạo và những lỗi sai của bạn.
      </p>

      <strong id="adaptiveLoadingTopic"></strong>

      <small id="adaptiveLoadingDifficulty"></small>

    </div>
  `;

  document.body.append(loader);

  $("#adaptiveLoadingTopic").textContent =
    learningTarget.title;

  $("#adaptiveLoadingDifficulty").textContent =
    difficultyName;

  try {

    // =====================================
    // 5. GỌI API TẠO CÂU HỎI AI
    // =====================================

    const result = await window.QurioAuth.request(

      "aiAdaptivePractice",

      {

        subject: bank.name,

        grade: Number(activeGrade),

        count: 5,

        difficulty,

        topic: (
          learningTarget.title +
          ". Mức thành thạo " + mastery + "%. " +
          "Kiến thức nền cần củng cố: " +
          weakPrerequisites.map(x => x.title).join(", ") +
          ". Tập trung khắc phục lỗi: " +
          mistakes.map(x => x.question).slice(-2).join("; ")
        ).slice(0, 300),

        adaptiveProfile: profile

      }

    );

    if (!isCurrent()) return;

    if (
      !result?.ok ||
      !Array.isArray(result.questions)
    ) {

      throw Error(
        result?.message ||
        "AI chưa tạo được câu hỏi hợp lệ."
      );

    }

    // =====================================
    // 6. KIỂM TRA DỮ LIỆU AI
    // =====================================

    const generated = [];

    const seen = new Set(
      bank.questions.map(q =>
        String(q[0]).trim().toLowerCase()
      )
    );

    for (const question of result.questions) {

      const prompt = String(
        question.prompt ||
        question.question ||
        question.text ||
        ""
      ).trim();

      const options = Array.isArray(question.options)

        ? question.options.map(v =>
            String(v ?? "").trim()
          )

        : [];

      let correct =
        question.answer ??
        question.correctIndex ??
        question.correct;

      if (Array.isArray(correct)) {

        correct = correct[0];

      }

      if (
        typeof correct === "string" &&
        /^[A-D]$/i.test(correct)
      ) {

        correct =
          correct.toUpperCase().charCodeAt(0) - 65;

      }

      if (
        typeof correct === "string" &&
        /^[0-3]$/.test(correct)
      ) {

        correct = Number(correct);

      }

      if (
        typeof correct === "string"
      ) {

        correct = options.indexOf(correct.trim());

      }

      const normalized = prompt.toLowerCase();

      if (
        !prompt ||
        options.length !== 4 ||
        options.some(v => !v) ||
        new Set(options).size !== 4 ||
        !Number.isInteger(correct) ||
        correct < 0 ||
        correct > 3 ||
        seen.has(normalized)
      ) {

        continue;

      }

      seen.add(normalized);

      generated.push({

        q: [

          prompt,

          options,

          correct,

          String(
            question.explanation ||
            "Đáp án: " + options[correct]
          )

        ],

        topic: learningTopic,

        source: "ai",

        difficulty

      });

      if (generated.length >= 5) break;

    }

    if (!generated.length) {

      throw Error(
        "AI chưa tạo được câu hỏi mới hợp lệ."
      );

    }

    // =====================================
    // 7. MỞ BÀI LUYỆN TẬP CÁ NHÂN HÓA
    // =====================================

    testMode = "practice";

    testTopic = learningTopic;

    testSubject = requestSubject;

    testGrade = requestGrade;

    testAccount = requestAccount;

    testQuestions = generated;

    answers = {};

    text(
      "#testTitle",
      "✨ Luyện tập thích ứng · " +
      learningTarget.title
    );

    const container = $("#questions");

    container.replaceChildren();

    const notice = document.createElement("div");

    notice.className =
      "qurio-adaptive-notice";

    const heading = document.createElement("strong");

    heading.textContent =
      "✦ Bài luyện tập được tạo bằng AI";

    const description =
      document.createElement("p");

    description.textContent =
      "Qurio lựa chọn chủ đề " +
      learningTarget.title +
      " dựa trên hồ sơ năng lực và kiến thức tiên quyết của bạn.";

    const detail = document.createElement("small");

    detail.textContent =
      bank.name +
      " · " +
      difficultyName +
      " · " +
      generated.length +
      " câu hỏi";

    notice.append(
      heading,
      description,
      detail
    );

    container.append(notice);

    generated.forEach(({ q }, index) => {

      const section =
        document.createElement("section");

      section.className = "question";

      const title =
        document.createElement("strong");

      title.textContent =
        "Câu " +
        (index + 1) +
        ". " +
        q[0];

      section.append(title);

      q[1].forEach((option, optionIndex) => {

        const label =
          document.createElement("label");

        const input =
          document.createElement("input");

        input.type = "radio";

        input.name =
          "question" + index;

        input.value =
          optionIndex;

        input.onchange = () => {

          answers[index] = optionIndex;

          text(
            "#testCount",
            Object.keys(answers).length +
            "/" +
            testQuestions.length +
            " câu đã trả lời"
          );

        };

        label.append(
          input,
          document.createTextNode(option)
        );

        section.append(label);

      });

      container.append(section);

    });

    text(
      "#testCount",
      "0/" +
      generated.length +
      " câu đã trả lời"
    );

    hidden("#testModal", false);

    document.body.style.overflow = "hidden";

  } catch (error) {

    if (isCurrent()) {

      console.error(
        "Qurio Adaptive AI:",
        error
      );

      toast(
        "Chưa tạo được bài luyện tập AI: " +
        error.message
      );

    }

  } finally {

    generatingPractice = false;

    loader.remove();

    if (button) {

      button.disabled = false;

      button.textContent = oldText;

    }

    if (recommendButton) {

      recommendButton.disabled = false;

      recommendButton.textContent =
        oldRecommendText;

    }

    if (!isCurrent()) render();

  }

}

  function openTest(
    mode = "assessment",
    topic = 0
  ) {

    if (account() !== loadedAccount) {

      toast("Tài khoản đã thay đổi. Hãy tải lại trang.");

      return;

    }

    const bank = BANK?.[subject];

    if (!bank?.questions?.length) {

      toast("Môn học chưa có câu hỏi.");

      return;

    }

    testMode = mode;
    testTopic = topic;
    testSubject = subject;
    testGrade = activeGrade;
    testAccount = loadedAccount;

    answers = {};

    const pool = bank.questions.map(
      (question, index) => ({
        q: question,
        topic: Math.floor(index / 2),
        index
      })
    );

    testQuestions = mode === "practice"

      ? pool.filter(item => item.topic === topic)

      : pool;

    if (!testQuestions.length) {

      toast("Chủ đề chưa có câu hỏi.");

      return;

    }

    text(
      "#testTitle",
      mode === "practice"

        ? "Luyện tập · " + bank.topics[topic][0]

        : "Đánh giá năng lực · " + bank.name
    );

    const container = $("#questions");

    container.replaceChildren();

    testQuestions.forEach(({ q }, index) => {

      const section =
        document.createElement("section");

      section.className = "question";

      const title =
        document.createElement("strong");

      title.textContent =
        "Câu " + (index + 1) + ". " + q[0];

      section.append(title);

      q[1].forEach((option, optionIndex) => {

        const label =
          document.createElement("label");

        const input =
          document.createElement("input");

        input.type = "radio";

        input.name = "question" + index;

        input.value = optionIndex;

        input.addEventListener("change", () => {

          answers[index] = optionIndex;

          text(
            "#testCount",
            Object.keys(answers).length +
            "/" +
            testQuestions.length +
            " câu đã trả lời"
          );

        });

        label.append(
          input,
          document.createTextNode(option)
        );

        section.append(label);

      });

      container.append(section);

    });

    text(
      "#testCount",
      "0/" +
      testQuestions.length +
      " câu đã trả lời"
    );

    hidden("#testModal", false);

    document.body.style.overflow = "hidden";

    $("#closeTest")?.focus();

  }

  function closeTest() {

    hidden("#testModal", true);

    document.body.style.overflow = "";

  }

  // =====================================
  // NỘP BÀI VÀ CHẤM ĐIỂM
  // =====================================

  function submit() {

    if (
      testGrade !== activeGrade ||
      testAccount !== account()
    ) {

      closeTest();

      toast("Tài khoản hoặc khối đã thay đổi.");

      return;

    }

    if (
      !testQuestions.length ||
      Object.keys(answers).length !==
        testQuestions.length
    ) {

      toast("Vui lòng trả lời đủ câu.");

      return;

    }

    const old = records[testSubject];

    const correct = testQuestions.map(
      ({ q }, index) =>
        answers[index] === q[2]
    );

    const scores = old?.scores

      ? [...old.scores]

      : Array(5).fill(null);

    const touched = new Set(
      testQuestions.map(item => item.topic)
    );

    for (const topic of touched) {

      const indices = testQuestions.map(
        (item, index) =>
          item.topic === topic ? index : -1

      ).filter(index => index >= 0);

      const accuracy =
        indices.filter(i => correct[i]).length /
        indices.length;

      // Giữ nguyên thuật toán Qurio hiện tại.
      // Điểm mới = 20 + 80 × tỉ lệ đúng.

      const sample = Math.round(
        20 + 80 * accuracy
      );

      scores[topic] = scores[topic] == null

        ? sample

        : Math.round(
            0.35 * scores[topic] +
            0.65 * sample
          );

    }

    const now = new Date().toISOString();

    const attempt = {
      grade: activeGrade,
      date: now,
      mode: testMode,

      topic: testMode === "practice"
        ? testTopic
        : null,

      correct: correct.filter(Boolean).length,

      total: correct.length,

      scores: [...scores],

      answers: testQuestions.map((item, index) => ({
        question: item.q[0],

topic: item.topic,

source: item.source || "bank",

difficulty: item.difficulty || null,
        chosen: answers[index],
        correct: item.q[2],
        options: item.q[1],
        explanation: item.q[3]
      }))
    };

    const previous = records[testSubject];

    records[testSubject] = {
      scores,
      attempts: (old?.attempts || 0) + 1,
      updatedAt: now,

      history: [
        ...(old?.history || []).slice(-49),
        attempt
      ]
    };

    if (!save()) {

      if (previous) {
        records[testSubject] = previous;
      } else {
        delete records[testSubject];
      }

      return;

    }

    revision++;

    // Chỉ gửi sự kiện đến hệ thống chẩn đoán
    // lượng giác khi thuộc Khối 11.

    if (activeGrade === "11") {

      document.dispatchEvent(
        new CustomEvent("qurio:attempt", {

          detail: {
            grade: activeGrade,
            subject: testSubject,
            mode: testMode,
            topic: testTopic,
            attempt
          }

        })
      );

    }

    subject = testSubject;

    selected = priorityOrder(
      scores,
      BANK[subject].topics
    )[0];

    $("#subject").value = subject;

    closeTest();

    text("#roadmapAiResult", "");

    render();

    showFeedback(attempt);

    toast("Đã cập nhật năng lực và lộ trình!");

  }

  // =====================================
  // HIỂN THỊ KẾT QUẢ
  // =====================================

  function showFeedback(attempt) {

    const content = $("#feedbackContent");

    content.replaceChildren();

    const intro = document.createElement("div");

    intro.className = "feedback-summary";

    intro.textContent =
      "Khối " + activeGrade +
      " · Đúng " +
      attempt.correct +
      "/" +
      attempt.total +
      " câu · " +
      Math.round(
        attempt.correct / attempt.total * 100
      ) +
      "%";

    content.append(intro);

    attempt.answers.forEach((answer, index) => {

      const item = document.createElement("div");

      item.className = "feedback-item";

      const title = document.createElement("strong");

      title.textContent =
        (answer.chosen === answer.correct
          ? "✓ "
          : "✕ ") +
        "Câu " + (index + 1) +
        ". " + answer.question;

      const detail = document.createElement("p");

      detail.textContent =
        "Bạn chọn: " +
        answer.options[answer.chosen] +
        " · Đáp án: " +
        answer.options[answer.correct];

      const explanation =
        document.createElement("small");

      explanation.textContent =
        answer.explanation || "";

      item.append(
        title,
        detail,
        explanation
      );

      content.append(item);

    });

    hidden("#feedbackModal", false);

    document.body.style.overflow = "hidden";

  }

  function closeFeedback() {

    hidden("#feedbackModal", true);

    document.body.style.overflow = "";

  }

  function showMap() {

    closeFeedback();

    $(".map-panel")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }

  // =====================================
  // MỤC TIÊU VÀ LỊCH SỬ
  // =====================================

  function renderHistory() {

    const history = current()?.history || [];

    $("#historyList").innerHTML = history.length

      ? history.slice().reverse().slice(0, 12)
          .map(item => `
            <div class="history-item">

              <span>
                ${escapeHTML(
                  new Date(item.date)
                    .toLocaleString("vi-VN")
                )}

                · ${item.mode === "practice"
                  ? "Luyện tập"
                  : item.mode === "diagnostic"
                    ? "Chẩn đoán chuyên sâu"
                    : "Đánh giá"}
              </span>

              <strong>
                ${Number.isFinite(item.correct) &&
                  Number.isFinite(item.total)
                  ? item.correct + "/" +
                    item.total + " câu đúng"
                  : "Lần đánh giá cũ"}
              </strong>

            </div>
          `).join("")

      : `
        <p>
          Chưa có lịch sử đánh giá môn này.
        </p>
      `;

    const goals = readJSON(
      goalStorageKey(),
      {}
    );

    $("#goalScore").value = goals.score || 80;

    $("#goalMinutes").value = goals.minutes || 30;

    text(
      "#goalNotice",
      "Khối " + activeGrade +
      " · Mục tiêu: " +
      (goals.score || 80) +
      "% thành thạo · " +
      (goals.minutes || 30) +
      " phút mỗi ngày."
    );

  }

  function saveGoals() {

    const score = Number(
      $("#goalScore").value
    );

    const minutes = Number(
      $("#goalMinutes").value
    );

    if (
      !Number.isInteger(score) ||
      score < 60 ||
      score > 100 ||
      !Number.isInteger(minutes) ||
      minutes < 10 ||
      minutes > 240
    ) {

      toast("Mục tiêu 60–100%, thời gian 10–240 phút.");

      return;

    }

    try {

      localStorage.setItem(
        goalStorageKey(),
        JSON.stringify({ score, minutes })
      );

      renderHistory();

      toast("Đã lưu mục tiêu học tập.");

    } catch (_) {

      toast("Không lưu được mục tiêu.");

    }

  }

  // =====================================
  // XUẤT DỮ LIỆU JSON
  // =====================================

  function exportData() {

    const payload = {
      format: "qurio-roadmap-v3",
      grade: activeGrade,
      exportedAt: new Date().toISOString(),
      records,
      goals: readJSON(goalStorageKey(), {})
    };

    const blob = new Blob(
      [JSON.stringify(payload, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      "qurio-lo-trinh-khoi-" +
      activeGrade +
      "-" +
      new Date().toISOString().slice(0, 10) +
      ".json";

    link.click();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

  }

  // =====================================
  // NHẬP DỮ LIỆU JSON
  // =====================================

  async function importData(file) {

    if (!file) return;

    const oldGrade = activeGrade;
    const oldAccount = loadedAccount;
    const oldRevision = revision;

    try {

      if (file.size > 1024 * 1024) {

        throw Error("Tệp quá lớn.");

      }

      const payload = JSON.parse(
        await file.text()
      );

      if (
        activeGrade !== oldGrade ||
        account() !== oldAccount ||
        revision !== oldRevision
      ) {

        throw Error(
          "Khối lớp hoặc tài khoản đã thay đổi."
        );

      }

      if (
        ![
          "qurio-roadmap-v2",
          "qurio-roadmap-v3"
        ].includes(payload.format)
      ) {

        throw Error("Sai định dạng sao lưu Qurio.");

      }

      const fileGrade =
        payload.format === "qurio-roadmap-v2"

          ? "11"

          : String(payload.grade);

      if (fileGrade !== activeGrade) {

        throw Error(
          "Tệp thuộc Khối " + fileGrade +
          ", không phù hợp với khối hiện tại."
        );

      }

      if (
        !payload.records ||
        typeof payload.records !== "object" ||
        Array.isArray(payload.records)
      ) {

        throw Error("Dữ liệu không hợp lệ.");

      }

      for (
        const [id, row]
        of Object.entries(payload.records)
      ) {

        if (
          !BANK[id] ||
          !row ||
          !Array.isArray(row.scores) ||
          row.scores.length !== 5 ||
          row.scores.some(v =>
            v !== null &&
            (!Number.isFinite(v) ||
              v < 0 || v > 100)
          ) ||
          !Array.isArray(row.history)
        ) {

          throw Error(
            "Dữ liệu môn " + id + " không hợp lệ."
          );

        }

      }

      if (!confirm(
        "Thay thế dữ liệu Khối " +
        activeGrade + " đang chọn?"
      )) return;

      const previous = records;

      records = normalizeRecords(
        payload.records
      );

      if (!save()) {

        records = previous;

        return;

      }

      const score = Number(
        payload.goals?.score
      );

      const minutes = Number(
        payload.goals?.minutes
      );

      if (
        Number.isInteger(score) &&
        score >= 60 &&
        score <= 100 &&
        Number.isInteger(minutes) &&
        minutes >= 10 &&
        minutes <= 240
      ) {

        localStorage.setItem(
          goalStorageKey(),
          JSON.stringify({ score, minutes })
        );

      }

      revision++;

      render();

      toast("Đã nhập dữ liệu thành công.");

    } catch (error) {

      toast(
        "Không thể nhập: " + error.message
      );

    } finally {

      $("#importData").value = "";

    }

  }

  // =====================================
  // GỢI Ý LỘ TRÌNH BẰNG AI
  // =====================================

  async function generateAI(event) {

    const button = event.currentTarget;

    const out = $("#roadmapAiResult");

    if (!out) return;

    const bank = BANK[subject];

    const scores = current()?.scores;

    if (!scores?.some(Number.isFinite)) {

      out.textContent =
        "Hãy hoàn thành bài đánh giá năng lực trước.";

      return;

    }

    const requestGrade = activeGrade;
    const requestSubject = subject;
    const requestAccount = loadedAccount;
    const requestRevision = revision;

    function isCurrent() {

      return (
        activeGrade === requestGrade &&
        subject === requestSubject &&
        account() === requestAccount &&
        revision === requestRevision
      );

    }

    const topics = priorityOrder(
      scores,
      bank.topics

    ).filter(index =>
      Number.isFinite(scores[index])

    ).slice(0, 3).map(index => ({
      title: bank.topics[index][0],
      score: scores[index],

      prerequisites:
        bank.topics[index][2].map(i =>
          bank.topics[i][0]
        )
    }));

    button.disabled = true;

    out.textContent =
      "✨ Qurio AI đang phân tích năng lực và xây dựng lộ trình...";

    try {

      if (
        typeof window.QurioAuth?.request
        !== "function"
      ) {

        throw Error("Chưa kết nối tài khoản Qurio.");

      }

      const result =
        await window.QurioAuth.request(
          "qurioRoadmapAI",
          {
            subject: bank.name,
            topics
          }
        );

      if (!isCurrent()) return;

      if (
        !result?.ok ||
        typeof result.output !== "string" ||
        !result.output.trim()
      ) {

        throw Error(
          result?.message ||
          "AI chưa trả về nội dung."
        );

      }

      out.textContent = result.output;

      const data = {
        subject: bank.name,
        grade: requestGrade,
        advice: result.output,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const adviceKey =
        "qurio_ai_advice_v1_" +
        requestAccount +
        (requestGrade === "11"
          ? ""
          : "_grade_" + requestGrade);

      try {

        localStorage.setItem(
          adviceKey,
          JSON.stringify(data)
        );

        if (requestGrade === "11") {

          localStorage.setItem(
            "qurio_ai_latest_advice",
            JSON.stringify(data)
          );

        }

      } catch (error) {

        console.warn(
          "Qurio: Không lưu được đề xuất AI.",
          error
        );

      }

      if (requestGrade === "11") {

        let link = $("#aiProgressLink");

        if (!link) {

          link = document.createElement("a");

          link.id = "aiProgressLink";

          out.insertAdjacentElement(
            "afterend",
            link
          );

        }

        link.href =
          "../Tiến Độ/tien-do.html#qurio-ai-advice";

        link.className =
          "qurio-ai-progress-link";

        link.textContent =
          "📊 Xem đề xuất trong Tiến độ →";

        link.style.cssText = `
          display:inline-block;
          margin-top:15px;
          padding:12px 18px;
          border-radius:12px;
          background:#7047df;
          color:#fff;
          text-decoration:none;
          font-weight:700;
        `;

        link.hidden = false;

      }

    } catch (error) {

      if (!isCurrent()) return;

      const fallback = topics.map(
        (topic, index) => {

          const action = topic.score < 60

            ? "Ôn kiến thức nền và luyện bài cơ bản."

            : topic.score < 80

              ? "Luyện tập và kiểm tra lại kiến thức."

              : "Thử bài vận dụng nâng cao.";

          return (
            (index + 1) + ". " +
            topic.title +
            " (" + topic.score + "%)\n" +
            "→ " + action
          );

        }
      ).join("\n\n");

      out.textContent =
        "Chưa kết nối được AI: " +
        error.message +
        "\n\nGỢI Ý THEO THUẬT TOÁN QURIO\n\n" +
        fallback;

    } finally {

      button.disabled = false;

    }

  }

  // =====================================
  // ĐÁNH GIÁ CHUYÊN SÂU TOÁN 11
  // =====================================

  document.addEventListener(
    "qurio:diagnostic-complete",
    event => {

      if (activeGrade !== "11") return;

      if (account() !== loadedAccount) return;

      const data = event.detail;

      if (
        !data ||
        data.subject !== "math" ||
        data.topic !== 0 ||
        !Number.isFinite(data.score) ||
        data.score < 0 ||
        data.score > 100
      ) return;

      const old = records.math || {};

      const scores = old.scores

        ? [...old.scores]

        : Array(5).fill(null);

      scores[0] = scores[0] == null

        ? data.score

        : Math.round(
            0.25 * scores[0] +
            0.75 * data.score
          );

      const now = new Date().toISOString();

      const attempt = {
        grade: "11",
        date: now,
        mode: "diagnostic",
        topic: 0,
        correct: data.correct,
        total: data.total,
        scores: [...scores],
        errors: data.errors,
        answers: data.answers
      };

      const previous = records.math;

      records.math = {
        scores,
        attempts: (old.attempts || 0) + 1,
        updatedAt: now,

        history: [
          ...(old.history || []).slice(-49),
          attempt
        ]
      };

      if (!save()) {

        if (previous) {
          records.math = previous;
        } else {
          delete records.math;
        }

        return;

      }

      revision++;

      subject = "math";

      selected = 0;

      $("#subject").value = "math";

      render();

      toast(
        "Đã cập nhật kết quả đánh giá chuyên sâu."
      );

    }
  );

  // =====================================
  // ĐIỀU HƯỚNG QURIO
  // =====================================

  function initNavigation() {

    if (window.QurioLayout?.mountHome) {

      window.QurioLayout.mountHome();

    }

    $$("[data-nav]").forEach(link => {

      const active =
        link.dataset.nav === "roadmap";

      link.classList.toggle(
        "active",
        active
      );

      if (active) {

        link.setAttribute(
          "aria-current",
          "page"
        );

      }

    });

    const sidebar =
      $(".roadmap-shell > .sidebar");

    const toggle = $("#sidebarToggle");

    if (sidebar && toggle && !toggle.onclick) {

      toggle.onclick = () => {

        const open =
          sidebar.classList.toggle("is-open");

        toggle.setAttribute(
          "aria-expanded",
          String(open)
        );

      };

    }

  }

  // =====================================
  // KHỞI TẠO TOÀN BỘ TRANG
  // =====================================

  function init() {

    if (!BANK) {

      toast(
        "Không tìm thấy ngân hàng câu hỏi Qurio."
      );

      console.error(
        "Kiểm tra đường dẫn qurio-question-bank.js"
      );

      return;

    }

    initNavigation();

    loadedAccount = account();

    records = load();

    // Mở đủ ba khối nếu HTML còn thuộc tính disabled.

    [
      "#grade",
      "#multiGrade",
      "#setupGrade"
    ].forEach(selector => {

      const select = $(selector);

      if (!select) return;

      select.innerHTML = `
        <option value="10">Khối 10</option>
        <option value="11">Khối 11</option>
        <option value="12">Khối 12</option>
      `;

      select.value = activeGrade;

    });

    $("#grade").onchange = event => {

      syncGrade(event.target.value);

    };

    if ($("#multiGrade")) {

      $("#multiGrade").onchange = event => {

        syncGrade(event.target.value);

      };

    }

    $("#subject").onchange = event => {

      selectSubject(event.target.value);

    };

    // Hộp thoại chọn môn và khối.

    $("#startTest").onclick = () => {

      const setup = $("#assessmentSetup");

      if (!setup) {

        openTest();

        return;

      }

      $("#setupGrade").value = activeGrade;

      $("#setupSubject").value = subject;

      if (!setup.open) setup.showModal();

    };

    if ($("#closeSetup")) {

      $("#closeSetup").onclick = () => {

        $("#assessmentSetup")?.close();

      };

    }

    if ($("#confirmSetup")) {

      $("#confirmSetup").onclick = event => {

        event.preventDefault();

        event.stopImmediatePropagation();

        const grade = $("#setupGrade").value;

        const nextSubject =
          $("#setupSubject").value;

        if (!syncGrade(grade)) return;

        selectSubject(nextSubject);

        $("#assessmentSetup").close();

        openTest();

      };

    }

    $("#emptyStart").onclick = () => {

      openTest();

    };

    $("#recommendAction").onclick = () => {

  const scores = current()?.scores;

  if (!scores?.some(Number.isFinite)) {

    openTest();

    return;

  }

  generateAdaptivePractice();

};

$("#practiceButton").onclick = () => {

  generateAdaptivePractice();

};

    $("#practiceButton").onclick = () => {

      const scores = current()?.scores;

      if (!scores) {

        openTest();

        return;

      }

      openTest(
        "practice",
        priorityOrder(
          scores,
          BANK[subject].topics
        )[0]
      );

    };

    $("#saveGoal").onclick = saveGoals;

    $("#exportData").onclick = exportData;

    $("#importData").onchange = event => {

      importData(event.target.files[0]);

    };

    $("#resetSubject").onclick = () => {

      if (!records[subject]) {

        toast("Môn học chưa có dữ liệu.");

        return;

      }

      if (!confirm(
        "Xóa kết quả và lịch sử của " +
        BANK[subject].name + "?"
      )) return;

      const previous = records[subject];

      delete records[subject];

      if (!save()) {

        records[subject] = previous;

        return;

      }

      revision++;

      text("#roadmapAiResult", "");

      render();

      toast("Đã xóa dữ liệu môn học.");

    };

    $("#closeTest").onclick = closeTest;

    $("#modalBackdrop").onclick = closeTest;

    $("#submitTest").onclick = submit;

    $("#closeFeedback").onclick = closeFeedback;

    $("#feedbackBackdrop").onclick = closeFeedback;

    $("#viewMap").onclick = showMap;

    if ($("#roadmapAi")) {

      $("#roadmapAi").onclick = generateAI;

    }

    document.addEventListener(
      "keydown",
      event => {

        if (event.key !== "Escape") return;

        if (!$("#testModal").hidden) {
          closeTest();
        }

        if (!$("#feedbackModal").hidden) {
          closeFeedback();
        }

      }
    );

    window.addEventListener("storage", event => {

      if (
        event.key === "nguoiDungHienTai" &&
        account() !== loadedAccount
      ) {

        location.reload();

      }

    });

    updateGradeSelectors();

    hidden(
      "#diagnosticPanel",
      activeGrade !== "11"
    );

    render();

    refreshCloud();

    console.log(
      "Qurio: Lộ trình học tập đã khởi tạo."
    );

  }

  // =====================================
  // KHỞI CHẠY
  // =====================================

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      init
    );

  } else {

    init();

  }

})();
