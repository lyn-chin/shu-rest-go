/**
 * 本機資料儲存模組 (LocalStorage)
 * 將資料讀寫邏輯獨立封裝，方便未來替換為後端 API 或雲端資料庫。
 * 注意：目前僅保存在使用者目前瀏覽器，不會跨裝置同步。
 */
(function (global) {
    'use strict';

    var STORAGE_KEYS = {
        PREFERENCES: 'wtgbc_v1_preferences',
        COMMENTS: 'wtgbc_v1_comments',
        RECOMMENDATIONS: 'wtgbc_v1_recommendations',
        FEEDBACKS: 'wtgbc_v1_feedbacks'
    };

    function safeRead(key, fallback) {
        try {
            var raw = global.localStorage.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
        } catch (err) {
            return fallback;
        }
    }

    function safeWrite(key, value) {
        try {
            global.localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (err) {
            return false;
        }
    }

    function formatDate(isoString) {
        var date = isoString ? new Date(isoString) : new Date();
        var y = date.getFullYear();
        var m = String(date.getMonth() + 1).padStart(2, '0');
        var d = String(date.getDate()).padStart(2, '0');
        return y + '/' + m + '/' + d;
    }

    function escapeHTML(str) {
        if (typeof str !== 'string') return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function generateId(prefix) {
        return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    }

    var Storage = {
        escapeHTML: escapeHTML,
        formatDate: formatDate,

        getPreferences: function () {
            return safeRead(STORAGE_KEYS.PREFERENCES, {
                origin: 'management',
                timeRange: '31-60'
            });
        },

        savePreferences: function (prefs) {
            var current = this.getPreferences();
            var next = {
                origin: prefs.origin || current.origin,
                timeRange: prefs.timeRange || current.timeRange
            };
            safeWrite(STORAGE_KEYS.PREFERENCES, next);
            return next;
        },

        getCommentsByPlace: function (placeId) {
            var allComments = safeRead(STORAGE_KEYS.COMMENTS, {});
            return Array.isArray(allComments[placeId]) ? allComments[placeId] : [];
        },

        addComment: function (placeId, nickname, content) {
            var allComments = safeRead(STORAGE_KEYS.COMMENTS, {});
            var list = Array.isArray(allComments[placeId]) ? allComments[placeId] : [];
            var newComment = {
                id: generateId('cmt'),
                nickname: nickname.trim(),
                content: content.trim(),
                createdAt: new Date().toISOString(),
                reportedLocally: false
            };
            list.unshift(newComment);
            allComments[placeId] = list;
            safeWrite(STORAGE_KEYS.COMMENTS, allComments);
            return newComment;
        },

        reportCommentLocally: function (placeId, commentId) {
            var allComments = safeRead(STORAGE_KEYS.COMMENTS, {});
            var list = Array.isArray(allComments[placeId]) ? allComments[placeId] : [];
            var updated = list.map(function (item) {
                if (item.id === commentId) {
                    return Object.assign({}, item, { reportedLocally: true });
                }
                return item;
            });
            allComments[placeId] = updated;
            safeWrite(STORAGE_KEYS.COMMENTS, allComments);
            return updated;
        },

        getRecommendations: function () {
            var list = safeRead(STORAGE_KEYS.RECOMMENDATIONS, []);
            return Array.isArray(list) ? list : [];
        },

        addRecommendation: function (payload) {
            var list = this.getRecommendations();
            var item = {
                id: generateId('rec'),
                name: payload.name.trim(),
                location: payload.location.trim(),
                category: payload.category,
                reason: payload.reason.trim(),
                experience: payload.experience.trim(),
                nickname: payload.nickname.trim(),
                createdAt: new Date().toISOString()
            };
            list.unshift(item);
            safeWrite(STORAGE_KEYS.RECOMMENDATIONS, list);
            return item;
        },

        getFeedbacks: function () {
            var list = safeRead(STORAGE_KEYS.FEEDBACKS, []);
            return Array.isArray(list) ? list : [];
        },

        addFeedback: function (payload) {
            var list = this.getFeedbacks();
            var item = {
                id: generateId('fb'),
                type: payload.type,
                nickname: payload.nickname.trim(),
                content: payload.content.trim(),
                createdAt: new Date().toISOString()
            };
            list.unshift(item);
            safeWrite(STORAGE_KEYS.FEEDBACKS, list);
            return item;
        }
    };

    global.App = global.App || {};
    global.App.Storage = Storage;
})(window);

