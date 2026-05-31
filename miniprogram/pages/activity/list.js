var t = require("../../@babel/runtime/helpers/regeneratorRuntime"), e = require("../../@babel/runtime/helpers/asyncToGenerator"), a = require("../../utils/api");

require("../../utils/util");

Page({
    data: {
        activities: [],
        loading: !1,
        page: 1,
        hasMore: !0
    },
    onLoad: function() {
        this.loadActivities();
    },
    onPullDownRefresh: function() {
        this.setData({
            page: 1,
            hasMore: !0
        }), this.loadActivities().finally(function() {
            wx.stopPullDownRefresh();
        });
    },
    onReachBottom: function() {
        this.data.hasMore && !this.data.loading && this.loadActivities(!0);
    },
    loadActivities: function() {
        var i = arguments, r = this;
        return e(t().mark(function e() {
            var n, s, o, c, u, l, d, g;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if (n = i.length > 0 && void 0 !== i[0] && i[0], !r.data.loading) {
                        t.next = 3;
                        break;
                    }
                    return t.abrupt("return");

                  case 3:
                    return r.setData({
                        loading: !0
                    }), s = n ? r.data.page + 1 : 1, t.prev = 5, t.next = 8, a.activity.getList({
                        page: s,
                        size: 20,
                        status: "approved",
                        sort: "time"
                    });

                  case 8:
                    o = t.sent, c = o.list || [], c.forEach(function(t) {
                        t.assigned_count = (t.squad_assignments || []).length;
                    }), u = new Date().getTime(), l = c.filter(function(t) {
                        var e = new Date(t.start_time.replace(/-/g, "/")).getTime();
                        return e >= u || isNaN(e);
                    }), d = n ? r.data.activities.concat(l) : l, g = 20 === c.length, r.setData({
                        activities: d,
                        page: s,
                        hasMore: g,
                        loading: !1
                    }), t.next = 21;
                    break;

                  case 17:
                    t.prev = 17, t.t0 = t.catch(5), console.error("加载活动列表失败:", t.t0), r.setData({
                        loading: !1
                    });

                  case 21:
                  case "end":
                    return t.stop();
                }
            }, e, null, [ [ 5, 17 ] ]);
        }))();
    },
    onActivityTap: function(t) {
        var e = t.currentTarget.dataset.id;
        wx.navigateTo({
            url: "/pages/activity/detail?id=".concat(e)
        });
    }
});