(() => {
  'use strict';

  if (window.QurioAuth) return;

  // Dán lại URL Apps Script của bạn, kết thúc bằng /exec.
  const API_URL = 'https://script.google.com/macros/s/AKfycbzB94y2i27gDUvH6stYkV5FqpI4aLAfXVomNfl9TSw8ckREkc7VvjCzjbnqqAISV2OL/exec';

  const HOME_URL = '../Trang Chủ/trang-chu.html';

  const STORAGE_KEY = 'qurio_session';
  const $ = id => document.getElementById(id);

  const message = $('message');
  const loginForm = $('loginForm');
  const registerForm = $('registerForm');

// ======================================
// QURIO - FULLSCREEN AUTH LOADING
// ======================================

const authOverlay = $('qurioAuthOverlay');
const authOverlayText = $('qurioAuthOverlayText');
const authProgressFill = $('qurioAuthProgressFill');
const authProgressMeta = $('qurioAuthProgressMeta');

let authProgressTimer = null;
let authProgressStartedAt = 0;

// Cập nhật % và thời gian
function updateAuthProgress() {
  if (
    !authProgressStartedAt ||
    !authOverlay ||
    authOverlay.hidden
  ) return;

  const elapsed = Date.now() - authProgressStartedAt;

  // Phần trăm mô phỏng, tối đa 95%
  const percent = Math.min(
    95,
    Math.round(
      100 * (1 - Math.exp(-elapsed / 3900))
    )
  );

  if (authProgressFill) {
    authProgressFill.style.width = percent + '%';
  }

  if (authProgressMeta) {
    const seconds = (elapsed / 1000)
      .toFixed(1)
      .replace('.', ',');

    authProgressMeta.textContent =
      percent + '% · ' + seconds + ' giây';
  }
}

// Bật / tắt màn hình loading
function setAuthOverlay(loading, text = '') {
  if (!authOverlay) return;

  if (loading) {

    const lower = String(text).toLowerCase();

    if (authOverlayText) {
      authOverlayText.textContent =
        lower.includes('tạo tài khoản')
          ? 'Đang đăng ký...'
          : lower.includes('google') ||
            lower.includes('cửa sổ')
            ? 'Đang kết nối Google...'
            : 'Đang đăng nhập...';
    }

    if (!authProgressStartedAt) {
      authProgressStartedAt = Date.now();

      if (authProgressFill) {
        authProgressFill.style.width = '0%';
      }

      if (authProgressMeta) {
        authProgressMeta.textContent =
          '0% · 0,0 giây';
      }
    }

    authOverlay.hidden = false;

    authOverlay.setAttribute(
      'aria-hidden',
      'false'
    );

    document.body.classList.add(
      'qurio-auth-pending'
    );

    if (authProgressTimer === null) {
      authProgressTimer = setInterval(
        updateAuthProgress,
        120
      );
    }

    updateAuthProgress();

  } else {

    if (authProgressTimer !== null) {
      clearInterval(authProgressTimer);
      authProgressTimer = null;
    }

    authProgressStartedAt = 0;

    authOverlay.hidden = true;

    authOverlay.setAttribute(
      'aria-hidden',
      'true'
    );

    document.body.classList.remove(
      'qurio-auth-pending'
    );
  }
}

  
function show(text, type = 'info') {
  const isLoading = type === 'loading';

  // Bật loading hoặc tắt khi có kết quả
  setAuthOverlay(isLoading, text);

  if (!message) return;

  // Loading thì không hiện ô thông báo nhỏ
  if (isLoading && authOverlay) {
    message.hidden = true;
    message.className = 'message';
    return;
  }

  // Thông báo kết quả như bình thường
  message.textContent = text;
  message.className = 'message ' + type;
  message.hidden = false;

  if (
    type === 'success' ||
    type === 'error'
  ) {
    message.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }
}

  function clearMessage() {
    if (message) message.hidden = true;
  }

    async function api(action, data = {}) {
    const isAi = action === 'qurioAi' || action === 'qurioChatHistory';
    const endpoint = isAi ? window.QURIO_SITE?.aiApiUrl : API_URL;

    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(endpoint || '')) {
      throw new Error(isAi
        ? 'Kiểm tra aiApiUrl trong Chung/site-config.js.'
        : 'Kiểm tra API_URL trong Chung/chung.js.');
    }

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        body: JSON.stringify({ action, ...data })
      });
    } catch (_) {
      throw new Error('Không kết nối được Apps Script. Kiểm tra mạng và quyền truy cập Web App.');
    }

    let result;
    try {
      result = await response.json();
    } catch (_) {
      throw new Error('API không trả về JSON. Kiểm tra URL /exec và quyền truy cập Web App.');
    }

    if (!response.ok || !result?.ok) {
      throw new Error(result?.message || 'Yêu cầu không thành công.');
    }

    return result;
  }

  
