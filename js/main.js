/**
 * 應用程式主控模組：狀態同步、頁面路由與全域事件綁定
 */
(function (global) {
    'use strict';

    var AppState = {
        origin: 'management',
        timeRange: '31-60',
        query: '',
        category: 'all',
        tags: [],
        currentRoute: 'home',
        currentPlaceId: null
    };

    function syncOriginControls() {
        var homeRadios = document.querySelectorAll('input[name="home-origin"]');
        var exploreRadios = document.querySelectorAll('input[name="explore-origin"]');

        homeRadios.forEach(function (radio) {
            radio.checked = radio.value === AppState.origin;
        });

        exploreRadios.forEach(function (radio) {
            radio.checked = radio.value === AppState.origin;
        });

        var homeTimeSelect = document.getElementById('home-time-range');
        if (homeTimeSelect && AppState.timeRange !== 'all') {
            homeTimeSelect.value = AppState.timeRange;
        }

        var exploreTimeSelect = document.getElementById('explore-time-range');
        if (exploreTimeSelect) {
            exploreTimeSelect.value = AppState.timeRange;
        }
    }

    function buildFilterChips() {
        var categoryContainer = document.getElementById('category-filters');
        var tagContainer = document.getElementById('tag-filters');
        var CONSTANTS = global.App.CONSTANTS;

        if (categoryContainer) {
            var catButtons = ['<button type="button" class="filter-chip is-active" data-category="all">全部分類</button>'];
            CONSTANTS.CATEGORIES.forEach(function (cat) {
                catButtons.push('<button type="button" class="filter-chip" data-category="' + cat + '">' + cat + '</button>');
            });
            categoryContainer.innerHTML = catButtons.join('');
        }

        if (tagContainer) {
            tagContainer.innerHTML = CONSTANTS.TAGS.map(function (tag) {
                return '<button type="button" class="filter-chip" data-tag="' + tag + '">' + tag + '</button>';
            }).join('');
        }
    }

    function updateChipStates() {
        document.querySelectorAll('#category-filters .filter-chip').forEach(function (btn) {
            btn.classList.toggle('is-active', btn.getAttribute('data-category') === AppState.category);
        });

        document.querySelectorAll('#tag-filters .filter-chip').forEach(function (btn) {
            var tag = btn.getAttribute('data-tag');
            btn.classList.toggle('is-active', AppState.tags.indexOf(tag) !== -1);
        });
    }

    function refreshViews() {
        global.App.PlacesView.renderHomeFeatured(AppState.origin);
        var filtered = global.App.Filter.filterPlaces(global.App.PLACES_DATA, AppState);
        global.App.PlacesView.renderExploreResults(filtered, AppState);

        if (AppState.currentRoute === 'place' && AppState.currentPlaceId) {
            global.App.PlacesView.renderPlaceDetail(AppState.currentPlaceId, AppState.origin);
        }
    }

    function showView(routeName, placeId) {
        var views = {
            home: document.getElementById('view-home'),
            explore: document.getElementById('view-explore'),
            place: document.getElementById('view-place-detail'),
            recommend: document.getElementById('view-recommend'),
            feedback: document.getElementById('view-feedback')
        };

        Object.keys(views).forEach(function (key) {
            if (!views[key]) return;
            var isTarget = key === routeName;
            views[key].hidden = !isTarget;
            views[key].classList.toggle('is-active', isTarget);
        });

        document.querySelectorAll('.site-nav .nav-link').forEach(function (link) {
            var linkRoute = link.getAttribute('data-route');
            var active = linkRoute === routeName || (routeName === 'place' && linkRoute === 'explore');
            link.classList.toggle('is-active', active);
        });

        AppState.currentRoute = routeName;
        AppState.currentPlaceId = placeId || null;

        if (routeName === 'place' && placeId) {
            global.App.PlacesView.renderPlaceDetail(placeId, AppState.origin);
        }

        // 關閉手機版漢堡選單
        var nav = document.getElementById('site-nav');
        var navToggle = document.getElementById('nav-toggle');
        if (nav && navToggle) {
            nav.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function handleHashChange() {
        var hash = window.location.hash.replace(/^#/, '');
        if (!hash || hash === 'home') {
            showView('home');
        } else if (hash === 'explore') {
            showView('explore');
        } else if (hash.indexOf('place/') === 0) {
            var id = decodeURIComponent(hash.slice(6));
            showView('place', id);
        } else if (hash === 'recommend') {
            showView('recommend');
        } else if (hash === 'feedback') {
            showView('feedback');
        } else {
            showView('home');
        }
    }

    function resetExploreFilters() {
        AppState.query = '';
        AppState.category = 'all';
        AppState.tags = [];
        AppState.timeRange = 'all';

        var searchInput = document.getElementById('explore-search');
        if (searchInput) searchInput.value = '';
        syncOriginControls();
        updateChipStates();
        refreshViews();
    }

    function bindGlobalEvents() {
        // 行動裝置選單切換
        var navToggle = document.getElementById('nav-toggle');
        var siteNav = document.getElementById('site-nav');
        if (navToggle && siteNav) {
            navToggle.addEventListener('click', function () {
                var willOpen = !siteNav.classList.contains('is-open');
                siteNav.classList.toggle('is-open', willOpen);
                navToggle.setAttribute('aria-expanded', String(willOpen));
            });
        }

        // 首頁即時切換出發位置
        document.querySelectorAll('input[name="home-origin"]').forEach(function (radio) {
            radio.addEventListener('change', function (e) {
                AppState.origin = e.target.value;
                global.App.Storage.savePreferences({ origin: AppState.origin });
                syncOriginControls();
                refreshViews();
            });
        });

        // 探索頁即時切換出發位置
        document.querySelectorAll('input[name="explore-origin"]').forEach(function (radio) {
            radio.addEventListener('change', function (e) {
                AppState.origin = e.target.value;
                global.App.Storage.savePreferences({ origin: AppState.origin });
                syncOriginControls();
                refreshViews();
            });
        });

        // 首頁「開始尋找」表單
        var homeForm = document.getElementById('home-search-form');
        if (homeForm) {
            homeForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var selectedOrigin = document.querySelector('input[name="home-origin"]:checked');
                var timeSelect = document.getElementById('home-time-range');
                AppState.origin = selectedOrigin ? selectedOrigin.value : 'management';
                AppState.timeRange = timeSelect ? timeSelect.value : '31-60';
                global.App.Storage.savePreferences({ origin: AppState.origin, timeRange: AppState.timeRange });

                syncOriginControls();
                refreshViews();
                window.location.hash = '#explore';
            });
        }

        // 探索頁搜尋框即時更新
        var searchInput = document.getElementById('explore-search');
        if (searchInput) {
            searchInput.addEventListener('input', function (e) {
                AppState.query = e.target.value;
                refreshViews();
            });
        }

        // 探索頁空堂時間選擇
        var exploreTimeSelect = document.getElementById('explore-time-range');
        if (exploreTimeSelect) {
            exploreTimeSelect.addEventListener('change', function (e) {
                AppState.timeRange = e.target.value;
                if (AppState.timeRange !== 'all') {
                    global.App.Storage.savePreferences({ timeRange: AppState.timeRange });
                }
                refreshViews();
            });
        }

        // 分類篩選點擊
        var categoryContainer = document.getElementById('category-filters');
        if (categoryContainer) {
            categoryContainer.addEventListener('click', function (e) {
                var btn = e.target.closest('.filter-chip');
                if (!btn) return;
                AppState.category = btn.getAttribute('data-category');
                updateChipStates();
                refreshViews();
            });
        }

        // 標籤複選點擊
        var tagContainer = document.getElementById('tag-filters');
        if (tagContainer) {
            tagContainer.addEventListener('click', function (e) {
                var btn = e.target.closest('.filter-chip');
                if (!btn) return;
                var tag = btn.getAttribute('data-tag');
                var idx = AppState.tags.indexOf(tag);
                if (idx === -1) {
                    AppState.tags.push(tag);
                } else {
                    AppState.tags.splice(idx, 1);
                }
                updateChipStates();
                refreshViews();
            });
        }

        // 重設篩選按鈕
        var resetBtn = document.getElementById('reset-filters-btn');
        var emptyResetBtn = document.getElementById('empty-reset-btn');
        if (resetBtn) resetBtn.addEventListener('click', resetExploreFilters);
        if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetExploreFilters);

        // 卡片「查看詳情」點擊委派
        document.getElementById('app-main').addEventListener('click', function (e) {
            var detailBtn = e.target.closest('.js-view-place');
            if (!detailBtn) return;
            var placeId = detailBtn.getAttribute('data-place-id');
            if (placeId) {
                window.location.hash = '#place/' + encodeURIComponent(placeId);
            }
        });

        // 詳細頁返回探索按鈕
        var detailBackBtn = document.getElementById('detail-back-btn');
        if (detailBackBtn) {
            detailBackBtn.addEventListener('click', function () {
                window.location.hash = '#explore';
            });
        }

        window.addEventListener('hashchange', handleHashChange);
    }

    function init() {
        var savedPrefs = global.App.Storage.getPreferences();
        AppState.origin = savedPrefs.origin || 'management';
        AppState.timeRange = savedPrefs.timeRange || '31-60';

        buildFilterChips();
        syncOriginControls();
        updateChipStates();
        bindGlobalEvents();
        global.App.FeedbackModule.init();
        refreshViews();
        handleHashChange();
    }

    document.addEventListener('DOMContentLoaded', init);
})(window);


