
/*
 * QURIO - TEACHER EXAM LINK
 * Duyệt đề nhanh và giao bài
 *
 * Nguồn dữ liệu: Google Sheets
 * Chỉ gọi API duyệt đề một lần
 * Không sử dụng localStorage
 */

(() => {
  'use strict';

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
  // 1. HIỂN THỊ NÚT DUYỆT ĐỀ / GIAO BÀI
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

      // Không tạo nút trùng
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
  // 2. XỬ LÝ DUYỆT ĐỀ VÀ GIAO BÀI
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

    if (!examId) return;

    const exam = exams.find(
      item => String(item.id) === examId
    );

    if (!exam) {
      notice('Không tìm thấy đề kiểm tra.');
      return;
    }

    // ========================================
    // 3. DUYỆT ĐỀ - CHỈ GỌI API MỘT LẦN
    // ========================================

    if (button.dataset.approveExam) {
      if (processing.has(examId)) return;

      // Kiểm tra nội dung đề
      if (
        !String(exam.title || '').trim() ||
        !Array.isArray(exam.questions) ||
        exam.questions.length === 0 ||
        exam.questions.some(
          question =>
            !String(question.text || '').trim()
        )
      ) {
        notice(
          'Vui lòng hoàn thành tên đề và nội dung câu hỏi.'
        );
        return;
      }

      if (
        typeof window.QurioAuth?.request !== 'function'
      ) {
        notice('Chưa kết nối được máy chủ Qurio.');
        return;
      }

      processing.add(examId);

      // Hiển thị trạng thái xử lý ngay
      render();

      try {
        // Chỉ gọi một API duyệt đề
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

        // Máy chủ đã lưu thành công
        // Cập nhật giao diện ngay, không gọi examCloudList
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
          'Đã duyệt đề và lưu thành công lên Google Sheets!'
        );

      } catch (error) {
        console.error('Qurio Exam Approve:', error);

        notice(
          'Duyệt đề thất bại: ' +
          (error?.message || 'Lỗi không xác định.')
        );

      } finally {
        processing.delete(examId);

        // Cập nhật bảng ngay, không cần tải lại trang
        render();
      }

      return;
    }

    // ========================================
    // 4. GIAO BÀI
    // ========================================

    if (processing.has(examId)) return;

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
  // 5. KHỞI TẠO
  // ==========================================

  // Danh sách ban đầu được trang chính tải từ Google Sheets.
  // Không lấy dữ liệu cũ từ localStorage.
  // Không gọi API tải lại sau khi duyệt.

  render();

  console.info(
    'Qurio: Đã kích hoạt chế độ duyệt đề nhanh.'
  );

})();
