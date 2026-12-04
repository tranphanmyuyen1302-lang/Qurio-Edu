
/*
 * QURIO - TEACHER HUB
 * Đồng bộ dữ liệu giáo viên với Google Sheets
 * Ưu tiên hiển thị họ và tên học sinh
 */

(() => {
  'use strict';

  const kinds = new Set([
    'question',
    'lessonPlan',
    'learningPath'
  ]);

  // ========================================
  // 1. CHỜ HỆ THỐNG XÁC THỰC
  // ========================================

  const waitAuth = () => new Promise((resolve, reject) => {
    let tries = 0;

    const test = () => {
      if (window.QurioAuth?.request) {
        resolve(window.QurioAuth);
        return;
      }

      if (++tries > 45) {
        reject(new Error(
          'Chưa tải được QurioAuth. Vui lòng đăng nhập lại.'
        ));
        return;
      }

      setTimeout(test, 120);
    };

    test();
  });

  // ========================================
  // 2. GỌI API GOOGLE APPS SCRIPT
  // ========================================

  const call = async (operation, data = {}) => {
    const auth = await waitAuth();

    return auth.request('teacherHub', {
      operation,
      ...data
    });
  };

  // ========================================
  // 3. XỬ LÝ HỌ VÀ TÊN HỌC SINH
  // ========================================

  const cleanName = value =>
    typeof value === 'string'
      ? value.trim().replace(/\s+/g, ' ')
      : '';

  function pickFullName(record) {
    if (!record || typeof record !== 'object') {
      return '';
    }

    const candidates = [
      record.HoTen,
      record.hoTen,
      record.fullName,
      record.studentFullName,
      record.displayName
    ];

    for (const value of candidates) {
      const name = cleanName(value);

      if (name) return name;
    }

    return '';
  }

  function normalizeSummary(result) {
    if (!result || typeof result !== 'object') {
      return result;
    }

    // Hỗ trợ cả API trả dữ liệu trực tiếp
    // và API trả trong trường data.
    const source =
      result.data &&
      typeof result.data === 'object' &&
      !Array.isArray(result.data)
        ? result.data
        : result;

    const students = Array.isArray(source.students)
      ? source.students
      : [];

    const attempts = Array.isArray(source.attempts)
      ? source.attempts
      : [];

    // Tạo bản sao, không sửa dữ liệu API gốc.
    const updatedStudents = students.map(student => {
      const fullName = pickFullName(student);

      if (!fullName) {
        return { ...student };
      }

      return {
        ...student,
        fullName,
        studentFullName: fullName
      };
    });

    // Chỉ ghép những hồ sơ học sinh mà API
    // đã trả về cho giáo viên được xác thực.
    const studentById = new Map();

    for (const student of updatedStudents) {
      const id = String(student.id ?? '').trim();

      if (id) studentById.set(id, student);
    }

    const updatedAttempts = attempts.map(attempt => {
      const studentId = String(
        attempt.studentId ?? ''
      ).trim();

      const student = studentById.get(studentId);

      const fullName =
        pickFullName(student) ||
        pickFullName(attempt);

      if (!fullName) {
        return { ...attempt };
      }

      return {
        ...attempt,
        studentFullName: fullName
      };
    });

    const updatedSource = {
      ...source,
      students: updatedStudents,
      attempts: updatedAttempts
    };

    if (source === result) {
      return updatedSource;
    }

    return {
      ...result,
      data: updatedSource
    };
  }

  // ========================================
  // 4. TẢI TỔNG HỢP DỮ LIỆU
  // ========================================

  let summaryPromise = null;
  let summaryAt = 0;

  function loadSummary(force = false) {
    if (
      !force &&
      summaryPromise &&
      Date.now() - summaryAt < 60000
    ) {
      return summaryPromise;
    }

    summaryAt = Date.now();

    summaryPromise = call('summary')
      .then(normalizeSummary)
      .catch(error => {
        summaryPromise = null;
        throw error;
      });

    return summaryPromise;
  }

  // ========================================
  // 5. HIỂN THỊ TRẠNG THÁI ĐỒNG BỘ
  // ========================================

  function info(message, failed = false) {
    let el = document.getElementById(
      'qth-sync-status'
    );

    if (!el) {
      el = document.createElement('div');
      el.id = 'qth-sync-status';
      el.setAttribute('role', 'status');

      el.style.cssText = [
        'position:fixed',
        'right:18px',
        'bottom:18px',
        'z-index:2000',
        'max-width:320px',
        'padding:9px 14px',
        'border:1px solid #ddd2f9',
        'border-radius:12px',
        'background:white',
        'color:#6045a6',
        'font:600 11px system-ui,sans-serif',
        'box-shadow:0 6px 20px #22144418',
        'pointer-events:none'
      ].join(';');

      document.body.appendChild(el);
    }

    el.textContent = message;

    el.style.color = failed
      ? '#b32635'
      : '#6045a6';
  }

  // ========================================
  // 6. ĐỒNG BỘ CÁC BỘ SƯU TẬP GIÁO VIÊN
  // ========================================

  function bindCollection({
    kind,
    getLocal,
    setLocal,
    storageKey
  }) {
    if (!kinds.has(kind)) {
      throw new Error(
        'Unsupported collection: ' + kind
      );
    }

    let base = new Map();
    let ready = false;
    let dirty = false;
    let busy = false;
    let timer = null;

    const snapshot = () => {
      const local = getLocal();
      return Array.isArray(local) ? local : [];
    };

    const asMap = arr => new Map(
      arr
        .filter(
          item =>
            item &&
            typeof item === 'object' &&
            item.id
        )
        .map(item => [
          String(item.id),
          JSON.stringify(item)
        ])
    );

    async function send() {
      if (!ready || busy) return;

      const now = snapshot();
      const current = asMap(now);

      const items = now.filter(
        item =>
          base.get(String(item.id)) !==
          JSON.stringify(item)
      );

      const deleteIds = [
        ...base.keys()
      ].filter(id => !current.has(id));

      if (
        !items.length &&
        !deleteIds.length
      ) {
        dirty = false;
        return;
      }

      if (
        items.length > 120 ||
        deleteIds.length > 120
      ) {
        info(
          'Có quá nhiều thay đổi; hãy chia nhỏ thao tác đồng bộ.',
          true
        );
        return;
      }

      busy = true;

      let succeeded = false;

      try {
        await call('collectionWrite', {
          kind,
          items,
          deleteIds
        });

        // Cập nhật mốc dữ liệu sau khi máy chủ
        // xác nhận ghi thành công.
        for (const id of deleteIds) {
          base.delete(id);
        }

        for (const item of items) {
          base.set(
            String(item.id),
            JSON.stringify(item)
          );
        }

        dirty = false;
        succeeded = true;

        info('✓ Đã đồng bộ Google Sheets');

        try {
          localStorage.setItem(
            'qurio_hub_migrated_' + kind,
            '1'
          );
        } catch (_) {}

      } catch (error) {
        dirty = true;

        info(
          'Chưa đồng bộ: ' +
          (error.message || 'Kiểm tra kết nối'),
          true
        );

      } finally {
        busy = false;

        const next = asMap(snapshot());

        if (
          succeeded &&
          (
            [...next].some(
              ([id, value]) =>
                base.get(id) !== value
            ) ||
            [...base.keys()].some(
              id => !next.has(id)
            )
          )
        ) {
          schedule();
        }
      }
    }

    function schedule() {
      dirty = true;

      if (!ready) return;

      clearTimeout(timer);

      timer = setTimeout(send, 850);
    }

    async function init() {
      try {
        const result = await call(
          'collectionGet',
          { kind }
        );

        const remote = Array.isArray(result.items)
          ? result.items
          : [];

        base = asMap(remote);

        const wasDirty = dirty;
        const local = snapshot();

        const migrated =
          localStorage.getItem(
            'qurio_hub_migrated_' + kind
          ) === '1';

        if (!wasDirty && remote.length) {
          setLocal(remote);

          try {
            localStorage.setItem(
              storageKey,
              JSON.stringify(remote)
            );
          } catch (_) {}

        } else if (
          !wasDirty &&
          !remote.length &&
          migrated
        ) {
          setLocal([]);

          try {
            localStorage.setItem(
              storageKey,
              '[]'
            );
          } catch (_) {}
        }

        ready = true;

        if (
          wasDirty ||
          (
            !remote.length &&
            local.length &&
            !migrated
          )
        ) {
          schedule();
        } else {
          info('✓ Dữ liệu giáo viên đã kết nối');
        }

      } catch (error) {
        info(
          'Đang lưu trên máy: ' +
          (error.message || 'Không kết nối API'),
          true
        );
      }
    }

    // Khởi tạo sau khi các script chung tải xong
    if (document.readyState === 'complete') {
      setTimeout(init, 0);
    } else {
      window.addEventListener(
        'load',
        init,
        { once: true }
      );
    }

    return {
      changed: schedule,
      refresh: init
    };
  }

  // ========================================
  // 7. CUNG CẤP API CHO CÁC TRANG QURIO
  // ========================================

  window.QurioTeacherHub = {
    loadSummary,
    bindCollection,
    info
  };

  console.info(
    'Qurio Teacher Hub: Đã kích hoạt đồng bộ và chuẩn hóa họ tên.'
  );

})();
