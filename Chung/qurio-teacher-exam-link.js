
/*
 * QURIO - TEACHER EXAM LINK
 * Duyệt đề nhanh và giao bài
 *
 * Nguồn dữ liệu chính: Google Sheets
 * Chỉ gọi API duyệt đề một lần
 * Không sử dụng localStorage
 */

(() => {
  'use strict';

  // ==========================================
  // 1. KIỂM TRA KHỞI TẠO
  // ==========================================

  if (window.__qurioTeacherExamLinkLoaded) return;

  if (
    typeof render !== 'function' ||
    typeof exams === 'undefined'
  ) {
    console.error(
      'Qurio: Trình quản lý đề chưa sẵn sàng.'
    );
    return;
  }

  window.__qurioTeacherExamLinkLoaded = true;

  const originalRender = render;
  const processing = new Set();

  // ==========================================
  // 2. KIỂM TRA NỘI DUNG ĐỀ
  // ==========================================

  function validateExam(exam) {
    if (!String(exam.title || '').trim()) {
      notice('Vui lòng nhập tên đề kiểm tra.');
      return false;
    }

    if (
      !Array.isArray(exam.questions) ||
      exam.questions.length === 0
    ) {
      notice('Đề kiểm tra phải có ít nhất một câu hỏi.');
      return false;
    }

    const invalidQuestion = exam.questions.some(q => {
      // Kiểm tra nội dung câu hỏi
      if (!String(q?.text || '').trim()) {
        return true;
      }

      // Kiểm tra câu hỏi trắc nghiệm
      if (
        ['single', 'multiple', 'truefalse', 'dropdown']
          .includes(q.type)
      ) {
        if (
          !Array.isArray(q.options) ||
          q.options.length < 2 ||
          q.options.some(
            option => !String(option || '').trim()
          )
        ) {
          return true;
        }

        if (
          !Array.isArray(q.correct) ||
          q.correct.length === 0 ||
          q.correct.some(
            index =>
              !Number.isInteger(index) ||
              index < 0 ||
              index >= q.options.length
          )
        ) {
          return true;
        }

        // Dạng một đáp án chỉ được chọn một đáp án
        if (
          ['single', 'truefalse', 'dropdown']
            .includes(q.type) &&
          q.correct.length !== 1
        ) {
          return true;
        }
      }

      return false;
    });

    if (invalidQuestion) {
      notice(
        'Vui lòng hoàn thành nội dung và đáp án các câu hỏi.'
      );
      return false;
    }

    return true;
  }

  // ==========================================
  // 3. HIỂN THỊ NÚT DUYỆT ĐỀ / GIAO BÀI
  // ==========================================

  render = function (...args) {
    originalRender(...args);

    const rows = document.querySelectorAll(
      '#examRows tr'
    );

    const filter =
      document.getElementById('filter')?.value || 'all';

    const search = (
      document.getElementById('search')?.value || ''
    ).toLowerCase().trim();

    const visible = exams.filter(exam => {
      const matchStatus =
        filter === 'all' ||
        exam.status === filter;

      const content = (
        String(exam.title || '') + ' ' +
        String(exam.subject || '')
      ).toLowerCase();

      return matchStatus && content.includes(search);
    });

    rows.forEach((row, index) => {
      const exam = visible[index];
      if (!exam) return;

      const holder = row.querySelector('.row-actions');
      if (!holder) return;

      // Xóa nút cũ để không bị trùng
      holder.querySelectorAll(
        '[data-approve-exam], [data-assign-exam]'
      ).forEach(button => button.remove());

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'mini';
      button.style.color = '#6535ce';

      const examId = String(exam.id);

      if (processing.has(examId)) {
        button.textContent = '⏳ Đang duyệt...';
        button.disabled = true;

      } else if (exam.status === 'draft') {
        button.textContent = '✓ Duyệt đề';
        button.dataset.approveExam = examId;

      } else if (
        exam.status === 'approved' ||
        exam.status === 'assigned'
      ) {
        button.textContent = '✈ Giao bài';
        button.dataset.assignExam = examId;

      } else {
        return;
      }

      holder.appendChild(button);
    });
  };

  // ==========================================
  // 4. XỬ LÝ DUYỆT ĐỀ VÀ GIAO BÀI
  // ==========================================

  document.addEventListener('click', async event => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = target.closest(
      '[data-approve-exam], [data-assign-exam]'
    );

    if (!button) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const examId = String(
      button.dataset.approveExam ||
      button.dataset.assignExam ||
      ''
    );

    if (!examId || processing.has(examId)) {
      return;
    }

    const exam = exams.find(
      item => String(item.id) === examId
    );

    if (!exam) {
      notice('Không tìm thấy đề kiểm tra.');
      return;
    }

    // ========================================
    // 5. DUYỆT ĐỀ NHANH
    // ========================================

    if (button.hasAttribute('data-approve-exam')) {

      // Chỉ cho phép duyệt bản nháp
      if (exam.status !== 'draft') {
        notice('Đề này không còn ở trạng thái bản nháp.');
        return;
      }

      // Kiểm tra câu hỏi và đáp án
      if (!validateExam(exam)) return;

      // Kiểm tra kết nối máy chủ
      if (
        typeof window.QurioAuth?.request !== 'function'
      ) {
        notice('Chưa kết nối được máy chủ Qurio.');
        return;
      }

      // Ngăn duyệt trùng
      processing.add(examId);

      // Cập nhật giao diện ngay
      render();

      try {
        // Gửi một yêu cầu duyệt lên Apps Script
        const response = await window.QurioAuth.request(
          'examCloudApprove',
          { examId }
        );

        if (!response || response.ok !== true) {
          throw new Error(
            response?.message ||
            'Máy chủ không xác nhận duyệt đề.'
          );
        }

        // Máy chủ xác nhận thành công
        // Không cần tải lại toàn bộ danh sách
        const currentExam = exams.find(
          item => String(item.id) === examId
        );

        if (currentExam) {
          currentExam.status =
            response.status === 'assigned'
              ? 'assigned'
              : 'approved';
        }

        notice(
          'Đã duyệt và lưu thành công lên Google Sheets!'
        );

      } catch (error) {
        console.error(
          'Qurio Exam Approve:',
          error
        );

        notice(
          'Duyệt đề thất bại: ' +
          (error?.message || 'Lỗi không xác định.')
        );

      } finally {
        processing.delete(examId);

        // Hiển thị trạng thái mới
        render();
      }

      return;
    }

    // ========================================
    // 6. GIAO BÀI
    // ========================================

    if (
      exam.status !== 'approved' &&
      exam.status !== 'assigned'
    ) {
      notice('Bạn cần duyệt đề trước khi giao bài.');
      return;
    }

    window.location.href =
      'giao-bai.html?examId=' +
      encodeURIComponent(examId);

  }, true);

  // ==========================================
  // 7. KHỞI TẠO
  // ==========================================

  // Trang chính tải danh sách từ Google Sheets.
  // File này bổ sung chức năng Duyệt đề / Giao bài.
  // Không dùng localStorage.
  // Không gọi examCloudList sau khi duyệt.

  render();

  console.info(
    'Qurio: Đã kích hoạt duyệt đề nhanh và kiểm tra đáp án.'
  );

})();
