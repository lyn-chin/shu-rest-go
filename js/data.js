/**
 * 地點資料管理模組
 * 重要聲明：
 * 目前收錄內容皆為「示範資料」（isDemo: true），僅用於展示空堂時間篩選與系統架構。
 * 未經實地查證前，不代表真實店家或空間之地址、價格與營業時間。
 * 日後新增、修改或刪除地點時，請直接維護 PLACES_DATA 陣列。
 */
(function (global) {
    'use strict';

    var APP_CONSTANTS = {
        ORIGINS: {
            management: { id: 'management', label: '管院' },
            cave: { id: 'cave', label: '山洞口' }
        },
        TIME_RANGES: [
            { id: 'under-30', label: '30 分鐘以下', maxMinutes: 30 },
            { id: '31-60', label: '31–60 分鐘', maxMinutes: 60 },
            { id: '61-120', label: '61–120 分鐘', maxMinutes: 120 },
            { id: 'over-121', label: '121 分鐘以上', maxMinutes: Infinity }
        ],
        CATEGORIES: [
            '讀書／自習',
            '飲食／用餐',
            '休息／放鬆',
            '娛樂／活動',
            '校園公共空間'
        ],
        TAGS: [
            '免費',
            '需要消費',
            '有插座',
            '有冷氣',
            '有座位',
            '安靜',
            '熱鬧',
            '舒適',
            '適合讀書',
            '適合聊天',
            '適合休息'
        ],
        FEEDBACK_TYPES: [
            '推薦新地點',
            '補充地點資訊',
            '回報錯誤資訊',
            '網站改善建議',
            '其他意見'
        ]
    };

    /**
     * 每個地點必須具備以下欄位：
     * id, name, category, address, location, description, image,
     * managementBuildingWalkingTime, caveEntranceWalkingTime,
     * recommendedStayTime, bufferTime, price, openingHours,
     * tags, activities, googleMapsUrl
     */
    var PLACES_DATA = [
        {
            id: 'demo-study-corner',
            name: '【示範】校園閱覽靜音角落',
            category: '讀書／自習',
            address: '示範校內地址（尚未綁定實際大樓門牌）',
            location: '示範校內位置：靠近管理學院二樓走廊側邊空間',
            description: '提供安靜閱讀與短暫整理筆記的替代空間，適合只有半小時左右空堂、需要專心預習的同學。',
            image: 'images/place-study.svg',
            managementBuildingWalkingTime: 2,
            caveEntranceWalkingTime: 6,
            recommendedStayTime: 20,
            bufferTime: 5,
            price: '免費（校內公共學習區域示範）',
            openingHours: '示範時間：週一至週五 08:00–21:00（請依實際校內開放公告為準）',
            tags: ['免費', '有座位', '有冷氣', '有插座', '安靜', '適合讀書'],
            activities: ['閱讀課程講義', '使用筆電整理報告', '安靜自習'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=世新大學管理學院',
            featured: true,
            isDemo: true
        },
        {
            id: 'demo-cave-bench',
            name: '【示範】山洞口旁樹蔭休憩區',
            category: '校園公共空間',
            address: '示範校內地址（尚未綁定實際校門位置）',
            location: '示範校內位置：山洞口出入口鄰近遮蔭座位區',
            description: '距離山洞口極近的開放式休息空間，若只有 20 多分鐘空堂，不用走遠就能坐著透氣。',
            image: 'images/place-campus.svg',
            managementBuildingWalkingTime: 6,
            caveEntranceWalkingTime: 1,
            recommendedStayTime: 15,
            bufferTime: 5,
            price: '免費',
            openingHours: '示範時間：全天開放（戶外半開放空間）',
            tags: ['免費', '有座位', '適合聊天', '適合休息'],
            activities: ['短暫休息放空', '與同學討論分組進度', '等待下一堂課'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=世新大學山洞口',
            featured: true,
            isDemo: true
        },
        {
            id: 'demo-atrium-lounge',
            name: '【示範】中庭開放式交流座位',
            category: '校園公共空間',
            address: '示範校內地址（僅供功能示範）',
            location: '示範校內位置：校區中段公共交誼平台',
            description: '位於管院與山洞口動線之間，方便不同學院同學相約短聚或臨時討論報告。',
            image: 'images/place-campus.svg',
            managementBuildingWalkingTime: 3,
            caveEntranceWalkingTime: 4,
            recommendedStayTime: 15,
            bufferTime: 5,
            price: '免費',
            openingHours: '示範時間：週一至週六 07:30–22:00',
            tags: ['免費', '有座位', '熱鬧', '適合聊天', '適合休息'],
            activities: ['小組快速對焦', '課間休息聊天', '整理隨身物品'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=世新大學',
            featured: false,
            isDemo: true
        },
        {
            id: 'demo-quiet-cafe',
            name: '【示範】巷弄極簡閱讀咖啡館',
            category: '讀書／自習',
            address: '示範校外地址：木柵周邊靜巷（非真實店家地址）',
            location: '示範校外位置：由校區步行約 8–11 分鐘靜巷區',
            description: '環境安靜且座位寬敞的閱讀空間，適合有一小時以上空堂時離開校園換個環境讀書。',
            image: 'images/place-cafe.svg',
            managementBuildingWalkingTime: 8,
            caveEntranceWalkingTime: 11,
            recommendedStayTime: 60,
            bufferTime: 10,
            price: '示範價格：需消費飲品一杯（依實際店家菜單為準）',
            openingHours: '示範時間：每日 10:00–19:00（尚未經實地查證）',
            tags: ['需要消費', '有插座', '有冷氣', '有座位', '安靜', '舒適', '適合讀書'],
            activities: ['長時間使用筆電', '準備期中期末考', '閱讀書籍'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=世新大學周邊',
            featured: true,
            isDemo: true
        },
        {
            id: 'demo-rice-bistro',
            name: '【示範】路口平價家常餐館',
            category: '飲食／用餐',
            address: '示範校外地址：木柵路一段周邊（非真實店家地址）',
            location: '示範校外位置：靠近山洞口外圍餐飲街區',
            description: '出餐速度較快的簡餐空間示範，適合一節課空堂時快速解決午餐，再從容走回教室。',
            image: 'images/place-food.svg',
            managementBuildingWalkingTime: 7,
            caveEntranceWalkingTime: 4,
            recommendedStayTime: 30,
            bufferTime: 8,
            price: '示範價格：約 100–160 元（僅為示範區間）',
            openingHours: '示範時間：11:00–14:30、17:00–20:30（尚未查證）',
            tags: ['需要消費', '有冷氣', '有座位', '熱鬧', '適合聊天'],
            activities: ['快速用午晚餐', '與朋友一起吃飯'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=木柵路一段',
            featured: true,
            isDemo: true
        },
        {
            id: 'demo-light-drink-bar',
            name: '【示範】校園周邊輕食飲料吧',
            category: '飲食／用餐',
            address: '示範校外地址：試院路周邊巷口（非真實店家地址）',
            location: '示範校外位置：距離管院較近之輕食小店示範',
            description: '提供三明治與飲品的輕食座位區，適合沒時間吃大餐、只想吃點東西補充體力的空堂時段。',
            image: 'images/place-food.svg',
            managementBuildingWalkingTime: 4,
            caveEntranceWalkingTime: 6,
            recommendedStayTime: 25,
            bufferTime: 5,
            price: '示範價格：約 60–120 元（僅為示範區間）',
            openingHours: '示範時間：08:00–18:00（尚未查證）',
            tags: ['需要消費', '有冷氣', '有座位', '舒適', '適合聊天'],
            activities: ['補充輕食與飲料', '課間短暫休息'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=試院路',
            featured: false,
            isDemo: true
        },
        {
            id: 'demo-riverside-walk',
            name: '【示範】溪畔微風休息長廊',
            category: '休息／放鬆',
            address: '示範校外地址：景美溪畔步道示範段',
            location: '示範校外位置：沿山洞口方向步行前往溪畔空間',
            description: '遠離教室人潮的戶外放鬆空間，適合聽音樂、看風景或讓眼睛暫時離開電腦螢幕。',
            image: 'images/place-rest.svg',
            managementBuildingWalkingTime: 10,
            caveEntranceWalkingTime: 7,
            recommendedStayTime: 35,
            bufferTime: 8,
            price: '免費',
            openingHours: '示範時間：24 小時開放（建議白天或傍晚前往）',
            tags: ['免費', '有座位', '安靜', '舒適', '適合休息'],
            activities: ['散步舒緩壓力', '戴耳機聽音樂休息', '放空沉澱'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=景美溪步道',
            featured: true,
            isDemo: true
        },
        {
            id: 'demo-boardgame-hub',
            name: '【示範】社團桌遊與交流空間',
            category: '娛樂／活動',
            address: '示範校外地址：木柵周邊生活圈（非真實店家地址）',
            location: '示範校外位置：步行約 10–13 分鐘社區型活動室',
            description: '適合連續兩節以上長空堂時，揪三五好友一起放鬆、玩輕鬆桌遊或聚會聊天的室內場地。',
            image: 'images/place-activity.svg',
            managementBuildingWalkingTime: 13,
            caveEntranceWalkingTime: 10,
            recommendedStayTime: 90,
            bufferTime: 10,
            price: '示範價格：依時段計費或低消飲料（尚未查證）',
            openingHours: '示範時間：12:00–22:00（尚未查證）',
            tags: ['需要消費', '有冷氣', '有座位', '熱鬧', '舒適', '適合聊天'],
            activities: ['揪團玩桌遊', '長空堂團體交流', '慶生或社團小聚'],
            googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=木柵捷運站周邊',
            featured: false,
            isDemo: true
        }
    ];

    global.App = global.App || {};
    global.App.CONSTANTS = APP_CONSTANTS;
    global.App.PLACES_DATA = PLACES_DATA;
})(window);

