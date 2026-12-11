/**
 * 搜尋、分類、標籤與空堂時間篩選邏輯模組
 */
(function (global) {
    'use strict';

    var Filter = {
        /**
         * 根據出發位置取得單程步行時間（管院與山洞口分開讀取）
         */
        getWalkingTime: function (place, origin) {
            if (!place) return 0;
            if (origin === 'cave') {
                return Number(place.caveEntranceWalkingTime) || 0;
            }
            return Number(place.managementBuildingWalkingTime) || 0;
        },

        /**
         * 計算預計所需總時間 = 去程 + 建議停留 + 回程 + 緩衝時間
         */
        calculateTimeBreakdown: function (place, origin) {
            var walkingTime = this.getWalkingTime(place, origin);
            var stayTime = Number(place.recommendedStayTime) || 0;
            var bufferTime = Number(place.bufferTime) || 0;
            var totalTime = (walkingTime * 2) + stayTime + bufferTime;

            return {
                walkingTime: walkingTime,
                roundTripWalkingTime: walkingTime * 2,
                stayTime: stayTime,
                bufferTime: bufferTime,
                totalTime: totalTime
            };
        },

        getMaxMinutesByRangeId: function (rangeId) {
            if (!rangeId || rangeId === 'all') return Infinity;
            var ranges = global.App.CONSTANTS.TIME_RANGES;
            for (var i = 0; i < ranges.length; i += 1) {
                if (ranges[i].id === rangeId) {
                    return ranges[i].maxMinutes;
                }
            }
            return Infinity;
        },

        /**
         * 依搜尋字詞、分類、標籤、出發位置及空堂時間篩選地點
         */
        filterPlaces: function (places, criteria) {
            var query = (criteria.query || '').trim().toLowerCase();
            var category = criteria.category || 'all';
            var selectedTags = Array.isArray(criteria.tags) ? criteria.tags : [];
            var origin = criteria.origin === 'cave' ? 'cave' : 'management';
            var maxMinutes = this.getMaxMinutesByRangeId(criteria.timeRange);
            var self = this;

            return places.filter(function (place) {
                // 1. 空堂時間篩選：總需求時間不得超過空堂時間上限
                var timing = self.calculateTimeBreakdown(place, origin);
                if (timing.totalTime > maxMinutes) {
                    return false;
                }

                // 2. 分類篩選
                if (category !== 'all' && place.category !== category) {
                    return false;
                }

                // 3. 標籤篩選（須同時符合所有已選標籤）
                if (selectedTags.length > 0) {
                    var placeTags = Array.isArray(place.tags) ? place.tags : [];
                    var hasAllTags = selectedTags.every(function (tag) {
                        return placeTags.indexOf(tag) !== -1;
                    });
                    if (!hasAllTags) {
                        return false;
                    }
                }

                // 4. 關鍵字即時搜尋
                if (query) {
                    var haystack = [
                        place.name,
                        place.category,
                        place.location,
                        place.address,
                        place.description,
                        (place.tags || []).join(' ')
                    ].join(' ').toLowerCase();

                    if (haystack.indexOf(query) === -1) {
                        return false;
                    }
                }

                return true;
            });
        }
    };

    global.App = global.App || {};
    global.App.Filter = Filter;
})(window);


