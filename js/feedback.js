/**
 * 推薦新地點與學生回饋表單模組
 */
(function (global) {
    'use strict';

    var FeedbackModule = {
        init: function () {
            this.bindRecommendForm();
            this.bindFeedbackForm();
            this.renderRecommendations();
            this.renderFeedbacks();
        },

        showAlert: function (el, message, isSuccess) {
            if (!el) return;
            el.textContent = message;
            el.className = 'form-alert ' + (isSuccess ? 'is-success' : 'is-error');
            el.hidden = false;
        },

        bindRecommendForm: function () {
            var form = document.getElementById('recommend-form');
            var alertEl = document.getElementById('recommend-form-feedback');
            var self = this;
            if (!form) return;

            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var payload = {
                    name: document.getElementById('rec-name').value.trim(),
                    location: document.getElementById('rec-location').value.trim(),
                    category: document.getElementById('rec-category').value,
                    reason: document.getElementById('rec-reason').value.trim(),
                    experience: document.getElementById('rec-experience').value.trim(),
                    nickname: document.getElementById('rec-nickname').value.trim()
                };

                if (!payload.name || !payload.location || !payload.category || !payload.reason || !payload.experience || !payload.nickname) {
                    self.showAlert(alertEl, '請完整填寫所有必填欄位。', false);
                    return;
                }

                global.App.Storage.addRecommendation(payload);
                form.reset();
                self.showAlert(alertEl, '已成功儲存推薦！提醒：此展示版僅儲存於您的瀏覽器本機紀錄，不會傳送給管理者。', true);
                self.renderRecommendations();
            });
        },

        renderRecommendations: function () {
            var listEl = document.getElementById('recommend-list');
            if (!listEl) return;

            var Storage = global.App.Storage;
            var items = Storage.getRecommendations();

            if (items.length === 0) {
                listEl.innerHTML = '<p class="section-subtitle-sm">目前尚無本機推薦紀錄。</p>';
                return;
            }

            listEl.innerHTML = items.map(function (item) {
                return (
                    '<div class="record-card">' +
                    '<div class="record-header">' +
                    '<h3 class="record-title">' + Storage.escapeHTML(item.name) + '（' + Storage.escapeHTML(item.category) + '）</h3>' +
                    '<span class="record-meta">' + Storage.escapeHTML(item.nickname) + '・' + Storage.formatDate(item.createdAt) + '</span>' +
                    '</div>' +
                    '<p class="record-sub">位置：' + Storage.escapeHTML(item.location) + '</p>' +
                    '<p class="record-body">推薦原因：' + Storage.escapeHTML(item.reason) + '\n使用心得：' + Storage.escapeHTML(item.experience) + '</p>' +
                    '</div>'
                );
            }).join('');
        },

        bindFeedbackForm: function () {
            var form = document.getElementById('feedback-form');
            var alertEl = document.getElementById('feedback-form-feedback');
            var self = this;
            if (!form) return;

            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var payload = {
                    type: document.getElementById('fb-type').value,
                    nickname: document.getElementById('fb-nickname').value.trim(),
                    content: document.getElementById('fb-content').value.trim()
                };

                if (!payload.type || !payload.nickname || !payload.content) {
                    self.showAlert(alertEl, '請選擇回饋類型並填寫暱稱與內容。', false);
                    return;
                }

                global.App.Storage.addFeedback(payload);
                form.reset();
                self.showAlert(alertEl, '感謝您的回饋！已儲存於目前瀏覽器（LocalStorage），重新整理後仍可查看。', true);
                self.renderFeedbacks();
            });
        },

        renderFeedbacks: function () {
            var listEl = document.getElementById('feedback-list');
            if (!listEl) return;

            var Storage = global.App.Storage;
            var items = Storage.getFeedbacks();

            if (items.length === 0) {
                listEl.innerHTML = '<p class="section-subtitle-sm">目前尚無本機回饋紀錄。</p>';
                return;
            }

            listEl.innerHTML = items.map(function (item) {
                return (
                    '<div class="record-card">' +
                    '<div class="record-header">' +
                    '<h3 class="record-title">' + Storage.escapeHTML(item.type) + '</h3>' +
                    '<span class="record-meta">' + Storage.escapeHTML(item.nickname) + '・' + Storage.formatDate(item.createdAt) + '</span>' +
                    '</div>' +
                    '<p class="record-body">' + Storage.escapeHTML(item.content) + '</p>' +
                    '</div>'
                );
            }).join('');
        }
    };

    global.App = global.App || {};
    global.App.FeedbackModule = FeedbackModule;
})(window);


