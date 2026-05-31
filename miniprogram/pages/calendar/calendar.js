var t = require("../../@babel/runtime/helpers/regeneratorRuntime"), e = require("../../@babel/runtime/helpers/objectSpread2"), a = require("../../@babel/runtime/helpers/asyncToGenerator"), n = require("../../utils/api");

require("../../utils/util");

Page({
    data: {
        currentYear: new Date().getFullYear(),
        currentMonth: new Date().getMonth() + 1,
        calendarDays: [],
        selectedDate: "",
        dayActivities: [],
        calendarMarks: {},
        loading: !1,
        filter: {
            dungeon: "",
            lootType: ""
        },
        showBack: !1
    },
    onLoad: function(t) {
        var e = getCurrentPages();
        this.setData({
            showBack: e.length > 1
        }), this.initCalendar(), this.loadCalendarMarks();
    },
    goBack: function() {
        getCurrentPages().length > 1 ? wx.navigateBack({
            delta: 1
        }) : wx.switchTab({
            url: "/pages/index/index"
        });
    },
    goHome: function() {
        wx.switchTab({
            url: "/pages/index/index"
        });
    },
    onShow: function() {
        this.data.selectedDate && this.loadDayActivities(this.data.selectedDate);
    },
    initCalendar: function() {
        var t = this.data, e = t.currentYear, a = t.currentMonth, n = this.generateCalendarDays(e, a), r = new Date(), i = "".concat(r.getFullYear(), "-").concat(String(r.getMonth() + 1).padStart(2, "0"), "-").concat(String(r.getDate()).padStart(2, "0"));
        this.setData({
            calendarDays: n,
            selectedDate: i
        }), this.loadDayActivities(i);
    },
    generateCalendarDays: function(t, e) {
        for (var a = new Date(t, e - 1, 1), n = new Date(t, e, 0).getDate(), r = a.getDay(), i = [], o = new Date(t, e - 1, 0).getDate(), pM = 1 === e ? 12 : e - 1, pY = 1 === e ? t - 1 : t, s = r - 1; s >= 0; s--) i.push({
            day: o - s,
            month: "prev",
            date: "".concat(pY, "-").concat(String(pM).padStart(2, "0"), "-").concat(String(o - s).padStart(2, "0")),
            marks: {}
        });
        for (var c = 1; c <= n; c++) {
            var d = "".concat(t, "-").concat(String(e).padStart(2, "0"), "-").concat(String(c).padStart(2, "0"));
            i.push({
                day: c,
                month: "current",
                date: d,
                isToday: this.isToday(d),
                marks: {}
            });
        }
        for (var l = 42 - i.length, nM = 12 === e ? 1 : e + 1, nY = 12 === e ? t + 1 : t, u = 1; u <= l; u++) i.push({
            day: u,
            month: "next",
            date: "".concat(nY, "-").concat(String(nM).padStart(2, "0"), "-").concat(String(u).padStart(2, "0")),
            marks: {}
        });
        return i;
    },
    isToday: function(t) {
        var e = new Date(), a = new Date(t);
        return e.toDateString() === a.toDateString();
    },
    loadCalendarMarks: function() {
        var r = this;
        return a(t().mark(function a() {
            var i, o;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return t.prev = 0, t.next = 3, n.activity.getCalendar(r.data.currentYear, r.data.currentMonth);

                  case 3:
                    i = t.sent, o = r.data.calendarDays.map(function(t) {
                        return t.date && i[t.date] ? e(e({}, t), {}, {
                            marks: i[t.date]
                        }) : t;
                    }), r.setData({
                        calendarDays: o
                    }), t.next = 11;
                    break;

                  case 8:
                    t.prev = 8, t.t0 = t.catch(0), console.error("加载日历标记失败:", t.t0);

                  case 11:
                  case "end":
                    return t.stop();
                }
            }, a, null, [ [ 0, 8 ] ]);
        }))();
    },
    loadDayActivities: function(r) {
        var i = this;
        return a(t().mark(function a() {
            var o;
            return t().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return i.setData({
                        loading: !0
                    }), t.prev = 1, t.next = 4, n.activity.getList(e({
                        date: r,
                        status: "approved",
                        page: 1,
                        size: 50
                    }, i.data.filter));

                  case 4:
                    o = t.sent;
                    var list = o.list || [];
                    list.forEach(function(item) {
                        item.assigned_count = (item.squad_assignments || []).length;
                    });
                    i.setData({
                        dayActivities: list
                    }), t.next = 11;
                    break;

                  case 8:
                    t.prev = 8, t.t0 = t.catch(1), console.error("加载活动失败:", t.t0);

                  case 11:
                    return t.prev = 11, i.setData({
                        loading: !1
                    }), t.finish(11);

                  case 14:
                  case "end":
                    return t.stop();
                }
            }, a, null, [ [ 1, 8, 11, 14 ] ]);
        }))();
    },
    onSelectDate: function(t) {
        var e = t.currentTarget.dataset.date;
        if (e && e !== this.data.selectedDate) {
            var a = this.data, n = "".concat(a.currentYear, "-").concat(String(a.currentMonth).padStart(2, "0"));
            e.substring(0, 7) !== n && (a.currentYear = parseInt(e.substring(0, 4)), a.currentMonth = parseInt(e.substring(5, 7)), this.setData({
                currentYear: a.currentYear,
                currentMonth: a.currentMonth,
                calendarDays: this.generateCalendarDays(a.currentYear, a.currentMonth),
                selectedDate: e
            }), this.loadCalendarMarks());
            this.setData({
                selectedDate: e
            }), this.loadDayActivities(e);
        }
    },
    onChangeMonth: function(t) {
        var e = t.currentTarget.dataset.type, a = this.data, n = a.currentYear, r = a.currentMonth;
        "prev" === e ? 1 === r ? (n--, r = 12) : r-- : 12 === r ? (n++, r = 1) : r++;
        var i = this.generateCalendarDays(n, r);
        this.setData({
            currentYear: n,
            currentMonth: r,
            calendarDays: i,
            selectedDate: ""
        }), this.loadCalendarMarks();
    },
    onPullDownRefresh: function() {
        Promise.all([ this.loadCalendarMarks(), this.data.selectedDate && this.loadDayActivities(this.data.selectedDate) ]).finally(function() {
            wx.stopPullDownRefresh();
        });
    },
    onActivityTap: function(t) {
        var e = t.currentTarget.dataset.id;
        wx.navigateTo({
            url: "/pages/activity/detail?id=".concat(e)
        });
    },
    onOpenFilter: function() {
        var t = this;
        wx.showActionSheet({
            itemList: [ "全部副本", "MC", "BWL", "TAQ", "NAXX", "Roll团", "G团", "固定团" ],
            success: function(e) {
                t.setData({
                    filter: [ {
                        dungeon: "",
                        lootType: ""
                    }, {
                        dungeon: "MC",
                        lootType: ""
                    }, {
                        dungeon: "BWL",
                        lootType: ""
                    }, {
                        dungeon: "TAQ",
                        lootType: ""
                    }, {
                        dungeon: "NAXX",
                        lootType: ""
                    }, {
                        dungeon: "",
                        lootType: "roll"
                    }, {
                        dungeon: "",
                        lootType: "g"
                    }, {
                        dungeon: "",
                        lootType: "fixed"
                    } ][e.tapIndex]
                }), t.data.selectedDate && t.loadDayActivities(t.data.selectedDate);
            }
        });
    },
    getLootTypeName: function(t) {
        return {
            roll: "Roll",
            g: "G",
            fixed: "固"
        }[t] || t;
    },
    formatTime: function(t) {
        if (!t) return "";
        var e = new Date(t);
        return "".concat(String(e.getHours()).padStart(2, "0"), ":").concat(String(e.getMinutes()).padStart(2, "0"));
    }
});