async function submit(form, label, task) {
  const button = form.querySelector(
    'button[type="submit"]'
  );

  if (!button || button.disabled) return;

  clearMessage();

  button.disabled = true;
  button.setAttribute('aria-busy', 'true');

  // Bật vòng quay toàn màn hình
  show(label, 'loading');

  try {
    // Chờ Apps Script xử lý
    await task();

  } catch (error) {
    // Thông báo lỗi nếu thất bại
    show(
      error.message || 'Có lỗi xảy ra.',
      'error'
    );

  } finally {
    // Luôn tắt màn hình loading
    setAuthOverlay(false);

    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
}


  function loadSession() {
    // A stale per-tab session must not conceal a valid remembered session.
    const sessions = [];
    for (const storage of [sessionStorage, localStorage]) {
      try {
        const raw = storage.getItem(STORAGE_KEY);
        if (!raw) continue;
        const value = JSON.parse(raw);
        if (value && typeof value.token === 'string' &&
            Number(value.expiresAt) > Date.now()) sessions.push(value);
      } catch (_) { /* Storage is unavailable or contains invalid data. */ }
    }
    sessions.sort((a, b) => Number(b.expiresAt) - Number(a.expiresAt));
    return sessions[0] || null;
  }

  function afterLoginURL() {
    const next = new URLSearchParams(location.search).get('next');
    if (next && next.startsWith('/') && !next.startsWith('//') &&
        !next.includes('\\')) {
      try {
        const target = new URL(next, location.origin);
        if (target.origin === location.origin &&
            !decodeURIComponent(target.pathname).endsWith('/Đăng Nhập/dang-nhap.html')) {
          return target.href;
        }
      } catch (_) { /* Ignore malformed return URLs. */ }
    }
    return HOME_URL;
  }

  function clearSession() {
  sessionStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STORAGE_KEY);

  // Xóa Cache khi đăng xuất hoặc đổi tài khoản
  sessionStorage.removeItem(
    "qurio_explore_v1_classes"
  );

  sessionStorage.removeItem(
    "qurio_explore_v1_assignments"
  );
}
  let qurioMePending_ = null;
