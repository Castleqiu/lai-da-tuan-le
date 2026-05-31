var e = require("../../@babel/runtime/helpers/regeneratorRuntime"), t = require("../../@babel/runtime/helpers/toConsumableArray"), a = require("../../@babel/runtime/helpers/objectSpread2"), r = require("../../@babel/runtime/helpers/asyncToGenerator"), n = require("../../utils/api"), s = require("../../utils/util");

Page({
    data: {
        messageList: [],
        loading: !1,
        hasMore: !0,
        page: 1,
        unreadCount: 0,
        processingId: ""
    },
    onLoad: function() {
        this.loadMessages();
    },
    onShow: function() {
        this.setData({ messageList: [], page: 1, hasMore: !0 });
        this.loadMessages(!0);
    },
    loadMessages: function() {
        var i = arguments, o = this;
        return r(e().mark(function r() {
            var c, u, d, p, l, g;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if (c = i.length > 0 && void 0 !== i[0] && i[0], !o.data.loading) {
                        e.next = 3;
                        break;
                    }
                    return e.abrupt("return");

                  case 3:
                    if (c || o.data.hasMore) {
                        e.next = 5;
                        break;
                    }
                    return e.abrupt("return");

                  case 5:
                    return o.setData({
                        loading: !0
                    }), u = c ? 1 : o.data.page, e.prev = 7, e.next = 10, n.notification.getList({
                        page: u,
                        limit: 15
                    });

                  case 10:
                    d = e.sent, p = d.list || [], l = p.map(function(e) {
                        var titleMap = {
                            "activity approved": "活动已通过",
                            "activity rejected": "活动已拒绝",
                            "新活动待审核": "新报名待审核",
                            "活动即将开始": "活动即将开始"
                        };
                        return a(a({}, e), {}, {
                            iconEmoji: o.getIconByType(e.type),
                            color: o.getColorByType(e.type),
                            timeStr: s.formatRelativeTime(e.created_at),
                            title: titleMap[e.title] || e.title,
                            content: (e.content || "").replace(/undefined/g, "未知活动")
                        });
                    }),                     g = d.unread || 0, o.setData({
                        messageList: c ? l : [].concat(t(o.data.messageList), t(l)),
                        hasMore: 15 === l.length,
                        page: u + 1,
                        loading: !1,
                        unreadCount: g
                    }), getApp().globalData.unreadCount = g;
                    var tabBar = o.getTabBar();
                    tabBar && tabBar.setData({ unreadCount: g }), e.next = 23;
                    o.resolveActivityNames();
                    break;

                  case 19:
                    e.prev = 19, e.t0 = e.catch(7), o.setData({
                        loading: !1
                    }), wx.showToast({
                        title: "加载失败",
                        icon: "none"
                    });

                  case 23:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 7, 19 ] ]);
        }))();
    },
    resolveActivityNames: function() {
        var self = this, list = this.data.messageList, pending = [];
        list.forEach(function(msg, idx) {
            msg.related_id && -1 !== (msg.content || "").indexOf("undefined") && pending.push({
                index: idx,
                id: msg.related_id
            });
        }), pending.length > 0 && Promise.all(pending.map(function(p) {
            return n.activity.getDetail(p.id).then(function(act) {
                return {
                    index: p.index,
                    title: act.title || act.name || ""
                };
            }).catch(function() {
                return {
                    index: p.index,
                    title: ""
                };
            });
        })).then(function(results) {
            var updated = [].concat(list);
            results.forEach(function(r) {
                r.title && (updated[r.index] = a(updated[r.index], {}, {
                    content: (updated[r.index].content || "").replace("undefined", r.title)
                }));
            }), self.setData({
                messageList: updated
            });
        });
    },
    getIconByType: function(e) {
        return {
            activity_pending: "📋",
            activity_approved: "✅",
            activity_rejected: "❌",
            leader_broadcast: "📢",
            activity_reminder: "⏰"
        }[e] || "📢";
    },
    getColorByType: function(e) {
        return {
            activity_pending: "#4a4a4a",
            activity_approved: "#4a4a4a",
            activity_rejected: "#4a4a4a",
            leader_broadcast: "#4a4a4a",
            activity_reminder: "#4a4a4a"
        }[e] || "#969799";
    },
    viewMessage: function(a) {
        var s = this;
        return r(e().mark(function r() {
            var i, o, c, u, d;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if (i = a.currentTarget.dataset, o = i.id, c = i.index, u = s.data.messageList[c]) {
                        e.next = 4;
                        break;
                    }
                    return e.abrupt("return");

                  case 4:
                    if (u.is_read || !o) {
                        e.next = 16;
                        break;
                    }
                    return e.prev = 5, e.next = 8, n.notification.markRead(o);

                  case 8:
                    (d = t(s.data.messageList))[c].is_read = !0, s.setData({
                        messageList: d,
                        unreadCount: Math.max(0, s.data.unreadCount - 1)
                    }), e.next = 16;
                    break;

                  case 13:
                    e.prev = 13, e.t0 = e.catch(5), console.error("标记已读失败", e.t0);

                  case 16:
                    u.activity_id && wx.navigateTo({
                        url: "/pages/activity/detail?id=".concat(u.activity_id)
                    });

                  case 17:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 5, 13 ] ]);
        }))();
    },
    onApprove: function(a) {
        var n = this;
        return r(e().mark(function r() {
            var i, o, c, u, d, p;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                if (i = a.currentTarget.dataset, o = i.id, c = i.index, (u = n.data.messageList[c]) && u.extra_data) {
                    e.next = 4;
                    break;
                }
                return e.abrupt("return");

              case 4:
                return n.setData({
                    processingId: o
                }), s.showLoading("处理中..."), e.prev = 6, d = require("../../utils/api"), e.next = 10, 
                    d.registration.approve(u.extra_data.activity_id, u.extra_data.registration_id);

                  case 10:
                    s.hideLoading(), s.showSuccess("已通过"), (p = t(n.data.messageList))[c].is_read = !0, 
                    n.setData({
                        messageList: p,
                        unreadCount: Math.max(0, n.data.unreadCount - 1)
                    });
                    var newCount = Math.max(0, n.data.unreadCount - 1);
                    getApp().globalData.unreadCount = newCount;
                    var tb = n.getTabBar();
                    tb && tb.setData({ unreadCount: newCount }), e.next = 23;
                    break;

                  case 18:
                    e.prev = 18, e.t0 = e.catch(6), s.hideLoading(), console.error("同意报名失败:", e.t0);

                  case 23:
                    return e.prev = 23, n.setData({
                        processingId: ""
                    }), e.finish(23);

                  case 26:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 6, 18, 23, 26 ] ]);
        }))();
    },
    onReject: function(a) {
        var n = this;
        return r(e().mark(function r() {
            var i, o, c, u, d, p;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if (i = a.currentTarget.dataset, o = i.id, c = i.index, (u = n.data.messageList[c]) && u.extra_data) {
                        e.next = 4;
                        break;
                    }
                    return e.abrupt("return");

                  case 4:
                    return e.next = 6, s.showConfirm("提示", "确定要拒绝该报名申请吗？");

                  case 6:
                    if (e.sent) {
                        e.next = 9;
                        break;
                    }
                    return e.abrupt("return");

                  case 9:
                    return n.setData({
                        processingId: o
                    }), s.showLoading("处理中..."), e.prev = 11, d = require("../../utils/api"), e.next = 15, 
                    d.registration.reject(u.extra_data.activity_id, u.extra_data.registration_id);

                  case 15:
                    s.hideLoading(), s.showSuccess("已拒绝"), (p = t(n.data.messageList))[c].is_read = !0, 
                    n.setData({
                        messageList: p,
                        unreadCount: Math.max(0, n.data.unreadCount - 1)
                    });
                    var newCnt = Math.max(0, n.data.unreadCount - 1);
                    getApp().globalData.unreadCount = newCnt;
                    var tbr = n.getTabBar();
                    tbr && tbr.setData({ unreadCount: newCnt }), e.next = 28;
                    break;

                  case 23:
                    e.prev = 23, e.t0 = e.catch(11), s.hideLoading(), console.error("拒绝报名失败:", e.t0);

                  case 28:
                    return e.prev = 28, n.setData({
                        processingId: ""
                    }), e.finish(28);

                  case 31:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 11, 23, 28, 31 ] ]);
        }))();
    },
    clearRead: function() {
        var o = this;
        n.notification.markAllRead().then(function() {
            o.setData({ messageList: [], unreadCount: 0 });
            getApp().globalData.unreadCount = 0;
            var tb = o.getTabBar();
            tb && tb.setData({ unreadCount: 0 });
            wx.showToast({ title: "已清空", icon: "none" });
        }).catch(function() {
            wx.showToast({ title: "清空失败", icon: "none" });
        });
    },
    markAllRead: function() {
        var t = this;
        return r(e().mark(function r() {
            var i;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if (0 !== t.data.unreadCount) {
                        e.next = 3;
                        break;
                    }
                    return wx.showToast({
                        title: "没有未读消息"
                    }), e.abrupt("return");

                  case 3:
                    return e.prev = 3, e.next = 6, n.notification.markAllRead();

                  case 6:
                    i = t.data.messageList.map(function(e) {
                        return a(a({}, e), {}, {
                            is_read: !0
                        });
                    }), t.setData({
                        messageList: i,
                        unreadCount: 0
                    }), getApp().globalData.unreadCount = 0;
                    var tb = t.getTabBar();
                    tb && tb.setData({ unreadCount: 0 }), s.showSuccess("已全部标记为已读"), e.next = 15;
                    break;

                  case 12:
                    e.prev = 12, e.t0 = e.catch(3), wx.showToast({
                        title: "操作失败",
                        icon: "none"
                    });

                  case 15:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 3, 12 ] ]);
        }))();
    },
    deleteMessage: function(a) {
        var n = this;
        return r(e().mark(function r() {
            var s, i;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    s = a.currentTarget.dataset.index, (i = t(n.data.messageList)).splice(s, 1), n.setData({
                        messageList: i
                    }), wx.showToast({
                        title: "已删除"
                    });

                  case 5:
                  case "end":
                    return e.stop();
                }
            }, r);
        }))();
    },
    onPullDownRefresh: function() {
        this.setData({
            messageList: [],
            page: 1,
            hasMore: !0
        }), this.loadMessages(!0).then(function() {
            wx.stopPullDownRefresh();
        });
    },
    stopPropagation: function() {},
    onReachBottom: function() {
        this.loadMessages();
    }
});