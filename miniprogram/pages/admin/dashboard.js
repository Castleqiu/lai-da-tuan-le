var t = require("../../@babel/runtime/helpers/regeneratorRuntime"), e = require("../../@babel/runtime/helpers/asyncToGenerator"), a = require("../../utils/api");

Page({
    data: {
        activeTab: "pending",
        activityList: [],
        loading: !1,
        hasMore: !0,
        page: 1
    },
    onLoad: function() {
        this.checkAdmin();
    },
    onShow: function() {
        this.setData({
            activityList: [],
            page: 1,
            hasMore: !0
        }), this.loadActivities();
    },
    checkAdmin: function() {
        return e(t().mark(function e() {
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return t.prev = 0, t.next = 3, a.user.getProfile();

                  case 3:
                    t.sent.is_admin || (wx.showToast({
                        title: "无权限",
                        icon: "none"
                    }), setTimeout(function() {
                        return wx.navigateBack();
                    }, 1500)), t.next = 11;
                    break;

                  case 7:
                    t.prev = 7, t.t0 = t.catch(0), wx.showToast({
                        title: "无权限",
                        icon: "none"
                    }), setTimeout(function() {
                        return wx.navigateBack();
                    }, 1500);

                  case 11:
                  case "end":
                    return t.stop();
                }
            }, e, null, [ [ 0, 7 ] ]);
        }))();
    },
    switchTab: function(t) {
        var e = t.currentTarget.dataset.tab;
        this.setData({
            activeTab: e,
            activityList: [],
            page: 1,
            hasMore: !0
        }), this.loadActivities();
    },
    loadActivities: function() {
        var n = arguments, i = this;
        return e(t().mark(function e() {
            var r, s, c, o, u, h;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if (r = n.length > 0 && void 0 !== n[0] && n[0], !i.data.loading && i.data.hasMore) {
                        t.next = 3;
                        break;
                    }
                    return t.abrupt("return");

                  case 3:
                    return i.setData({
                        loading: !0
                    }), s = r ? i.data.page + 1 : 1, t.prev = 5, t.next = 8, a.admin.getActivityList({
                        status: i.data.activeTab,
                        page: s,
                        limit: 20
                    });

                  case 8:
                    c = t.sent, o = c.list || [],                     u = o.map(function(t) {
                        var rawTime = t.start_time || "";
                        var formattedTime = rawTime;
                        if (rawTime) {
                            formattedTime = rawTime.replace("T", " ");
                            var lastColon = formattedTime.lastIndexOf(":");
                            if (lastColon > 0 && formattedTime.length - lastColon <= 3) {
                                formattedTime = formattedTime.substring(0, lastColon);
                            }
                        }
                        return {
                            id: t.id || t._id,
                            name: t.name || t.title || "未命名活动",
                            dungeon: t.dungeon || t.raid_name || "",
                            start_time: formattedTime,
                            max_members: t.max_members || 40,
                            joined_count: t.joined_count || 0,
                            arranged_count: t.arranged_count || 0,
                            loot_type: t.loot_type,
                            weight: t.weight || 0,
                            status: t.status,
                            creator_nickname: t.creator_nickname || "未知团长",
                            created_at: t.created_at
                        };
                    }), h = r ? i.data.activityList.concat(u) : u, i.setData({
                        activityList: h,
                        page: s,
                        hasMore: 20 === o.length,
                        loading: !1
                    }), t.next = 20;
                    break;

                  case 15:
                    t.prev = 15, t.t0 = t.catch(5), console.error("加载失败:", t.t0), i.setData({
                        loading: !1
                    }), wx.showToast({
                        title: "加载失败",
                        icon: "none"
                    });

                  case 20:
                  case "end":
                    return t.stop();
                }
            }, e, null, [ [ 5, 15 ] ]);
        }))();
    },
    onApprove: function(n) {
        var i, r = this, s = n.currentTarget.dataset.id;
        wx.showModal({
            title: "确认通过",
            content: "确定要通过该活动的审核吗？",
            success: (i = e(t().mark(function e(n) {
                return t().wrap(function(t) {
                    for (;;) switch (t.prev = t.next) {
                      case 0:
                        if (!n.confirm) {
                            t.next = 11;
                            break;
                        }
                        return t.prev = 1, t.next = 4, a.admin.approveActivity(s);

                      case 4:
                        wx.showToast({
                            title: "已通过",
                            icon: "success"
                        }), r.refresh(), t.next = 11;
                        break;

                      case 8:
                        t.prev = 8, t.t0 = t.catch(1), wx.showToast({
                            title: t.t0.message || "操作失败",
                            icon: "none"
                        });

                      case 11:
                      case "end":
                        return t.stop();
                    }
                }, e, null, [ [ 1, 8 ] ]);
            })), function(t) {
                return i.apply(this, arguments);
            })
        });
    },
    onReject: function(n) {
        var i, r = this, s = n.currentTarget.dataset.id;
        wx.showModal({
            title: "确认拒绝",
            content: "确定要拒绝该活动的审核吗？",
            success: (i = e(t().mark(function e(n) {
                return t().wrap(function(t) {
                    for (;;) switch (t.prev = t.next) {
                      case 0:
                        if (!n.confirm) {
                            t.next = 11;
                            break;
                        }
                        return t.prev = 1, t.next = 4, a.admin.rejectActivity(s);

                      case 4:
                        wx.showToast({
                            title: "已拒绝",
                            icon: "success"
                        }), r.refresh(), t.next = 11;
                        break;

                      case 8:
                        t.prev = 8, t.t0 = t.catch(1), wx.showToast({
                            title: t.t0.message || "操作失败",
                            icon: "none"
                        });

                      case 11:
                      case "end":
                        return t.stop();
                    }
                }, e, null, [ [ 1, 8 ] ]);
            })), function(t) {
                return i.apply(this, arguments);
            })
        });
    },
    onDelete: function(n) {
        var i, r = this, s = n.currentTarget.dataset.id;
        wx.showModal({
            title: "确认删除",
            content: "删除后无法恢复，确定要删除该活动吗？",
            confirmColor: "#999",
            success: (i = e(t().mark(function e(n) {
                return t().wrap(function(t) {
                    for (;;) switch (t.prev = t.next) {
                      case 0:
                        if (!n.confirm) {
                            t.next = 11;
                            break;
                        }
                        return t.prev = 1, t.next = 4, a.admin.deleteActivity(s);

                      case 4:
                        wx.showToast({
                            title: "已删除",
                            icon: "success"
                        }), r.refresh(), t.next = 11;
                        break;

                      case 8:
                        t.prev = 8, t.t0 = t.catch(1), wx.showToast({
                            title: t.t0.message || "操作失败",
                            icon: "none"
                        });

                      case 11:
                      case "end":
                        return t.stop();
                    }
                }, e, null, [ [ 1, 8 ] ]);
            })), function(t) {
                return i.apply(this, arguments);
            })
        });
    },
    onIncreaseWeight: function(t) {
        var e = t.currentTarget.dataset, a = e.id, n = e.index, i = (this.data.activityList[n].weight || 0) + 1;
        this.updateWeight(a, i, n);
    },
    onDecreaseWeight: function(t) {
        var e = t.currentTarget.dataset, a = e.id, n = e.index, i = this.data.activityList[n], r = Math.max(0, (i.weight || 0) - 1);
        this.updateWeight(a, r, n);
    },
    updateWeight: function(n, i, r) {
        var s = this;
        return e(t().mark(function e() {
            var c;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return t.prev = 0, t.next = 3, a.admin.setWeight(n, i);

                  case 3:
                    (c = s.data.activityList.slice())[r].weight = i, s.setData({
                        activityList: c
                    }), wx.showToast({
                        title: "权重已更新",
                        icon: "success"
                    }), t.next = 12;
                    break;

                  case 9:
                    t.prev = 9, t.t0 = t.catch(0), wx.showToast({
                        title: t.t0.message || "更新失败",
                        icon: "none"
                    });

                  case 12:
                  case "end":
                    return t.stop();
                }
            }, e, null, [ [ 0, 9 ] ]);
        }))();
    },
    refresh: function() {
        this.setData({
            activityList: [],
            page: 1,
            hasMore: !0
        }), this.loadActivities();
    },
    onCancelApproval: function(n) {
        var i, r = this, s = n.currentTarget.dataset.id;
        wx.showModal({
            title: "取消审核",
            content: "将活动退回待审核状态，确定？",
            success: (i = e(t().mark(function e(n) {
                return t().wrap(function(t) {
                    for (;;) switch (t.prev = t.next) {
                      case 0:
                        if (!n.confirm) {
                            t.next = 11;
                            break;
                        }
                        return t.prev = 1, t.next = 4, a.admin.cancelApproval(s);

                      case 4:
                        wx.showToast({
                            title: "已取消审核",
                            icon: "success"
                        }), r.refresh(), t.next = 11;
                        break;

                      case 8:
                        t.prev = 8, t.t0 = t.catch(1), wx.showToast({
                            title: t.t0.message || "操作失败",
                            icon: "none"
                        });

                      case 11:
                      case "end":
                        return t.stop();
                    }
                }, e, null, [ [ 1, 8 ] ]);
            })), function(t) {
                return i.apply(this, arguments);
            })
        });
    },
    onClearAll: function() {
        var i, r = this;
        wx.showModal({
            title: "⚠️ 危险操作",
            content: "将清空所有活动、报名、角色和通知数据，不可恢复！确定继续？",
            confirmText: "确认清空",
            confirmColor: "#e74c3c",
            success: (i = e(t().mark(function e(n) {
                return t().wrap(function(t) {
                    for (;;) switch (t.prev = t.next) {
                      case 0:
                        if (!n.confirm) {
                            t.next = 11;
                            break;
                        }
                        return wx.showLoading({ title: "清空中..." }), t.prev = 2, t.next = 5, a.admin.clearAllData();

                      case 5:
                        wx.hideLoading();
                        wx.showToast({ title: "已清空", icon: "success" });
                        r.refresh(), t.next = 11;
                        break;

                      case 9:
                        t.prev = 9, t.t0 = t.catch(2), wx.hideLoading(), wx.showToast({
                            title: t.t0.message || "操作失败",
                            icon: "none"
                        });

                      case 11:
                      case "end":
                        return t.stop();
                    }
                }, e, null, [ [ 2, 9 ] ]);
            })), function(t) {
                return i.apply(this, arguments);
            })
        });
    },
    onPullDownRefresh: function() {
        this.refresh(), wx.stopPullDownRefresh();
    },
    onReachBottom: function() {
        this.loadActivities(!0);
    },
    formatTime: function(t) {
        if (!t) return "";
        var e = new Date(t);
        return "".concat(e.getFullYear(), "-").concat(String(e.getMonth() + 1).padStart(2, "0"), "-").concat(String(e.getDate()).padStart(2, "0"), " ").concat(String(e.getHours()).padStart(2, "0"), ":").concat(String(e.getMinutes()).padStart(2, "0"));
    }
});