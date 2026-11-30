
(async () => {
  'use strict';

  // ==========================================
  // 1. CẤU HÌNH TRÒ CHƠI
  // ==========================================

  const params = new URLSearchParams(location.search);

  const catalog = [
    { id: 'daily', group: 'featured', emoji: '⚡', name: 'Thử thách hằng ngày', desc: 'Ghép cặp kiến thức đa môn để khởi động mỗi ngày.', count: 5, kind: 'daily' },
    { id: 'adaptive', group: 'featured', emoji: '🧠', name: 'Thử thách thích ứng', desc: 'Phân loại các thẻ kiến thức và luyện tập từ kết quả.', count: 8, kind: 'adaptive' },
    { id: 'review', group: 'featured', emoji: '🎯', name: 'Khắc phục điểm yếu', desc: 'Ghép lại những kiến thức từng làm sai.', count: 8, kind: 'review' },
    { id: 'sprint', group: 'featured', emoji: '⏱️', name: 'Chạy đua 90 giây', desc: 'Săn sao kiến thức trong 75 giây.', count: 8, kind: 'sprint' },
    { id: 'marathon', group: 'featured', emoji: '🏁', name: 'Marathon kiến thức', desc: 'Lật thẻ và ghi nhớ kiến thức tổng hợp.', count: 15, kind: 'marathon' },
    { id: 'surprise', group: 'featured', emoji: '🎲', name: 'Hộp bí ẩn', desc: 'Giải mã đáp án bí ẩn từ nhiều môn học.', count: 7, kind: 'surprise' },

    { id: 'english-grammar', group: 'languages', emoji: '📝', name: 'Ngữ pháp tiếng Anh', desc: 'Thì, câu điều kiện, bị động và cấu trúc câu.', count: 5, kind: 'subject' },
    { id: 'english-vocab', group: 'languages', emoji: '🔤', name: 'Từ vựng tiếng Anh', desc: 'Từ đồng nghĩa, trái nghĩa và ý nghĩa từ.', count: 5, kind: 'subject' },
    { id: 'english-collocations', group: 'languages', emoji: '💬', name: 'Collocations & Phrasal Verbs', desc: 'Kết hợp từ và cụm từ thường gặp.', count: 5, kind: 'subject' },
    { id: 'english-reading', group: 'languages', emoji: '📖', name: 'Reading Mini', desc: 'Đọc đoạn ngắn và kiểm tra hiểu nội dung.', count: 5, kind: 'subject' },
    { id: 'chinese-hsk', group: 'languages', emoji: '🀄', name: 'Tiếng Trung cơ bản', desc: 'Từ vựng, pinyin và ngữ pháp HSK nhập môn.', count: 5, kind: 'subject' },
    { id: 'japanese-basic', group: 'languages', emoji: '🌸', name: 'Tiếng Nhật cơ bản', desc: 'Từ vựng và mẫu câu giao tiếp nhập môn.', count: 5, kind: 'subject' },

    { id: 'math-algebra', group: 'math', emoji: '🔢', name: 'Đại số', desc: 'Phương trình, đa thức, căn và hệ thức Viète.', count: 5, kind: 'subject' },
    { id: 'math-trigonometry', group: 'math', emoji: '📐', name: 'Lượng giác', desc: 'Sin, cos, tan và các công thức quen thuộc.', count: 5, kind: 'subject' },
    { id: 'math-geometry', group: 'math', emoji: '📏', name: 'Hình học', desc: 'Góc, diện tích, định lý và tính chất hình.', count: 5, kind: 'subject' },

    { id: 'computing-js', group: 'computing', emoji: '🟨', name: 'JavaScript', desc: 'DOM, mảng, biến, JSON và sự kiện web.', count: 5, kind: 'subject' },
    { id: 'computing-python', group: 'computing', emoji: '🐍', name: 'Python', desc: 'Cú pháp cơ bản, list, kiểu dữ liệu và vòng lặp.', count: 5, kind: 'subject' },
    { id: 'computing-logic', group: 'computing', emoji: '🧩', name: 'Logic & Nhị phân', desc: 'Cổng logic, hệ nhị phân và tư duy thuật toán.', count: 5, kind: 'subject' },

    { id: 'physics', group: 'science', emoji: '⚛️', name: 'Vật lý', desc: 'Đại lượng, công thức và hiện tượng vật lý.', count: 5, kind: 'subject' },
    { id: 'chemistry', group: 'science', emoji: '🧪', name: 'Hóa học', desc: 'Công thức, chất, dung dịch và phản ứng cơ bản.', count: 5, kind: 'subject' },
    { id: 'biology', group: 'science', emoji: '🌱', name: 'Sinh học', desc: 'Tế bào, sinh lý và kiến thức về sự sống.', count: 5, kind: 'subject' },

    { id: 'history', group: 'society', emoji: '🏛️', name: 'Lịch sử', desc: 'Sự kiện, nhân vật và dấu mốc lịch sử.', count: 5, kind: 'subject' },
    { id: 'geography', group: 'society', emoji: '🌍', name: 'Địa lý', desc: 'Trái Đất, bản đồ, khí hậu và các châu lục.', count: 5, kind: 'subject' },
    { id: 'study-skills', group: 'society', emoji: '💡', name: 'Kỹ năng học tập', desc: 'Ôn tập, tự đánh giá và tư duy học chủ động.', count: 5, kind: 'subject' }
  ];

  // ==========================================
  // 2. XÁC THỰC TÀI KHOẢN
  // ==========================================

  async function getCurrentUser() {
    if (
      typeof window.QurioAuth?.me !== 'function' &&
      window.__qgAuthLoading
    ) {
      await window.__qgAuthLoading;
    }

    if (typeof window.QurioAuth?.me !== 'function') {
      const globalScript = document.querySelector(
        'script[src*="qurio-global.js"]'
      );

      if (!globalScript) {
        throw new Error(
          'Không tìm thấy hệ thống đăng nhập Qurio.'
        );
      }

      const authURL = new URL(
        'chung.js',
        globalScript.src
      ).href;

      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = authURL;
        script.onload = resolve;
        script.onerror = () => reject(
          new Error('Không tải được chung.js.')
        );
        document.head.appendChild(script);
      });
    }

    if (typeof window.QurioAuth?.me !== 'function') {
      throw new Error(
        'Hệ thống xác thực chưa sẵn sàng.'
      );
    }

    const result = await window.QurioAuth.me();
    const user = result?.user || result;

    if (!user?.id) {
      throw new Error(
        'Bạn cần đăng nhập để lưu kết quả.'
      );
    }

    return user;
  }

  let user;

  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error('Qurio Arcade:', error);

    alert(
      'Không thể xác định tài khoản. ' +
      'Vui lòng đăng nhập rồi tải lại trang.'
    );

    return;
  }

  // ==========================================
  // 3. KHÓA DỮ LIỆU THEO TÀI KHOẢN
  // ==========================================

  const key =
    'qurio_challenges_v2:user:' +
    encodeURIComponent(String(user.id));

  console.info(
    'Qurio Arcade: Đã khởi tạo dữ liệu cá nhân.'
  );

  // ==========================================
  // 4. TẢI DỮ LIỆU CÁ NHÂN
  // ==========================================

  const makeState = () => ({
    xp: 0,
    completed: 0,
    days: [],
    history: [],
    wrong: []
  });

  let state;

  try {
    const stored = JSON.parse(
      localStorage.getItem(key) || '{}'
    );

    state = {
      ...makeState(),
      ...(stored &&
      typeof stored === 'object' &&
      !Array.isArray(stored)
        ? stored
        : {})
    };
  } catch (error) {
    console.warn(
      'Không đọc được dữ liệu thử thách:',
      error
    );

    state = makeState();
  }

  if (!Array.isArray(state.wrong)) {
    state.wrong = [];
  }

  if (!Array.isArray(state.history)) {
    state.history = [];
  }

  if (!Array.isArray(state.days)) {
    state.days = [];
  }

  state.xp = Math.max(0, Number(state.xp) || 0);
  state.completed = Math.max(
    0,
    Number(state.completed) || 0
  );

  // ==========================================
  // 5. LƯU DỮ LIỆU
  // ==========================================

  const save = () => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(state)
      );
    } catch (error) {
      console.error(
        'Qurio Arcade: Không lưu được dữ liệu.',
        error
      );
    }
  };

  const dayKey = () => {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  };

  // ==========================================
  // 6. CỘNG XP KHI HOÀN THÀNH
  // ==========================================

  const award = (xp, name) => {
    const earnedXP = Math.max(
      0,
      Number(xp) || 0
    );

    if (earnedXP <= 0) return;

    state.xp += earnedXP;
    state.completed += 1;

    const today = dayKey();

    if (!state.days.includes(today)) {
      state.days.push(today);
    }

    state.history.unshift({
      label: String(name || 'Hoàn thành thử thách'),
      name: String(name || 'Hoàn thành thử thách'),
      xp: earnedXP,
      date: new Date().toLocaleString('vi-VN')
    });

    state.history = state.history.slice(0, 80);

    save();
  };

  // ==========================================
  // 7. KHỞI TẠO GAME
  // ==========================================

  if (typeof window.QurioGames?.create !== 'function') {
    console.error(
      'Chưa tải được thư viện QurioGames.'
    );

    alert(
      'Không thể mở trò chơi. ' +
      'Vui lòng tải lại trang.'
    );

    return;
  }

  const hub = window.QurioGames.create({
    questions: window.QURIO_CHALLENGE_BANK || [],
    catalog,
    state,
    save,
    award
  });

  // ==========================================
  // 8. NÚT QUAY LẠI
  // ==========================================

  const closeButton =
    document.getElementById('closeQuiz');

  if (closeButton) {
    closeButton.onclick = () => {
      location.href =
        'thu-thach.html#gameModesSection';
    };
  }

  // ==========================================
  // 9. XÁC ĐỊNH TRÒ CHƠI ĐƯỢC CHỌN
  // ==========================================

  const challenge =
    catalog.find(
      item => item.id === params.get('challenge')
    ) || catalog[0];

  const gameMode =
    params.get('mode') ||
    window.QurioGames.modeFor(challenge).id;

  document.body.dataset.mode = gameMode;

  const modeObj =
    window.QurioGames.modes?.find(
      item => item.id === gameMode
    );

  const gameTypeTag =
    document.getElementById('gameTypeTag');

  if (gameTypeTag) {
    gameTypeTag.textContent =
      (modeObj?.emoji || '🎮') +
      ' ' +
      (modeObj?.label || 'Qurio Arcade').toUpperCase();
  }

  // ==========================================
  // 10. TẢI CÂU HỎI VÀ BẮT ĐẦU
  // ==========================================

  async function startGame() {
    try {
      if (
        typeof window.QurioBankEngine
          ?.loadPublished === 'function'
      ) {
        await window.QurioBankEngine.loadPublished();
      }
    } catch (error) {
      console.warn(
        'Không tải được ngân hàng câu hỏi bổ sung:',
        error
      );
    }

    try {
      hub.start(challenge, gameMode);
    } catch (error) {
      console.error(
        'Không thể bắt đầu trò chơi:',
        error
      );

      alert(
        'Không thể bắt đầu trò chơi. ' +
        'Vui lòng kiểm tra lại dữ liệu.'
      );
    }
  }

  await startGame();

})();
