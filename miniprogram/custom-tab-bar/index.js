Component({
    data: {
        selected: 0,
        list: [
            { pagePath: "/pages/index/index", text: "首页" },
            { pagePath: "/pages/calendar/calendar", text: "日历" },
            { pagePath: "/pages/profile/messages", text: "消息" },
            { pagePath: "/pages/profile/index", text: "我的" }
        ],
        unreadCount: 0
    },
    lifetimes: {
        attached: function () {
            this.setData({ unreadCount: getApp().globalData.unreadCount || 0 });
        }
    },
    methods: {
        switchTab: function (e) {
            var index = e.currentTarget.dataset.index;
            var url = this.data.list[index].pagePath;
            wx.switchTab({ url: url });
        }
    },
    pageLifetimes: {
        show: function () {
            var pages = getCurrentPages();
            if (pages.length > 0) {
                var route = '/' + pages[pages.length - 1].route;
                var list = this.data.list;
                var selected = 0;
                for (var i = 0; i < list.length; i++) {
                    if (list[i].pagePath === route) { selected = i; break; }
                }
                this.setData({ selected: selected, unreadCount: getApp().globalData.unreadCount || 0 });
            }
        }
    }
});
