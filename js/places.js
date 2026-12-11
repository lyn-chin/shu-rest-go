/**
 * 地點卡片渲染、詳細頁面呈現與留言互動模組
 */
(function (global) {
    'use strict';

    var PlacesView = {
        createPlaceCardHTML: function (place, origin) {
            var Storage = global.App.Storage;
            var Filter = global.App.Filter;
            var timing = Filter.calculateTimeBreakdown(place, origin);
            var previewTags = (place.tags || []).slice(0, 3);
            var demoBadge = place.isDemo ? '<span class="badge badge-demo">示範資料</span>' : '';

            var tagsHTML = previewTags.map(function (tag) {
                return '<span class="tag-pill">' + Storage.escapeHTML(tag) + '</span>';
            }).join('');

            return (
                '<article class="place-card">' +
                '<div class="place-card-media">' +
                '<img src="' + Storage.escapeHTML(place.image) + '" alt="' + Storage.escapeHTML(place.name) + '" loading="lazy">' +
                '<div class="card-badges-top">' +
                '<span class="badge badge-category">' + Storage.escapeHTML(place.category) + '</span>' +
                demoBadge +
                '</div>' +
                '</div>' +
                '<div class="place-card-body">' +
                '<h3 class="place-card-title">' + Storage.escapeHTML(place.name) + '</h3>' +
                '<div class="place-time-row">' +
                '<span class="time-pill">單程步行 ' + timing.walkingTime + ' 分鐘</span>' +
                '<span class="time-pill time-pill-total">預計總需 ' + timing.totalTime + ' 分鐘</span>' +
                '</div>' +
                '<p class="place-card-desc">' + Storage.escapeHTML(place.description) + '</p>' +
                '<div class="place-card-tags">' + tagsHTML + '</div>' +
                '<div class="place-card-footer">' +
                '<button type="button" class="btn btn-secondary js-view-place" data-place-id="' + Storage.escapeHTML(place.id) + '">查看詳情</button>' +
                '</div>' +
                '</div>' +
                '</article>'
            );
        },

        renderHomeFeatured: function (origin) {
            var container = document.getElementById('home-featured-grid');
            var originLabelEl = document.getElementById('home-origin-label');
            if (!container) return;

            var originLabel = global.App.CONSTANTS.ORIGINS[origin].label;
            if (originLabelEl) {
                originLabelEl.textContent = originLabel;
            }

            var featuredPlaces = global.App.PLACES_DATA.filter(function (p) {
                return p.featured;
            }).slice(0, 3);

            var self = this;
            container.innerHTML = featuredPlaces.map(function (place) {
                return self.createPlaceCardHTML(place, origin);
            }).join('');
        },

        renderExploreResults: function (places, state) {
            var grid = document.getElementById('explore-grid');
            var empty = document.getElementById('explore-empty');
            var summary = document.getElementById('explore-result-summary');
            var originLabelEl = document.getElementById('explore-origin-label');
            if (!grid || !empty || !summary) return;

            var originLabel = global.App.CONSTANTS.ORIGINS[state.origin].label;
            if (originLabelEl) {
                originLabelEl.textContent = originLabel;
            }

            summary.textContent = '共找到 ' + places.length + ' 個符合條件的空間';

            if (places.length === 0) {
                grid.innerHTML = '';
                empty.hidden = false;
                return;
            }

            empty.hidden = true;
            var self = this;
            grid.innerHTML = places.map(function (place) {
                return self.createPlaceCardHTML(place, state.origin);
            }).join('');
        },

        renderPlaceDetail: function (placeId, currentOrigin) {
            var container = document.getElementById('place-detail-content');
            if (!container) return false;

            var place = null;
            var list = global.App.PLACES_DATA;
            for (var i = 0; i < list.length; i += 1) {
                if (list[i].id === placeId) {
                    place = list[i];
                    break;
                }
            }

            if (!place) {
                container.innerHTML =
                    '<div class="card detail-section">' +
                    '<h2>找不到該地點資料</h2>' +
                    '<p>此地點可能已被移除或連結無效，請返回地點探索頁面。</p>' +
                    '</div>';
                return false;
            }

            var Storage = global.App.Storage;
            var Filter = global.App.Filter;
            var mgmtTiming = Filter.calculateTimeBreakdown(place, 'management');
            var caveTiming = Filter.calculateTimeBreakdown(place, 'cave');
            var activeTiming = currentOrigin === 'cave' ? caveTiming : mgmtTiming;

            var fullTagsHTML = (place.tags || []).map(function (tag) {
                return '<span class="tag-pill">' + Storage.escapeHTML(tag) + '</span>';
            }).join('');

            var activitiesHTML = (place.activities || []).map(function (act) {
                return '<li>' + Storage.escapeHTML(act) + '</li>';
            }).join('');

            var demoNotice = place.isDemo
                ? '<div class="notice-banner" role="note"><strong>示範資料聲明：</strong>此地點為第一版示範資料，地址、消費與開放時間尚未經實地查證，僅供操作體驗。</div>'
                : '';

            container.innerHTML =
                demoNotice +
                '<div class="card detail-hero">' +
                '<div class="detail-image-wrap">' +
                '<img src="' + Storage.escapeHTML(place.image) + '" alt="' + Storage.escapeHTML(place.name) + '">' +
                '</div>' +
                '<div>' +
                '<div class="detail-badges">' +
                '<span class="badge badge-category">' + Storage.escapeHTML(place.category) + '</span>' +
                (place.isDemo ? '<span class="badge badge-demo">示範資料</span>' : '') +
                '</div>' +
                '<h1 id="detail-place-name" class="detail-title">' + Storage.escapeHTML(place.name) + '</h1>' +
                '<p class="detail-desc">' + Storage.escapeHTML(place.description) + '</p>' +
                '<div class="detail-actions">' +
                '<a href="' + Storage.escapeHTML(place.googleMapsUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary">' +
                '開啟 Google Maps 導航 ↗' +
                '</a>' +
                '</div>' +
                '</div>' +
                '</div>' +

                '<div class="detail-grid-two">' +
                '<section class="card detail-section" aria-labelledby="detail-time-heading">' +
                '<h2 id="detail-time-heading">步行與空堂時間估算</h2>' +
                '<div class="time-compare-grid">' +
                '<div class="time-box ' + (currentOrigin === 'management' ? 'is-selected' : '') + '">' +
                '<span class="time-box-label">從「管院」出發</span>' +
                '<span class="time-box-value">單程 ' + mgmtTiming.walkingTime + ' 分鐘</span>' +
                '<span class="time-box-sub">預計總需 ' + mgmtTiming.totalTime + ' 分鐘</span>' +
                '</div>' +
                '<div class="time-box ' + (currentOrigin === 'cave' ? 'is-selected' : '') + '">' +
                '<span class="time-box-label">從「山洞口」出發</span>' +
                '<span class="time-box-value">單程 ' + caveTiming.walkingTime + ' 分鐘</span>' +
                '<span class="time-box-sub">預計總需 ' + caveTiming.totalTime + ' 分鐘</span>' +
                '</div>' +
                '</div>' +
                '<dl class="info-list">' +
                '<div class="info-item"><dt>建議停留時間</dt><dd>' + place.recommendedStayTime + ' 分鐘</dd></div>' +
                '<div class="info-item"><dt>建議緩衝時間</dt><dd>' + place.bufferTime + ' 分鐘</dd></div>' +
                '<div class="info-item"><dt>時間算式參考</dt><dd>去程 ' + activeTiming.walkingTime + ' + 停留 ' + activeTiming.stayTime + ' + 回程 ' + activeTiming.walkingTime + ' + 緩衝 ' + activeTiming.bufferTime + ' = <strong>' + activeTiming.totalTime + ' 分鐘</strong></dd></div>' +
                '</dl>' +
                '</section>' +

                '<section class="card detail-section" aria-labelledby="detail-info-heading">' +
                '<h2 id="detail-info-heading">地點基本資訊</h2>' +
                '<dl class="info-list">' +
                '<div class="info-item"><dt>地點分類</dt><dd>' + Storage.escapeHTML(place.category) + '</dd></div>' +
                '<div class="info-item"><dt>校內外位置</dt><dd>' + Storage.escapeHTML(place.location) + '</dd></div>' +
                '<div class="info-item"><dt>詳細地址</dt><dd>' + Storage.escapeHTML(place.address) + '</dd></div>' +
                '<div class="info-item"><dt>消費資訊</dt><dd>' + Storage.escapeHTML(place.price) + '</dd></div>' +
                '<div class="info-item"><dt>開放／營業時間</dt><dd>' + Storage.escapeHTML(place.openingHours) + '</dd></div>' +
                '</dl>' +
                '</section>' +
                '</div>' +

                '<section class="card detail-section" aria-labelledby="detail-feature-heading">' +
                '<h2 id="detail-feature-heading">特色標籤與適合活動</h2>' +
                '<div class="detail-tags-wrap">' + fullTagsHTML + '</div>' +
                '<h3 class="field-label">適合在這裡進行的活動</h3>' +
                '<ul class="activity-list">' + activitiesHTML + '</ul>' +
                '</section>' +

                '<section class="card detail-section" aria-labelledby="detail-comments-heading">' +
                '<h2 id="detail-comments-heading">同學心得與即時留言</h2>' +
                '<p class="local-storage-caption">不需註冊帳號即可留言。留言及檢舉標記僅保存於目前瀏覽器（LocalStorage），不會跨裝置同步。</p>' +
                '<form id="place-comment-form" class="comment-form" data-place-id="' + Storage.escapeHTML(place.id) + '" novalidate>' +
                '<div>' +
                '<label for="comment-nickname" class="field-label">暱稱 <span class="required">*</span></label>' +
                '<input type="text" id="comment-nickname" class="text-input" placeholder="例如：廣電系同學" required maxlength="30">' +
                '</div>' +
                '<div>' +
                '<label for="comment-content" class="field-label">留言內容 <span class="required">*</span></label>' +
                '<textarea id="comment-content" class="textarea-input" rows="3" placeholder="分享這裡目前的使用感受、插座位置或注意事項..." required maxlength="300"></textarea>' +
                '</div>' +
                '<div id="comment-form-alert" class="form-alert" role="status" aria-live="polite" hidden></div>' +
                '<div>' +
                '<button type="submit" class="btn btn-primary">發布留言</button>' +
                '</div>' +
                '</form>' +
                '<div id="place-comment-list" class="comment-list"></div>' +
                '</section>';

            this.renderComments(place.id);
            this.bindCommentForm(place.id);
            return true;
        },

        renderComments: function (placeId) {
            var listEl = document.getElementById('place-comment-list');
            if (!listEl) return;

            var Storage = global.App.Storage;
            var comments = Storage.getCommentsByPlace(placeId);

            if (comments.length === 0) {
                listEl.innerHTML = '<p class="section-subtitle-sm">目前還沒有同學留言，歡迎留下第一則真實心得。</p>';
                return;
            }

            listEl.innerHTML = comments.map(function (cmt) {
                var reportLabel = cmt.reportedLocally ? '已於本機標記檢舉' : '檢舉';
                var disabledAttr = cmt.reportedLocally ? 'disabled' : '';
                return (
                    '<div class="comment-item">' +
                    '<div class="comment-meta">' +
                    '<span class="comment-author">' + Storage.escapeHTML(cmt.nickname) + '</span>' +
                    '<span class="comment-date">' + Storage.formatDate(cmt.createdAt) + '</span>' +
                    '</div>' +
                    '<p class="comment-body">' + Storage.escapeHTML(cmt.content) + '</p>' +
                    '<div class="comment-actions">' +
                    '<button type="button" class="report-btn js-report-comment" data-place-id="' + Storage.escapeHTML(placeId) + '" data-comment-id="' + Storage.escapeHTML(cmt.id) + '" ' + disabledAttr + '>' +
                    reportLabel +
                    '</button>' +
                    '</div>' +
                    '</div>'
                );
            }).join('');
        },

        bindCommentForm: function (placeId) {
            var form = document.getElementById('place-comment-form');
            var listEl = document.getElementById('place-comment-list');
            var self = this;
            if (!form) return;

            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var nicknameInput = document.getElementById('comment-nickname');
                var contentInput = document.getElementById('comment-content');
                var alertEl = document.getElementById('comment-form-alert');

                var nickname = nicknameInput.value.trim();
                var content = contentInput.value.trim();

                if (!nickname || !content) {
                    alertEl.textContent = '請填寫暱稱與留言內容後再發布。';
                    alertEl.className = 'form-alert is-error';
                    alertEl.hidden = false;
                    return;
                }

                global.App.Storage.addComment(placeId, nickname, content);
                form.reset();
                alertEl.textContent = '留言已發布並儲存於本機瀏覽器。';
                alertEl.className = 'form-alert is-success';
                alertEl.hidden = false;
                self.renderComments(placeId);
            });

            if (listEl) {
                listEl.addEventListener('click', function (event) {
                    var btn = event.target.closest('.js-report-comment');
                    if (!btn || btn.disabled) return;
                    var commentId = btn.getÍAttribute('data-comment-id');
                    global.App.Storage.reportCommentLocally(placeId, commentId);
                    self.renderComments(placeId);
                });
            }
        }
    };

    global.App = global.App || {};
    global.App.PlacesView = PlacesView;
})(window);


