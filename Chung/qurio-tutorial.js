
(function () {
    "use strict";

    const STORAGE_KEY = "qurio_tutorial_hidden_v1";

    const videos = [
        {
            tab: "Đăng ký & Đăng nhập",
            title: "Hướng dẫn đăng ký và đăng nhập",
            description:
                "Hướng dẫn tạo tài khoản và đăng nhập Qurio dành cho học sinh và giáo viên.",
            id: "ZpV7hOR6oX0"
        },
        {
            tab: "Phòng Lab",
            title: "Hướng dẫn sử dụng Qurio Lab",
            description:
                "Khám phá phòng thực hành trực tuyến với các môn Toán, Vật lý, Hóa học và Sinh học.",
            id: "qK2N4l-edO8"
        }
    ];

    function initTutorial() {

        if (document.getElementById("qurioTutorial")) {
            return;
        }

        const dialog = document.createElement("dialog");

        dialog.id = "qurioTutorial";
        dialog.setAttribute("aria-labelledby", "qtHeading");

        dialog.innerHTML = `
            <div class="qt-modal">

                <div class="qt-header">

                    <div class="qt-logo">▶</div>

                    <div class="qt-heading">
                        <h2 id="qtHeading">
                            Hướng dẫn sử dụng Qurio
                        </h2>
                        <p>Stay Curious. Keep Growing.</p>
                    </div>

                    <button type="button"
                            class="qt-close"
                            aria-label="Đóng hướng dẫn">
                        ×
                    </button>

                </div>

                <div class="qt-tabs"></div>

                <div class="qt-content">

                    <h3 id="qtVideoTitle"></h3>

                    <p id="qtVideoDescription"></p>

                    <div class="qt-video"
                         id="qtVideoContainer">
                    </div>

                    <a id="qtYoutubeLink"
                       class="qt-youtube"
                       target="_blank"
                       rel="noopener noreferrer">
                        Xem trực tiếp trên YouTube ↗
                    </a>

                </div>

                <div class="qt-footer">

                    <label class="qt-checkbox">
                        <input type="checkbox"
                               id="qtDontShow">
                        Không hiển thị lại cửa sổ này
                    </label>

                    <button type="button"
                            class="qt-done">
                        Bắt đầu khám phá →
                    </button>

                </div>

            </div>
        `;

        document.body.appendChild(dialog);

        const tabs = dialog.querySelector(".qt-tabs");
        const container = dialog.querySelector("#qtVideoContainer");
        const checkbox = dialog.querySelector("#qtDontShow");

        let previousOverflow = "";

        videos.forEach((video, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "qt-tab";
            button.textContent = video.tab;

            button.addEventListener("click", function () {
                selectVideo(index);
            });

            tabs.appendChild(button);

        });

        function selectVideo(index) {

            const video = videos[index];

            tabs.querySelectorAll(".qt-tab").forEach((tab, i) => {

                tab.classList.toggle("active", i === index);

                tab.setAttribute(
                    "aria-pressed",
                    String(i === index)
                );

            });

            dialog.querySelector("#qtVideoTitle").textContent =
                video.title;

            dialog.querySelector("#qtVideoDescription").textContent =
                video.description;

            dialog.querySelector("#qtYoutubeLink").href =
                "https://youtu.be/" + video.id;

            container.innerHTML = `
                <button type="button" class="qt-preview">
                    <strong>Qurio</strong>
                    <span class="qt-play">▶</span>
                    <span>Bấm để xem video hướng dẫn</span>
                </button>
            `;

            container.querySelector(".qt-preview")
                .addEventListener("click", function () {

                    const iframe = document.createElement("iframe");

                    iframe.src =
                        "https://www.youtube-nocookie.com/embed/" +
                        video.id +
                        "?autoplay=1&rel=0&playsinline=1";

                    iframe.title = video.title;

                    iframe.allow =
                        "autoplay; encrypted-media; picture-in-picture; fullscreen";

                    iframe.allowFullscreen = true;

                    iframe.referrerPolicy =
                        "strict-origin-when-cross-origin";

                    container.replaceChildren(iframe);

                });

        }

        function isHidden() {
            try {
                return localStorage.getItem(STORAGE_KEY) === "1";
            } catch (error) {
                return false;
            }
        }

        function openTutorial() {

            if (dialog.open) return;

            checkbox.checked = isHidden();

            selectVideo(0);

            previousOverflow = document.body.style.overflow;

            dialog.showModal();

            document.body.style.overflow = "hidden";

        }

        function closeTutorial() {

            try {
                if (checkbox.checked) {
                    localStorage.setItem(STORAGE_KEY, "1");
                } else {
                    localStorage.removeItem(STORAGE_KEY);
                }
            } catch (error) {
                console.warn("Qurio Tutorial: Không thể lưu tùy chọn.");
            }

            dialog.close();

        }

        dialog.addEventListener("close", function () {

            container.replaceChildren();

            document.body.style.overflow = previousOverflow;

        });

        dialog.addEventListener("cancel", function (event) {

            event.preventDefault();

            closeTutorial();

        });

        dialog.querySelector(".qt-close")
            .addEventListener("click", closeTutorial);

        dialog.querySelector(".qt-done")
            .addEventListener("click", closeTutorial);

        // Cho phép mở lại hướng dẫn từ bất kỳ nút nào.

        window.openQurioTutorial = openTutorial;

        // Tự động hiển thị khi truy cập website.

        if (!isHidden()) {
            openTutorial();
        }

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initTutorial,
            { once: true }
        );

    } else {

        initTutorial();

    }

})();
