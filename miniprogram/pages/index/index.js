var t = require("../../@babel/runtime/helpers/regeneratorRuntime"), e = require("../../@babel/runtime/helpers/toConsumableArray"), a = require("../../@babel/runtime/helpers/asyncToGenerator"), n = require("../../utils/api"), r = require("../../utils/util");

Page({
    data: {
        notice: "",
        ongoingActivities: [],
        loading: !1,
        isLogin: !1,
        hasCharacter: !1
    },
    onLoad: function() {
        this.checkLoginStatus();
    },
    onShow: function() {
        this.checkLoginStatus();
        this.loadData();
        this.data.isLogin && this.loadUnreadCount();
    },
    onPullDownRefresh: function() {
        this.loadData().finally(function() {
            wx.stopPullDownRefresh();
        });
    },
    checkLoginStatus: function() {
        var t = wx.getStorageSync("token");
        this.setData({
            isLogin: !!t
        });
    },
    loadUnreadCount: function() {
        var count = getApp().globalData.unreadCount || 0;
        var tabBar = this.getTabBar();
        tabBar && tabBar.setData({ unreadCount: count });
    },
    loadData: function() {
        var r = this;
        return a(t().mark(function a() {
            var i, o, c, u, l, d;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return r.setData({
                        loading: !0
                    }), t.prev = 1, t.next = 4, r.loadNotice();

                  case 4:
                    return t.next = 6, n.activity.getList({
                        page: 1,
                        size: 200,
                        status: "approved"
                    });

                  case 6:
                    i = t.sent, o = i.list || [], c = new Date().getTime(), o.forEach(function(t) {
                        t.assigned_count = (t.squad_assignments || []).length;
                    });
                    var parseTime = function(s) {
                        var dt = new Date(s.replace(/-/g, "/").replace("T", " "));
                        return isNaN(dt.getTime()) ? 0 : dt.getTime();
                    };
                    u = o.filter(function(t) {
                        return parseTime(t.start_time) >= c;
                    }), l = e(u).sort(function(t, e) {
                        return parseTime(t.start_time) - parseTime(e.start_time);
                    }), r.setData({
                        ongoingActivities: l
                    }), t.next = 15;
                    break;

                  case 12:
                    t.prev = 12, t.t0 = t.catch(1), console.error("加载首页数据失败:", t.t0);

                  case 15:
                    return t.prev = 15, r.setData({
                        loading: !1
                    }), t.finish(15);

                  case 18:
                  case "end":
                    return t.stop();
                }
            }, a, null, [ [ 1, 12, 15, 18 ] ]);
        }))();
    },
    loadNotice: function() {
        var e = this;
        return a(t().mark(function a() {
            var n;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    try {
                        n = r.storage.get("system_notice", "欢迎使用Identity水友团！"), e.setData({
                            notice: n
                        });
                    } catch (t) {
                        console.error("加载公告失败:", t);
                    }

                  case 1:
                  case "end":
                    return t.stop();
                }
            }, a);
        }))();
    },
    onQuickJoin: function() {
        wx.navigateTo({
            url: "/pages/activity/list"
        });
    },
    onLeaderClick: function() {
        this.checkLogin() && this.checkHasCharacter().then(function(t) {
            t ? wx.navigateTo({
                url: "/pages/activity/create"
            }) : r.showConfirm("提示", "您还没有绑定游戏角色，是否立即绑定？").then(function(t) {
                t && wx.navigateTo({
                    url: "/pages/character/add"
                });
            });
        });
    },
    checkLogin: function() {
        return !!this.data.isLogin || (wx.navigateTo({
            url: "/pages/auth/login"
        }), !1);
    },
    checkHasCharacter: function() {
        var e = this;
        return a(t().mark(function a() {
            var r, i;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return t.prev = 0, t.next = 3, n.character.getList();

                  case 3:
                    return r = t.sent, i = r && r.length > 0, e.setData({
                        hasCharacter: i
                    }), t.abrupt("return", i);

                  case 9:
                    return t.prev = 9, t.t0 = t.catch(0), t.abrupt("return", !1);

                  case 12:
                  case "end":
                    return t.stop();
                }
            }, a, null, [ [ 0, 9 ] ]);
        }))();
    },
    onActivityTap: function(t) {
        var e = t.currentTarget.dataset.id;
        wx.navigateTo({
            url: "/pages/activity/detail?id=".concat(e)
        });
    },
    goToCalendar: function() {
        wx.switchTab({
            url: "/pages/calendar/calendar"
        });
    },
    goToCharacters: function() {
        wx.navigateTo({
            url: "/pages/character/list"
        });
    },
    goToActivities: function() {
        wx.navigateTo({
            url: "/pages/profile/activities"
        });
    },
    goToMessages: function() {
        wx.switchTab({
            url: "/pages/profile/messages"
        });
    },
    onShareAppMessage: function() {
        return {
            title: "Identity水友（社区）团 - 来打团了",
            path: "/pages/index/index",
            imageUrl: "/images/share.png"
        };
    }
});