let qurioMeToken_ = null;
  window.QurioAuth = {
    async request(action, data = {}) {
  const saved = loadSession();

  if (!saved || saved.expiresAt <= Date.now()) {
    throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
  }

  return api(action, {
    ...data,
    token: saved.token
  });
},
    async social(idToken, options = {}) {
      const result = await api('oauth', {
        idToken,
        intent: options.intent,
        agreeTerms: options.agreeTerms === true,
        remember: options.remember === true
      });

      clearSession();

      const storage = options.remember
        ? localStorage
        : sessionStorage;

      storage.setItem(
        STORAGE_KEY,
        
JSON.stringify({
  token: result.token,
  expiresAt: result.expiresAt,

  // Chỉ lưu thông tin để hiển thị nhanh
  displayUser: result.user ? {
    name: String(
      result.user.fullName ||
      result.user.username ||
      result.user.name ||
      'Người dùng'
    ),
    role: result.user.role
  } : null
})

      );

      show(result.message, 'success');

      window.location.assign(afterLoginURL());

      return result.user;
    },

    async me() {
  const saved = loadSession();

  if (!saved) {
    throw new Error('Bạn chưa đăng nhập.');
  }

  if (saved.expiresAt <= Date.now()) {
    clearSession();
    throw new Error('Phiên đăng nhập đã hết hạn.');
  }

  // Tái sử dụng yêu cầu xác thực đang chạy
  if (
    qurioMePending_ &&
    qurioMeToken_ === saved.token
  ) {
    return qurioMePending_;
  }

  qurioMeToken_ = saved.token;

  const pending = (async () => {
    const result = await api('me', {
      token: saved.token
    });

    const current = loadSession();

    if (
      !current ||
      current.token !== saved.token ||
      current.expiresAt <= Date.now()
    ) {
      throw new Error('Phiên đăng nhập đã thay đổi.');
    }

    return result.user;
  })();

  qurioMePending_ = pending;

  try {
    return await pending;
  } finally {
    if (qurioMePending_ === pending) {
      qurioMePending_ = null;
      qurioMeToken_ = null;
    }
  }
},

    async logout() {
      const saved = loadSession();

      try {
        if (saved) {
          await api('logout', {
            token: saved.token
          });
        }
      } finally {
        clearSession();
      }
    }
  };

  document.querySelectorAll('input, select').forEach(input => {
    input.addEventListener('input', clearMessage);
    input.addEventListener('change', clearMessage);
  });

  if (message) {
    message.setAttribute('aria-live', 'polite');
  }

  // ===== HIỆN / ẨN MẬT KHẨU =====

  const eye = visible => `
    <svg class="eye-icon" viewBox="0 0 24 24"
      fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round"
      aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/>
      <circle cx="12" cy="12" r="3"/>
      ${visible ? '<path d="m3 3 18 18"/>' : ''}
    </svg>
  `;

  document
    .querySelectorAll('[data-toggle], #togglePassword')
    .forEach(button => {
      button.innerHTML = eye(false);
      button.setAttribute('aria-pressed', 'false');

      button.addEventListener('click', () => {
        const input = $(
          button.dataset.toggle || 'password'
        );

        const visible = input.type === 'password';

        input.type = visible ? 'text' : 'password';
        button.innerHTML = eye(visible);

        button.setAttribute(
          'aria-pressed',
          String(visible)
        );

        button.setAttribute(
          'aria-label',
          visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
        );

        button.title = visible
          ? 'Ẩn mật khẩu'
          : 'Hiện mật khẩu';
      });
    });

  // ===== ĐĂNG KÝ BẰNG BIỂU MẪU =====

  if (registerForm) {
    function updateRole() {
      const teacher =
        registerForm.elements.role.value === 'teacher';

      $('studentRole').classList.toggle('active', !teacher);
      $('teacherRole').classList.toggle('active', teacher);

      $('studentFields').hidden = teacher;
      $('teacherFields').hidden = !teacher;

      $('className').disabled = teacher;
      $('className').required = !teacher;

      ['subject', 'adminCode'].forEach(id => {
        $(id).disabled = !teacher;
        $(id).required = teacher;
      });

      $('submitLabel').textContent = teacher
        ? 'Tạo tài khoản giáo viên'
        : 'Tạo tài khoản học sinh';

      clearMessage();
    }

    registerForm
      .querySelectorAll('[name="role"]')
      .forEach(input => {
        input.addEventListener('change', updateRole);
      });

    updateRole();

    registerForm.addEventListener('submit', event => {
      event.preventDefault();

      [
        'username',
        'fullName',
        'email',
        'className',
        'adminCode'
      ].forEach(id => {
        $(id).value = $(id).value.trim();
      });

      if (!registerForm.reportValidity()) return;

      const password = $('password').value;

      if (
        !/[a-z]/.test(password) ||
        !/[A-Z]/.test(password) ||
        !/[0-9]/.test(password)
      ) {
        show(
          'Mật khẩu cần có chữ hoa, chữ thường và số.',
          'error'
        );

        $('password').focus();
        return;
      }

      if (password !== $('confirmPassword').value) {
        show('Mật khẩu xác nhận không khớp.', 'error');
        $('confirmPassword').focus();
        return;
      }

      submit(
        registerForm,
        'Đang tạo tài khoản, vui lòng chờ…',
        async () => {
          const result = await api('register', {
            username: $('username').value.trim(),
            fullName: $('fullName').value.trim(),
            email: $('email').value.trim(),
            password: $('password').value,
            role: registerForm.elements.role.value,
            className: $('className').value.trim(),
            subject: $('subject').value,
            adminCode: $('adminCode').value.trim(),
            agreeTerms: $('agreeTerms').checked
          });

          registerForm.reset();
          updateRole();

          show(result.message, 'success');
        }
      );
    });
  }

  // ===== ĐĂNG NHẬP BẰNG BIỂU MẪU =====

  if (loginForm) {
    loginForm.addEventListener('submit', event => {
      event.preventDefault();

      if (!loginForm.reportValidity()) return;

      submit(
        loginForm,
        'Đang kiểm tra tài khoản, vui lòng chờ…',
        async () => {
          const remember = $('remember').checked;

          const result = await api('login', {
            identifier: $('email').value.trim(),
            password: $('password').value,
            remember
          });

          clearSession();

          const storage = remember
            ? localStorage
            : sessionStorage;

          storage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              token: result.token,
              expiresAt: result.expiresAt
            })
          );

          $('password').value = '';
          show(result.message, 'success');

          window.location.assign(afterLoginURL());
        }
      );
    });
  }

  if ($('forgotPassword')) {
    $('forgotPassword').addEventListener('click', event => {
      event.preventDefault();
      show('Chức năng quên mật khẩu chưa được kết nối.');
    });
  }

  // ===== ĐĂNG NHẬP / ĐĂNG KÝ GOOGLE =====

  const firebaseConfig = {
    apiKey: 'AIzaSyARi-VNnGkD14HrbC7bykFGc2b3JX-KmhY',
    authDomain: 'qurio-d7925.firebaseapp.com',
    projectId: 'qurio-d7925',
    appId: '1:775300269266:web:4b61a28423a23a576c990b'
  };

  let firebase;
  let firebaseError;
  let googleBusy = false;

  const googleButtons = [
    'googleLogin',
    'googleRegister'
  ].map($).filter(Boolean);

  if (googleButtons.length) {
    Promise.all([
      import('https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js')
    ]).then(([appSdk, authSdk]) => {
      const app = appSdk.initializeApp(
        firebaseConfig,
        'qurio-google'
      );

      const auth = authSdk.initializeAuth(app, {
        persistence: authSdk.inMemoryPersistence,
        popupRedirectResolver:
          authSdk.browserPopupRedirectResolver
      });

      firebase = {
        auth,
        sdk: authSdk
      };
    }).catch(error => {
      console.error('Không tải được Firebase SDK:', error);

      firebaseError =
        'Không tải được Firebase. Kiểm tra mạng, tải lại trang và xem lỗi trong F12 → Console.';
    });
  }

  googleButtons.forEach(button => {
    button.addEventListener('click', async () => {
      if (googleBusy) return;

      if (firebaseError) {
        show(firebaseError, 'error');
        return;
      }

      if (!firebase) {
        show(
          'Đang tải Firebase, bạn chờ một chút rồi bấm Google lại nhé.'
        );
        return;
      }

      if (registerForm) {
        if (
          registerForm.elements.role.value === 'teacher'
        ) {
          show(
            'Tài khoản giáo viên cần đăng ký bằng biểu mẫu và mã xác nhận.',
            'error'
          );
          return;
        }

        if (!$('agreeTerms').checked) {
          show(
            'Bạn cần tích đồng ý điều khoản trước khi đăng ký bằng Google.',
            'error'
          );

          $('agreeTerms').focus();
          return;
        }
      }

      googleBusy = true;

      googleButtons.forEach(item => {
        item.disabled = true;
      });

      button.setAttribute('aria-busy', 'true');
      show('Đang mở cửa sổ Google…');

      try {
        const provider =
          new firebase.sdk.GoogleAuthProvider();

        provider.setCustomParameters({
          prompt: 'select_account'
        });

        const result =
          await firebase.sdk.signInWithPopup(
            firebase.auth,
            provider
          );

        const idToken =
          await result.user.getIdToken();

        show('Đang kết nối tài khoản với Qurio…');

        await window.QurioAuth.social(idToken, {
          intent: registerForm ? 'register' : 'login',
          agreeTerms: !!$('agreeTerms')?.checked,
          remember: !!$('remember')?.checked
        });
      } catch (error) {
        const errors = {
          'auth/unauthorized-domain':
            'Mở website bằng localhost thay cho 127.0.0.1. Kiểm tra Authorized domains trong Firebase.',

          'auth/popup-blocked':
            'Trình duyệt đang chặn popup. Cho phép cửa sổ bật lên rồi thử lại.',

          'auth/popup-closed-by-user':
            'Bạn đã đóng cửa sổ Google. Bấm lại để tiếp tục.',

          'auth/operation-not-allowed':
            'Cần bật Google trong Firebase Authentication.',

          'auth/network-request-failed':
            'Không kết nối được Firebase. Kiểm tra mạng rồi thử lại.',

          'auth/account-exists-with-different-credential':
            'Email đã dùng phương thức đăng nhập khác. Hãy dùng phương thức đã đăng ký.'
        };

        show(
          errors[error.code] || (
            error.code
              ? 'Lỗi Google: ' + error.code
              : error.message
          ),
          'error'
        );
      
} finally {
  // Tắt màn hình loading khi hoàn tất
  setAuthOverlay(false);

  try {
    if (firebase) {
      await firebase.sdk.signOut(firebase.auth);
    }
  } catch (_) {}

  googleBusy = false;

  googleButtons.forEach(item => {
    item.disabled = false;
  });

  button.removeAttribute('aria-busy');
}

    });
  });
})();
// ========================================
// QURIO - EXPLORE DATA PREFETCH
// ========================================

