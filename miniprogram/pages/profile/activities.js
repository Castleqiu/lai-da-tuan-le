var t = require("../../@babel/runtime/helpers/regeneratorRuntime"), a = require("../../@babel/runtime/helpers/toConsumableArray"), e = require("../../@babel/runtime/helpers/asyncToGenerator"), i = require("../../utils/api");

Page({
    data: {
        activeTab: "joined",
        activityList: [],
        loading: !1,
        hasMore: !0,
        page: 1,
        statusText: {
            pending: "待审核",
            approved: "进行中",
            completed: "已完成",
            cancelled: "已取消"
        }
    },
    onLoad: function(t) {
        "1" === t.tab && this.setData({
            activeTab: "created"
        }), this.loadData();
    },
    onShow: function() {
        this.setData({
            activityList: [],
            page: 1,
            hasMore: !0
        }), this.loadData();
    },
    switchTab: function(t) {
        var a = t.currentTarget.dataset.tab;
        this.setData({
            activeTab: a,
            activityList: [],
            page: 1,
            hasMore: !0
        }), this.loadData();
    },
    loadData: function() {
        var n = this;
        return e(t().mark(function e() {
            var r, s, o;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if (!n.data.loading && n.data.hasMore) {
                        t.next = 2;
                        break;
                    }
                    return t.abrupt("return");

                  case 2:
                    if (n.setData({
                        loading: !0
                    }), t.prev = 3, "joined" !== n.data.activeTab) {
                        t.next = 10;
                        break;
                    }
                    return t.next = 7, i.my.getJoinedActivities({
                        page: n.data.page,
                        limit: 10
                    });

                  case 7:
                    r = t.sent, t.next = 13;
                    break;

                  case 10:
                    return t.next = 12, i.my.getCreatedActivities({
                        page: n.data.page,
                        limit: 10
                    });

                  case 12:
                    r = t.sent;

                  case 13:
                    s = r.list || [], o = s.map(function(t) {
                        var a = t.activity || t;
                        return {
                            id: a.id || a._id,
                            title: a.title || a.name || "",
                            name: a.name || a.title || "",
                            dungeon: a.dungeon || a.raid_name || "",
                            difficulty: a.difficulty || "",
                            start_time: a.start_time,
                            max_members: a.max_members || 40,
                            joined_count: a.joined_count || 0,
                            assigned_count: (a.squad_assignments || []).length,
                            loot_type: a.loot_type,
                            status: a.status,
                            my_status: t.status || a.my_status,
                            is_leader: a.isLeader || a.creator_id === t.user_id,
                            description: a.description || ""
                        };
                    }), n.setData({
                        activityList: [].concat(a(n.data.activityList), a(o)),
                        hasMore: 10 === s.length,
                        page: n.data.page + 1,
                        loading: !1
                    }), t.next = 23;
                    break;

                  case 18:
                    t.prev = 18, t.t0 = t.catch(3), console.error("加载失败:", t.t0), n.setData({
                        loading: !1
                    }), wx.showToast({
                        title: "加载失败",
                        icon: "none"
                    });

                  case 23:
                  case "end":
                    return t.stop();
                }
            }, e, null, [ [ 3, 18 ] ]);
        }))();
    },
    goToDetail: function(t) {
        var a = t.currentTarget.dataset.id;
        wx.navigateTo({
            url: "/pages/activity/detail?id=".concat(a)
        });
    },
    onPullDownRefresh: function() {
        this.setData({
            activityList: [],
            page: 1,
            hasMore: !0
        }), this.loadData().then(function() {
            wx.stopPullDownRefresh();
        });
    },
    onReachBottom: function() {
        this.loadData();
    },
    goToHome: function() {
        wx.switchTab({
            url: "/pages/index/index"
        });
    },
    goToCreate: function() {
        wx.navigateTo({
            url: "/pages/activity/create"
        });
    }
});