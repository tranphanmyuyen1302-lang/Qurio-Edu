
(() => {
  "use strict";

  // =====================================
  // QURIO - LEARNING PROGRESS
  // =====================================

  const $ = id => document.getElementById(id);

  const SUBJECTS = {
    math: "Toán",
    physics: "Vật lý",
    informatics: "Tin học",
    chemistry: "Hóa học",
    biology: "Sinh học",
    english: "Tiếng Anh",
    history: "Lịch sử",
    geography: "Địa lí"
  };

  const ICONS = {
    math: "📐",
    physics: "⚡",
    informatics: "💻",
    chemistry: "🧪",
    biology: "🧬",
    english: "📖",
    history: "📜",
    geography: "🌍"
  };

  const ROADMAP_KEY = "qurio_roadmap_v1_";
  const AI_KEY = "qurio_ai_advice_v1_";

  let activeGrade = "11";
  let selectedSubject = "all";

  // =====================================
  // TIỆN ÍCH
  // =====================================

  function readJSON(key, fallback = {}) {
    try {
      return JSON.parse(
        localStorage.getItem(key) || "null"
      ) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function getUser() {
    return readJSON("nguoiDungHienTai", {});
  }

  function account() {
    const user = getUser();

    return String(
      user.email ||
      user.Email ||
      user.tenDangNhap ||
      "local"
    );
  }

  function suffix() {
    return activeGrade === "11"
      ? ""
      : "_grade_" + activeGrade;
  }

  function storageKey() {
    return ROADMAP_KEY + account() + suffix();
  }

  function text(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function html(id, value) {
    const element = $(id);
    if (element) element.innerHTML = value;
  }

  function esc(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]
    );
  }

  function validScore(value) {
    return Number.isFinite(value) &&
      value >= 0 &&
      value <= 100;
  }

  function mean(values) {
    const valid = values.filter(validScore);

    if (!valid.length) return null;

    return Math.round(
      valid.reduce((sum, value) => sum + value, 0) /
      valid.length
    );
  }

  function name(id) {
    return (SUBJECTS[id] || "Môn học") +
      " " + activeGrade;
  }

  function dateValue(value) {
    return Date.parse(value || "") || 0;
  }

  function formatDate(value) {
    return dateValue(value)
      ? new Date(value).toLocaleString("vi-VN")
      : "Lần đánh giá";
  }

  function empty(title, description = "") {
    return `
      <div class="q-empty-state">
        <span class="q-empty-icon">◇</span>
        <strong>${esc(title)}</strong>
        <p>${esc(description)}</p>
      </div>
    `;
  }

  function bankFor(id) {
    return window.QurioQuestionBank?.[activeGrade]?.[id];
  }

  function topicName(id, index) {
    return bankFor(id)?.topics?.[index]?.[0] ||
      "Chủ đề " + (index + 1);
  }

  // =====================================
  // ĐỌC DỮ LIỆU HỌC TẬP
  // =====================================

  function loadRecords() {
    const data = readJSON(storageKey(), {});

    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) return {};

    return data;
  }

  function dataset() {
    const records = loadRecords();

    return Object.keys(SUBJECTS)
      .filter(id =>
        selectedSubject === "all" ||
        id === selectedSubject
      )
      .map(id => {
        const record = records[id] || {};

        return {
          id,
          name: name(id),
          record,

          scores: Array.isArray(record.scores)
            ? record.scores
            : [],

          values: Array.isArray(record.scores)
            ? record.scores.filter(validScore)
            : [],

          history: Array.isArray(record.history)
            ? record.history.filter(
                h => h && typeof h === "object"
              )
            : []
        };
      });
  }

  function getHistory(data) {
    return data.flatMap(item =>
      item.history.map(h => ({
        ...h,
        subject: item.id
      }))
    ).sort((a, b) =>
      dateValue(a.date) - dateValue(b.date)
    );
  }

  // =====================================
  // BỘ LỌC KHỐI VÀ MÔN HỌC
  // =====================================

  function renderSubjectOptions() {
    const select = $("subjectFilter");

    if (!select) return;

    select.innerHTML = `
      <option value="all">
        Tất cả môn học
      </option>

      ${Object.keys(SUBJECTS).map(id => `
        <option value="${id}">
          ${ICONS[id]} ${esc(name(id))}
        </option>
      `).join("")}
    `;

    select.value = selectedSubject;
  }

  function initFilters() {
    const subjectSelect = $("subjectFilter");

    if (!subjectSelect) return;

    let gradeSelect = $("gradeFilter");

    if (!gradeSelect) {
      const label = document.createElement("label");

      label.className = "subject-filter";

      label.innerHTML = `
        Khối lớp
        <select id="gradeFilter">
          <option value="10">Khối 10</option>
          <option value="11" selected>Khối 11</option>
          <option value="12">Khối 12</option>
        </select>
      `;

      const subjectLabel =
        subjectSelect.closest("label");

      const parent = subjectLabel?.parentElement;

      if (parent && subjectLabel) {
        const group = document.createElement("div");

        group.style.cssText = `
          display:flex;
          gap:12px;
          align-items:center;
          justify-content:flex-end;
          flex-wrap:wrap;
        `;

        parent.insertBefore(group, subjectLabel);

        group.append(label, subjectLabel);
      }

      gradeSelect = $("gradeFilter");
    }

    if (gradeSelect) {
      gradeSelect.value = activeGrade;

      gradeSelect.onchange = event => {
        activeGrade = event.target.value;

        selectedSubject = "all";

        renderSubjectOptions();

        render();

        if (activeGrade === "11") {
          refreshCloud();
        }
      };
    }

    renderSubjectOptions();

    subjectSelect.onchange = event => {
      selectedSubject = event.target.value;
      render();
    };
  }

  // =====================================
  // THỐNG KÊ TỔNG QUAN
  // =====================================

  function renderOverview(data) {
    const values = data.flatMap(d => d.values);

    const average = mean(values);

    const attempts = data.reduce((sum, d) => {
      const count = Number(d.record.attempts);

      return sum + (
        Number.isFinite(count) && count >= 0
          ? Math.max(count, d.history.length)
          : d.history.length
      );
    }, 0);

    text(
      "metricAverage",
      average === null ? "—" : average + "%"
    );

    text("metricAttempts", attempts);

    text(
      "metricMastered",
      values.filter(v => v >= 80).length
    );

    text(
      "metricWeak",
      values.filter(v => v < 60).length
    );
  }

  // =====================================
  // NĂNG LỰC THEO MÔN HỌC
  // =====================================

  function renderBars(data) {
    html("subjectBars", data.map(item => {
      const average = mean(item.values);

      return `
        <div>

          <div class="bar-head">

            <strong>
              ${ICONS[item.id]}
              ${esc(item.name)}
            </strong>

            <span>
              ${average === null ? "—" : average + "%"}
            </span>

          </div>

          <div class="bar-track">

            <div
              class="bar-fill"
              style="width:${average || 0}%">
            </div>

          </div>

          <div class="bar-sub">
            ${item.values.length
              ? item.values.length + " chủ đề đã đánh giá"
              : "Chưa có kết quả đánh giá"}
          </div>

        </div>
      `;
    }).join(""));
  }

  // =====================================
  // PHÂN TÍCH TỪNG CHỦ ĐỀ
  // =====================================

  function getTopics(data) {
    return data.flatMap(item =>
      item.scores.map((value, index) => ({
        value,
        index,
        id: item.id,
        name: topicName(item.id, index),
        subject: item.name
      }))
    ).filter(item =>
      validScore(item.value)
    ).sort((a, b) =>
      a.value - b.value
    );
  }

  function renderTopics(data) {
    const topics = getTopics(data);

    if (!topics.length) {
      html(
        "topicList",
        empty(
          "Chưa có dữ liệu chủ đề",
          "Hãy hoàn thành bài đánh giá năng lực ở Lộ trình học tập."
        )
      );
      return;
    }

    html("topicList", topics.slice(0, 40).map(t => {

      const status = t.value >= 80
        ? "Nắm vững"
        : t.value >= 60
          ? "Cần củng cố"
          : "Cần ưu tiên";

      const color = t.value < 60
        ? "low"
        : t.value >= 80
          ? "high"
          : "";

      return `
        <div class="topic-item">

          <div>

            <div class="topic-title">
              ${esc(t.name)}
            </div>

            <div class="topic-meta">
              ${esc(t.subject)} · ${status}
            </div>

          </div>

          <div class="topic-side">

            ${Math.round(t.value)}%

            <div class="topic-track">

              <span
                class="${color}"
                style="width:${t.value}%">
              </span>

            </div>

          </div>

        </div>
      `;

    }).join(""));
  }

  // =====================================
  // LỊCH SỬ ĐÁNH GIÁ
  // =====================================

  function renderHistory(history) {
    const recent = history.slice()
      .reverse()
      .slice(0, 12);

    if (!recent.length) {
      html(
        "activityList",
        empty(
          "Chưa có hoạt động",
          "Lịch sử sẽ xuất hiện sau khi bạn làm bài đánh giá hoặc luyện tập."
        )
      );
      return;
    }

    html("activityList", recent.map(h => {

      const mode = h.mode === "practice"
        ? "Luyện tập"
        : h.mode === "diagnostic"
          ? "Đánh giá chuyên sâu"
          : "Đánh giá năng lực";

      const result =
        Number.isFinite(h.correct) &&
        Number.isFinite(h.total)
          ? h.correct + "/" + h.total + " câu đúng"
          : "Đã cập nhật năng lực";

      return `
        <div class="activity">

          <div class="activity-icon">
            ${ICONS[h.subject] || "✓"}
          </div>

          <div>

            <strong>
              ${mode} · ${esc(name(h.subject))}
            </strong>

            <p>${esc(result)}</p>

            <time>
              ${esc(formatDate(h.date))}
            </time>

          </div>

        </div>
      `;

    }).join(""));
  }

  // =====================================
  // BIỂU ĐỒ SVG
  // =====================================

  function drawChart(id, values, label) {
    if (!values.length) {
      html(
        id,
        empty(
          "Chưa có dữ liệu biểu đồ",
          "Biểu đồ sẽ được cập nhật khi có kết quả học tập."
        )
      );
      return;
    }

    const width = 640;
    const height = 240;

    const left = 45;
    const right = 24;
    const top = 20;
    const bottom = 40;

    const innerWidth = width - left - right;
    const innerHeight = height - top - bottom;

    const points = values.map((item, index) => ({
      x: left + (
        values.length === 1
          ? innerWidth / 2
          : index * innerWidth / (values.length - 1)
      ),

      y: top + innerHeight *
        (1 - item.value / 100),

      value: item.value,
      date: item.date,
      subject: item.subject
    }));

    const lines = [0, 25, 50, 75, 100]
      .map(value => {

        const y = top + innerHeight *
          (1 - value / 100);

        return `
          <line
            x1="${left}"
            y1="${y}"
            x2="${width - right}"
            y2="${y}"
            stroke="#eeeaf6"/>

          <text
            x="${left - 8}"
            y="${y + 4}"
            text-anchor="end"
            font-size="11"
            fill="#938aa5">
            ${value}%
          </text>
        `;

      }).join("");

    const path = points.map((p, index) =>
      (index ? "L" : "M") +
      p.x.toFixed(1) + "," +
      p.y.toFixed(1)
    ).join(" ");

    html(id, `
      <svg
        class="ea-svg"
        viewBox="0 0 ${width} ${height}"
        style="width:100%;height:auto"
        role="img"
        aria-label="${esc(label)}">

        ${lines}

        <path
          d="${path}"
          stroke="#7950df"
          stroke-width="3"
          fill="none"
          stroke-linejoin="round"
          stroke-linecap="round"/>

        ${points.map((p, i) => `
          <circle
            cx="${p.x}"
            cy="${p.y}"
            r="5"
            fill="white"
            stroke="#7950df"
            stroke-width="3">

            <title>
              ${esc(name(p.subject))}
              · Lần ${i + 1}
              · ${p.value}%
              · ${esc(formatDate(p.date))}
            </title>

          </circle>
        `).join("")}

        <text
          x="${left}"
          y="${height - 10}"
          font-size="11"
          fill="#938aa5">
          Lần đầu
        </text>

        <text
          x="${width - right}"
          y="${height - 10}"
          text-anchor="end"
          font-size="11"
          fill="#938aa5">
          Gần nhất
        </text>

      </svg>

      <div class="ea-legend">
        ${values.length} lượt ghi nhận
        · ${esc(label)}
      </div>
    `);
  }

  function renderTrend(history) {
    const events = history
      .filter(h =>
        Array.isArray(h.scores) &&
        dateValue(h.date)
      )
      .map(h => ({
        date: h.date,
        subject: h.subject,
        value: mean(h.scores)
      }))
      .filter(h => h.value !== null)
      .slice(-16);

    drawChart(
      "trendChart",
      events,
      "Năng lực ước lượng sau mỗi lượt đánh giá"
    );
  }

  // =====================================
  // PHÂN TÍCH CÂU TRẢ LỜI
  // =====================================

  function answerCorrect(answer) {
    if (typeof answer.correct === "boolean") {
      return answer.correct;
    }

    if (
      Number.isInteger(answer.chosen) &&
      Number.isInteger(answer.correct)
    ) {
      return answer.chosen === answer.correct;
    }

    return null;
  }

  function identifyTopic(history, answer) {
    if (Number.isInteger(answer.topic)) {

  return topicName(
    history.subject,
    answer.topic
  );

}

    if (
      history.mode === "diagnostic" &&
      history.subject === "math" &&
      activeGrade === "11"
    ) {
      const skills = [
        "Giá trị lượng giác",
        "Hệ thức cơ bản",
        "Công thức biến đổi",
        "Vận dụng"
      ];

      if (Number.isInteger(answer.skill)) {
        return skills[answer.skill] ||
          "Công thức lượng giác";
      }

      return "Công thức lượng giác";
    }

    if (
      history.mode === "practice" &&
      Number.isInteger(history.topic)
    ) {
      return topicName(
        history.subject,
        history.topic
      );
    }

    const bank = bankFor(history.subject);

    const index = bank?.questions?.findIndex(
      q => q[0] === answer.question
    ) ?? -1;

    if (index >= 0) {
      return topicName(
        history.subject,
        Math.floor(index / 2)
      );
    }

    // Không suy đoán chủ đề nếu câu hỏi
    // cũ không khớp ngân hàng hiện tại.

    return "Chưa xác định chủ đề";
  }

  function getAnswers(history) {
    const rows = [];

    history.forEach(h => {
      if (!Array.isArray(h.answers)) return;

      h.answers.forEach(answer => {
        if (!answer || typeof answer !== "object") {
          return;
        }

        const correct = answerCorrect(answer);

        if (correct === null) return;

        rows.push({
          subject: h.subject,
          date: h.date,
          mode: h.mode,
          correct,
          topic: identifyTopic(h, answer),
          question: answer.question || "",
          explanation: answer.explanation || "",
          error: answer.error || ""
        });
      });
    });

    return rows;
  }

  // =====================================
  // THỐNG KÊ LỖI SAI
  // =====================================

  function renderErrors(history) {
    const answers = getAnswers(history);

    const wrong = answers.filter(
      answer => !answer.correct
    );

    const recent = answers.slice(-5);

    text(
      "eaWrong",
      answers.length ? wrong.length : "—"
    );

    text(
      "eaRate",
      answers.length
        ? Math.round(
            wrong.length / answers.length * 100
          ) + "%"
        : "—"
    );

    text(
      "eaRecent",
      recent.length
        ? recent.filter(a => !a.correct).length +
          "/" + recent.length
        : "—"
    );

    // Phân nhóm câu sai theo môn và chủ đề.

    const groups = new Map();

    answers.forEach(answer => {

      if (
        answer.topic === "Chưa xác định chủ đề"
      ) return;

      const key = answer.subject +
        "|" + answer.topic;

      if (!groups.has(key)) {
        groups.set(key, {
          subject: answer.subject,
          topic: answer.topic,
          total: 0,
          wrong: 0
        });
      }

      const group = groups.get(key);

      group.total++;

      if (!answer.correct) group.wrong++;
    });

    const skills = [...groups.values()]
      .sort((a, b) =>
        b.wrong / b.total -
        a.wrong / a.total
      );

    const priority = skills.filter(
      group =>
        group.total >= 3 &&
        group.wrong / group.total >= 0.5
    );

    text(
      "eaGroups",
      answers.length ? priority.length : "—"
    );

    // Biểu đồ theo nhóm kiến thức.

    html(
      "eaSkills",
      skills.length

        ? skills.slice(0, 12).map(group => {

            const rate = Math.round(
              group.wrong / group.total * 100
            );

            return `
              <div class="ea-skill">

                <div class="ea-skill-head">

                  <strong>
                    ${esc(group.topic)}
                    · ${esc(name(group.subject))}
                  </strong>

                  <span>
                    ${group.wrong}/${group.total}
                    sai · ${rate}%
                  </span>

                </div>

                <div class="ea-track">

                  <div
                    class="ea-fill"
                    style="width:${rate}%">
                  </div>

                </div>

              </div>
            `;

          }).join("")

        : `<div class="ea-empty">
            Chưa đủ dữ liệu phân tích theo chủ đề.
          </div>`
    );

    // Xu hướng sai theo từng lần đánh giá.

    const sessions = history.map(h => {

      const rows = Array.isArray(h.answers)
        ? h.answers
            .filter(a => a && typeof a === "object")
            .map(answerCorrect)
            .filter(v => v !== null)
        : [];

      if (!rows.length) return null;

      return {
        date: h.date,
        subject: h.subject,
        value: Math.round(
          rows.filter(v => !v).length /
          rows.length * 100
        )
      };

    }).filter(Boolean).slice(-12);

    drawChart(
      "eaTrend",
      sessions,
      "Tỷ lệ câu sai qua các lượt đánh giá"
    );

    // Các câu trả lời cần xem lại.

    html(
      "eaQuestions",
      wrong.length

        ? wrong.slice(-8).reverse().map(answer => `
          <div class="ea-question">

            <strong>
              ${esc(
                answer.question ||
                "Câu hỏi cần xem lại"
              )}
            </strong>

            <small>
              ${esc(name(answer.subject))}
              · ${esc(answer.topic)}
            </small>

            ${answer.error
              ? `<small>${esc(answer.error)}</small>`
              : ""}

            ${answer.explanation
              ? `<small>${esc(answer.explanation)}</small>`
              : ""}

          </div>
        `).join("")

        : `<div class="ea-empty">
            ${answers.length
              ? "Chưa ghi nhận câu trả lời sai."
              : "Chưa có bài làm để phân tích."}
          </div>`
    );

    // Đề xuất dựa trên lỗi sai lặp lại.

    let advice;

    if (!answers.length) {

      advice =
        "Hãy hoàn thành bài đánh giá năng lực để Qurio ghi nhận các câu trả lời và phân tích kiến thức cần củng cố.";

    } else if (priority.length) {

      const top = priority[0];

      advice =
        "Bạn sai " + top.wrong +
        "/" + top.total +
        " câu ở chủ đề " + top.topic +
        " (" + name(top.subject) + "). " +
        "Nên ôn lại kiến thức nền và luyện tập thêm chủ đề này.";

    } else {

      advice =
        "Qurio đã ghi nhận kết quả học tập. Hãy tiếp tục luyện tập để có thêm dữ liệu nhận diện lỗi sai lặp lại.";

    }

    html(
      "eaAdvice",
      `<div class="ea-advice">${esc(advice)}</div>`
    );

    renderAIAdvice();
  }

  // =====================================
  // ĐỀ XUẤT CÁ NHÂN HÓA
  // =====================================

  function renderInsight(data) {
    const topics = getTopics(data);

    const weak = topics.find(
      topic => topic.value < 60
    );

    const practice = topics.find(
      topic => topic.value < 80
    );

    const target = weak || practice;

    if (target) {

      text(
        "insightTitle",
        "Ưu tiên củng cố " + target.name
      );

      text(
        "insightText",
        "Ở môn " + target.subject +
        ", mức thành thạo ước lượng của chủ đề này là " +
        Math.round(target.value) +
        "%. Qurio đề xuất luyện tập theo lộ trình để củng cố kiến thức."
      );

    } else if (topics.length) {

      text(
        "insightTitle",
        "Tiếp tục phát huy kết quả học tập"
      );

      text(
        "insightText",
        "Các chủ đề đã đánh giá đang có kết quả tốt. Hãy duy trì luyện tập và mở rộng kiến thức."
      );

    } else {

      text(
        "insightTitle",
        "Bắt đầu hành trình tiến bộ"
      );

      text(
        "insightText",
        "Chưa có kết quả học tập của Khối " +
        activeGrade +
        ". Hãy làm bài đánh giá ở trang Lộ trình học tập."
      );
    }
  }

  // =====================================
  // KẾT NỐI ĐỀ XUẤT AI TỪ LỘ TRÌNH
  // =====================================

  function renderAIAdvice() {

    let box = $("qurio-ai-advice");

    if (box) box.remove();

    const saved = readJSON(
      AI_KEY + account() + suffix(),
      null
    );

    if (
      !saved ||
      typeof saved.advice !== "string" ||
      !saved.advice.trim()
    ) return;

    if (
      saved.grade &&
      String(saved.grade) !== activeGrade
    ) return;

    if (
      selectedSubject !== "all" &&
      saved.subject !== name(selectedSubject)
    ) return;

    const container = $("eaAdvice");

    if (!container) return;

    box = document.createElement("div");

    box.id = "qurio-ai-advice";

    box.style.cssText = `
      margin-top:18px;
      padding:18px;
      border-radius:16px;
      border:1px solid #e6dcff;
      border-left:4px solid #7950df;
      background:linear-gradient(135deg,#f6f1ff,#fff);
      scroll-margin-top:125px;
    `;

    box.innerHTML = `
      <h3 style="color:#7047df">
        ✨ Qurio AI đề xuất
      </h3>

      <div class="ai-meta">
        ${esc(saved.subject || "Học tập")}
        · Khối ${activeGrade}
        <br>
        ${esc(formatDate(
          saved.updatedAt || saved.createdAt
        ))}
      </div>

      <div class="ai-content">
        ${esc(saved.advice)}
      </div>

      <a href="../Lộ Trình Học Tập/lo-trinh-hoc-tap.html">
        ← Quay lại Lộ trình học tập
      </a>
    `;

    container.append(box);
  }

  // =====================================
  // HIỂN THỊ TÀI KHOẢN
  // =====================================

  function renderAccount() {
    const user = getUser();

    if (account() === "local") return;

    const fullName =
      user.hoTen ||
      user.HoTen ||
      user.name ||
      user.tenDangNhap ||
      "Người dùng Qurio";

    const role =
      user.vaiTro ||
      user.VaiTro ||
      user.role ||
      "";

    const teacher =
      /teacher|giáo viên|giaovien/i.test(role);

    text("profileName", fullName);

    text(
      "profileRole",
      teacher ? "Giáo viên" : "Học sinh"
    );

    text(
      "profileAvatar",
      String(fullName).trim().charAt(0).toUpperCase()
    );

    text(
      "profileEmail",
      user.email || user.Email || ""
    );
  }

  // =====================================
  // ĐỒNG BỘ GOOGLE SHEETS
  // =====================================

  let refreshing = false;

  async function refreshCloud() {

    if (refreshing) return;

    if (
      activeGrade !== "11" ||
      account() === "local"
    ) return;

    if (
      typeof window.QurioLearningSync?.refresh
      !== "function"
    ) return;

    const oldAccount = account();

    refreshing = true;

    try {

      const result =
        await window.QurioLearningSync.refresh();

      if (
        result?.ok &&
        account() === oldAccount
      ) {

        // Chỉ đọc dữ liệu theo khối đang chọn.
        // Không ghi đè trực tiếp dữ liệu trình duyệt.

        render();
      }

    } catch (error) {

      console.warn(
        "Qurio: Đang sử dụng dữ liệu học tập trên thiết bị.",
        error
      );

    } finally {

      refreshing = false;

    }
  }

  // =====================================
  // HIỂN THỊ TOÀN BỘ TRANG
  // =====================================

  function render() {

    const data = dataset();

    const history = getHistory(data);

    renderAccount();

    renderOverview(data);

    renderBars(data);

    renderTopics(data);

    renderHistory(history);

    renderTrend(history);

    renderInsight(data);

    renderErrors(history);
  }

  // =====================================
  // ĐIỀU HƯỚNG CHUNG
  // =====================================

  function initNavigation() {

    const sidebar = $("sidebar");

    const toggle = $("sidebarToggle");

    const backdrop = $("sidebarBackdrop");

    function closeMenu() {

      sidebar?.classList.remove(
        "is-open",
        "open"
      );

      if (backdrop) backdrop.hidden = true;

      toggle?.setAttribute(
        "aria-expanded",
        "false"
      );

      document.body.classList.remove(
        "menu-open"
      );
    }

    toggle?.addEventListener("click", () => {

      const opening =
        !sidebar?.classList.contains("is-open");

      sidebar?.classList.toggle(
        "is-open",
        opening
      );

      sidebar?.classList.toggle(
        "open",
        opening
      );

      if (backdrop) backdrop.hidden = !opening;

      toggle.setAttribute(
        "aria-expanded",
        String(opening)
      );

      document.body.classList.toggle(
        "menu-open",
        opening
      );
    });

    backdrop?.addEventListener(
      "click",
      closeMenu
    );

    document.addEventListener(
      "keydown",
      event => {
        if (event.key === "Escape") closeMenu();
      }
    );

    $("searchForm")?.addEventListener(
      "submit",
      event => event.preventDefault()
    );

    $("notificationToggle")?.addEventListener(
      "click",
      () => {
        const pop = $("notificationPopover");
        if (pop) pop.hidden = !pop.hidden;
      }
    );

    $("profileToggle")?.addEventListener(
      "click",
      () => {
        const pop = $("profileMenu");
        if (pop) pop.hidden = !pop.hidden;
      }
    );

    document.querySelectorAll(
      ".sidebar [data-nav]"
    ).forEach(link => {

      const active =
        link.dataset.nav === "progress";

      link.classList.toggle(
        "active",
        active
      );

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  // =====================================
  // KHỞI TẠO
  // =====================================

  function init() {

    initFilters();

    initNavigation();

    // Hiển thị dữ liệu trên thiết bị ngay,
    // không đợi Google Sheets trả kết quả.

    render();

    refreshCloud();

    window.addEventListener("storage", event => {

      if (
        event.key === null ||
        event.key === "nguoiDungHienTai" ||
        event.key?.startsWith(ROADMAP_KEY) ||
        event.key?.startsWith(AI_KEY)
      ) {
        render();
      }
    });

    window.addEventListener(
      "qurio:learning-sync",
      render
    );

    document.addEventListener(
      "qurio:attempt",
      render
    );

    document.addEventListener(
      "qurio:diagnostic-complete",
      render
    );

    window.addEventListener(
      "pageshow",
      render
    );

    document.addEventListener(
      "visibilitychange",
      () => {
        if (!document.hidden) render();
      }
    );

    if (location.hash === "#qurio-ai-advice") {

      requestAnimationFrame(() => {

        $("qurio-ai-advice")?.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });

      });
    }

    console.log(
      "Qurio: Trang Tiến độ đã khởi tạo."
    );
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      init
    );

  } else {

    init();

  }

})();