let qurioExplorePrefetchPending = null;

async function qurioPrefetchExplore() {
  if (qurioExplorePrefetchPending) {
    return qurioExplorePrefetchPending;
  }

  const session = loadSession();

  if (!session) return;

  // Chỉ tải trước dữ liệu cho học sinh
  const role = String(
    session.displayUser?.role || ""
  ).trim().toLowerCase();

  if (role !== "student") return;

  const expectedToken = session.token;

  const prefix = "qurio_explore_v1_";
  const ttl = 5 * 60 * 1000;

  function cacheIsFresh(name) {
    try {
      const cached = JSON.parse(
        sessionStorage.getItem(prefix + name) || "null"
      );

      return (
        cached &&
        cached.token === expectedToken &&
        Array.isArray(cached.data) &&
        Date.now() - cached.savedAt < ttl
      );
    } catch (_) {
      return false;
    }
  }

  function saveCache(name, data) {
    const current = loadSession();

    if (
      !current ||
      current.token !== expectedToken ||
      !Array.isArray(data)
    ) {
      return;
    }

    try {
      sessionStorage.setItem(
        prefix + name,
        JSON.stringify({
          token: expectedToken,
          savedAt: Date.now(),
          data
        })
      );
    } catch (_) {}
  }

  qurioExplorePrefetchPending = (async () => {
    try {
      const tasks = [];

      // Tải trước danh sách lớp
      if (!cacheIsFresh("classes")) {
        tasks.push(
          window.QurioAuth.request(
            "classMyClasses"
          ).then(result => {
            if (result.ok !== false) {
              saveCache("classes", result.classes);
            }
          })
        );
      }

      // Tải trước bài tập được giao
      if (!cacheIsFresh("assignments")) {
        tasks.push(
          window.QurioAuth.request(
            "studentAssignmentList"
          ).then(result => {
            if (!Array.isArray(result.assignments)) {
              return;
            }

            const data = result.assignments.map(a => ({
              id: a.id,
              title: a.title,
              subject: a.subject,
              className: a.className,
              minutes: a.minutes,
              questionCount: a.questionCount,
              instructions: a.instructions,
              dueAt: a.dueAt,
              submittedAt: a.submittedAt,
              attemptExpired: a.attemptExpired,
              submission: a.submission ? true : null
            }));

            saveCache("assignments", data);
          })
        );
      }

      await Promise.allSettled(tasks);

    } catch (error) {
      console.warn("Qurio Prefetch:", error);
    }
  })();

  try {
    await qurioExplorePrefetchPending;
  } finally {
    qurioExplorePrefetchPending = null;
  }
}

// Chỉ tải trước khi đang ở Trang chủ
function startQurioExplorePrefetch() {
  const path = decodeURIComponent(
    window.location.pathname
  ).toLowerCase();

  const isHome =
    path.endsWith("/trang-chu.html") ||
    path === "/" ||
    path.endsWith("/index.html");

  if (!isHome) return;

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(
      () => qurioPrefetchExplore(),
      { timeout: 2500 }
    );
  } else {
    setTimeout(
      () => qurioPrefetchExplore(),
      1500
    );
  }
}

if (document.readyState === "complete") {
  startQurioExplorePrefetch();
} else {
  window.addEventListener(
    "load",
    startQurioExplorePrefetch,
    { once: true }
  );
}