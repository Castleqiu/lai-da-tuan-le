require("../../@babel/runtime/helpers/Objectentries");

var e = require("../../@babel/runtime/helpers/regeneratorRuntime"), t = require("../../@babel/runtime/helpers/createForOfIteratorHelper"), a = require("../../@babel/runtime/helpers/slicedToArray"), s = require("../../@babel/runtime/helpers/asyncToGenerator"), n = require("../../utils/api"), i = require("../../utils/util"), o = [ {
    name: "战士",
    icon: "/images/class/战士.png",
    specs: [ "武器", "狂暴", "防护" ]
}, {
    name: "圣骑士",
    icon: "/images/class/圣骑士.png",
    specs: [ "神圣", "防护", "惩戒" ]
}, {
    name: "猎人",
    icon: "/images/class/猎人.png",
    specs: [ "兽王", "射击", "生存" ]
}, {
    name: "潜行者",
    icon: "/images/class/潜行者.png",
    specs: [ "奇袭", "狂徒", "敏锐" ]
}, {
    name: "牧师",
    icon: "/images/class/牧师.png",
    specs: [ "戒律", "神圣", "暗影" ]
}, {
    name: "萨满祭司",
    icon: "/images/class/萨满祭司.png",
    specs: [ "元素", "增强", "恢复" ]
}, {
    name: "法师",
    icon: "/images/class/法师.png",
    specs: [ "奥术", "火焰", "冰霜" ]
}, {
    name: "术士",
    icon: "/images/class/术士.png",
    specs: [ "痛苦", "恶魔", "毁灭" ]
}, {
    name: "武僧",
    icon: "/images/class/武僧.png",
    specs: [ "酒仙", "踏风", "织雾" ]
}, {
    name: "德鲁伊",
    icon: "/images/class/德鲁伊.png",
    specs: [ "平衡", "野性", "守护", "恢复" ]
}, {
    name: "恶魔猎手",
    icon: "/images/class/恶魔猎手.png",
    specs: [ "浩劫", "复仇", "噬灭" ]
}, {
    name: "死亡骑士",
    icon: "/images/class/死亡骑士.png",
    specs: [ "鲜血", "冰霜", "邪恶" ]
}, {
    name: "唤魔师",
    icon: "/images/class/唤魔师.png",
    specs: [ "湮灭", "恩护", "增辉" ]
} ];

function r(e) {
    for (var t = [], a = Math.ceil(e / 5), s = 0; s < a; s++) {
        for (var n = [], i = 0; i < 5; i++) n.push({
            class: "",
            spec: "",
            index: i
        });
        t.push({
            id: s + 1,
            name: "小队".concat(s + 1),
            slots: n,
            filledCount: 0
        });
    }
    return t;
}

Page({
    data: {
        form: {
            title: "",
            dungeon: "",
            dungeon_code: "",
            difficulty: "英雄",
            start_date: "",
            start_time: "",
            loot_type: "roll",
            description: "",
            max_members: 0,
            requirements: []
        },
        lootTypeLabel: "Roll团",
        dungeons: [ {
            name: "梦境裂隙",
            code: "DREAM_RIFT"
        }, {
            name: "虚影尖塔",
            code: "SHADOW_SPIRE"
        }, {
            name: "进军奎尔丹纳斯",
            code: "QUELDANAS"
        } ],
        showDungeonModal: !1,
        dungeonChecked: [ !1, !1, !1 ],
        difficulties: [ "普通", "英雄", "史诗" ],
        lootTypes: [ {
            value: "roll",
            label: "Roll团"
        }, {
            value: "g",
            label: "G团"
        }, {
            value: "fixed",
            label: "固定团"
        } ],
        squads: [],
        classData: o,
        roles: [ { name: "坦克", icon: "/images/class/role-tank.png" }, { name: "治疗", icon: "/images/class/role-heal.png" }, { name: "近战", icon: "/images/class/role-melee.png" }, { name: "远程", icon: "/images/class/role-ranged.png" } ],
        showDatePicker: !1,
        showTimePicker: !1,
        showClassPicker: !1,
        showSpecPicker: !1,
        editingSquad: -1,
        editingSlot: -1,
        selectedClass: "",
        availableSpecs: [],
        minDate: new Date().getTime(),
        currentDate: new Date().getTime(),
        years: [],
        months: [],
        days: [],
        dateValue: [ 0, 0, 0 ],
        hours: [],
        minutes: [],
        seconds: [],
        timeValue: [ 19, 0, 0 ],
        loading: !1,
        showSubmitModal: !1,
        isEdit: !1,
        editId: ""
    },
    onLoad: function(e) {
        for (var t = new Date(), a = "".concat(t.getFullYear(), "/").concat(String(t.getMonth() + 1).padStart(2, "0"), "/").concat(String(t.getDate()).padStart(2, "0")), s = [], n = [], i = [], o = [], c = [], u = [], l = t.getFullYear(); l <= t.getFullYear() + 1; l++) s.push(l);
        for (var d = 1; d <= 12; d++) n.push(d);
        for (var m = 1; m <= 31; m++) i.push(m);
        for (var f = 0; f < 24; f++) o.push(f);
        for (var p = 0; p < 60; p++) c.push(p);
        for (var h = 0; h < 60; h++) u.push(h);
        this.setData({
            "form.start_date": a,
            "form.start_time": "19:00:00",
            years: s,
            months: n,
            days: i,
            hours: o,
            minutes: c,
            seconds: u,
            dateValue: [ 0, t.getMonth(), t.getDate() - 1 ],
            squads: r(40)
        }), e && e.id && (this.setData({
            isEdit: !0,
            editId: e.id
        }), this.loadActivityForEdit(e.id));
    },
    loadActivityForEdit: function(o) {
        var c = this;
        return s(e().mark(function s() {
            var u, l, d, m, f, p, h, g, S, v, D, b, w, _, y, x, q, k, C, T, E, P, L;
            return e().wrap(function(s) {
                for (;;) switch (s.prev = s.next) {
                  case 0:
                    return i.showLoading("加载中..."), s.prev = 1, s.next = 4, n.activity.getDetail(o);

                  case 4:
                    if (u = s.sent) {
                        s.next = 10;
                        break;
                    }
                    return i.hideLoading(), i.showError("活动不存在"), wx.navigateBack(), s.abrupt("return");

                  case 10:
                    l = "", d = "19:00:00", (m = u.start_time && u.start_time.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})\s+(\d{2}):(\d{2}):(\d{2})/)) && (f = a(m, 7), 
                    p = f[1], h = f[2], g = f[3], S = f[4], v = f[5], D = f[6], l = "".concat(p, "/").concat(String(h).padStart(2, "0"), "/").concat(String(g).padStart(2, "0")), 
                    d = "".concat(S, ":").concat(v, ":").concat(D)), b = r(u.max_members || 40), w = u.squad_requirements || [], 
                    _ = t(w), s.prev = 17, x = e().mark(function t() {
                        var a, s, n;
                        return e().wrap(function(e) {
                            for (;;) switch (e.prev = e.next) {
                              case 0:
                                a = y.value, (s = b.find(function(e) {
                                    return e.id === a.squad;
                                })) && ((n = s.slots.find(function(e) {
                                    return !e.class;
                                })) && (n.class = a.class || "", n.spec = a.spec || a.specialization || "", function() {
                                    var e = n.class;
                                    if ("坦克" === e || "治疗" === e || "近战" === e || "远程" === e) {
                                        n.role = !0;
                                        var t = c.data.roles.find(function(t) {
                                            return t.name === e;
                                        });
                                        n.icon = t ? t.icon : "";
                                    } else if ("占坑" === e) {
                                        n.hold = !0;
                                        n.icon = "/images/class/role-hold.png";
                                    }
                                }()), s.filledCount = s.slots.filter(function(e) {
                                    return e.class;
                                }).length);

                              case 3:
                              case "end":
                                return e.stop();
                            }
                        }, t);
                    }), _.s();

                  case 20:
                    if ((y = _.n()).done) {
                        s.next = 24;
                        break;
                    }
                    return s.delegateYield(x(), "t0", 22);

                  case 22:
                    s.next = 20;
                    break;

                  case 24:
                    s.next = 29;
                    break;

                  case 26:
                    s.prev = 26, s.t1 = s.catch(17), _.e(s.t1);

                  case 29:
                    return s.prev = 29, _.f(), s.finish(29);

                  case 32:
                    q = l.split("/"), k = c.data.years.indexOf(Number(q[0])), C = c.data.months.indexOf(Number(q[1])), 
                    T = c.data.days.indexOf(Number(q[2])), E = [ k >= 0 ? k : 0, C >= 0 ? C : 0, T >= 0 ? T : 0 ], 
                    P = d.split(":").map(Number), L = [ P[0] || 19, P[1] || 0, P[2] || 0 ], c.setData({
                        form: {
                            title: u.title || u.name || "",
                            dungeon: u.dungeon || u.raid_name || "",
                            dungeon_code: u.dungeon_code || "",
                            difficulty: u.difficulty || "英雄",
                            start_date: l,
                            start_time: d,
                            loot_type: u.loot_type || "roll",
                            description: u.description || "",
                            max_members: u.max_members || 40,
                            requirements: []
                        },
                        squads: b,
                        dateValue: E,
                        timeValue: L,
                        lootTypeLabel: (c.data.lootTypes.find(function(e) {
                            return e.value === u.loot_type;
                        }) || {}).label || "Roll团"
                    }), i.hideLoading(), s.next = 48;
                    break;

                  case 43:
                    s.prev = 43, s.t2 = s.catch(1), i.hideLoading(), i.showError("加载失败"), console.error("加载活动数据失败:", s.t2);

                  case 48:
                  case "end":
                    return s.stop();
                }
            }, s, null, [ [ 1, 43 ], [ 17, 26, 29, 32 ] ]);
        }))();
    },
    stopPropagation: function() {},
    onDateChange: function(e) {
        this.setData({
            dateValue: e.detail.value
        });
    },
    onDateConfirm: function() {
        var e = this.data, t = e.years, a = e.months, s = e.days, n = e.dateValue, i = t[n[0]], o = a[n[1]], r = s[n[2]], c = "".concat(i, "/").concat(String(o).padStart(2, "0"), "/").concat(String(r).padStart(2, "0"));
        this.setData({
            "form.start_date": c,
            showDatePicker: !1
        });
    },
    onTitleInput: function(e) {
        this.setData({
            "form.title": e.detail.value
        });
    },
    onSelectDungeon: function() {
        var e = this.data, t = e.dungeons, a = e.form, s = t.map(function(e) {
            return a.dungeon.includes(e.name);
        });
        this.setData({
            showDungeonModal: !0,
            dungeonChecked: s
        });
    },
    onToggleDungeon: function(e) {
        var t = e.currentTarget.dataset.index, a = this.data.dungeonChecked;
        a[t] = !a[t], this.setData({
            dungeonChecked: a
        });
    },
    onConfirmDungeon: function() {
        var e = this.data, t = e.dungeons, a = e.dungeonChecked, s = t.filter(function(e, t) {
            return a[t];
        });
        0 !== s.length ? this.setData({
            "form.dungeon": s.map(function(e) {
                return e.name;
            }).join("、"),
            "form.dungeon_code": s.map(function(e) {
                return e.code;
            }).join(","),
            showDungeonModal: !1
        }) : i.showError("请至少选择一个副本");
    },
    onCancelDungeon: function() {
        this.setData({
            showDungeonModal: !1
        });
    },
    onSelectDifficulty: function() {
        var e = this;
        wx.showActionSheet({
            itemList: this.data.difficulties,
            success: function(t) {
                e.setData({
                    "form.difficulty": e.data.difficulties[t.tapIndex]
                });
            }
        });
    },
    onSelectDate: function() {
        this.setData({
            showDatePicker: !0
        });
    },
    onDateCancel: function() {
        this.setData({
            showDatePicker: !1
        });
    },
    onSelectTime: function() {
        var e = (this.data.form.start_time || "19:00:00").split(":").map(Number);
        this.setData({
            showTimePicker: !0,
            timeValue: [ e[0] || 19, e[1] || 0, e[2] || 0 ]
        });
    },
    onTimeChange: function(e) {
        this.setData({
            timeValue: e.detail.value
        });
    },
    onTimeConfirm: function() {
        var e = this.data, t = e.hours, a = e.minutes, s = e.seconds, n = e.timeValue, i = String(t[n[0]]).padStart(2, "0"), o = String(a[n[1]]).padStart(2, "0"), r = String(s[n[2]]).padStart(2, "0");
        this.setData({
            "form.start_time": "".concat(i, ":").concat(o, ":").concat(r),
            showTimePicker: !1
        });
    },
    onTimeCancel: function() {
        this.setData({
            showTimePicker: !1
        });
    },
    onSelectLootType: function() {
        var e = this, t = this.data.lootTypes.map(function(e) {
            return e.label;
        });
        wx.showActionSheet({
            itemList: t,
            success: function(t) {
                var a = e.data.lootTypes[t.tapIndex];
                e.setData({
                    "form.loot_type": a.value,
                    lootTypeLabel: a.label
                });
            }
        });
    },
    onSelectMaxMembers: function() {
        var e = this;
        wx.showActionSheet({
            itemList: ["20人", "25人", "30人"],
            success: function(t) {
                var a = [20, 25, 30][t.tapIndex];
                e.setData({
                    "form.max_members": a,
                    squads: r(a)
                });
            }
        });
    },
    onMaxMembersInput: function(e) {
        var t = parseInt(e.detail.value) || 40;
        this.setData({
            "form.max_members": t,
            squads: r(t)
        });
    },
    onClearSlot: function(e) {
        var t = e.currentTarget.dataset, a = t.squad, s = t.slot, n = JSON.parse(JSON.stringify(this.data.squads));
        n[a].slots[s] = {
            class: "",
            spec: "",
            index: s
        }, n[a].filledCount = n[a].slots.filter(function(e) {
            return e.class;
        }).length, this.setData({
            squads: n
        });
    },
    onSlotLongPress: function(e) {
        var t = e.currentTarget.dataset, a = t.squad, s = t.slot, n = JSON.parse(JSON.stringify(this.data.squads));
        n[a].slots[s] = {
            class: "",
            spec: "",
            index: s
        }, n[a].filledCount = n[a].slots.filter(function(e) {
            return e.class;
        }).length, this.setData({
            squads: n
        }), wx.showToast({
            title: "已清除",
            icon: "none"
        });
    },
    onDescriptionInput: function(e) {
        this.setData({
            "form.description": e.detail.value
        });
    },
    onSlotTap: function(e) {
        var t = e.currentTarget.dataset, a = t.squad, s = t.slot;
        this.setData({
            editingSquad: a,
            editingSlot: s,
            showClassPicker: !0,
            selectedClass: "",
            availableSpecs: []
        });
    },
    onSelectRole: function(e) {
        var t = e.currentTarget.dataset.role, a = this.data, s = a.squads, n = a.editingSquad, i = a.editingSlot, r = JSON.parse(JSON.stringify(s)), o = a.roles.find(function(e) {
            return e.name === t;
        });
        r[n].slots[i] = {
            class: t,
            spec: "",
            role: !0,
            icon: o ? o.icon : "",
            index: i
        }, r[n].filledCount = r[n].slots.filter(function(e) {
            return e.class;
        }).length, this.setData({
            squads: r,
            showClassPicker: !1,
            editingSquad: -1,
            editingSlot: -1
        });
    },
    onSelectHold: function() {
        var a = this.data, s = a.squads, n = a.editingSquad, i = a.editingSlot, r = JSON.parse(JSON.stringify(s));
        r[n].slots[i] = {
            class: "占坑",
            spec: "",
            hold: !0,
            icon: "/images/class/role-hold.png",
            index: i
        }, r[n].filledCount = r[n].slots.filter(function(e) {
            return e.class;
        }).length, this.setData({
            squads: r,
            showClassPicker: !1,
            editingSquad: -1,
            editingSlot: -1
        });
    },
    onSelectClass: function(e) {
        var t = e.currentTarget.dataset.name, a = o.find(function(e) {
            return e.name === t;
        });
        this.setData({
            selectedClass: t,
            availableSpecs: a ? a.specs : [],
            showClassPicker: !1,
            showSpecPicker: !0
        });
    },
    onSelectSpec: function(e) {
        var t = e.currentTarget.dataset.spec, a = this.data, s = a.squads, n = a.editingSquad, i = a.editingSlot, o = a.selectedClass, r = JSON.parse(JSON.stringify(s));
        r[n].slots[i] = {
            class: o,
            spec: t,
            index: i
        }, r[n].filledCount = r[n].slots.filter(function(e) {
            return e.class;
        }).length, this.setData({
            squads: r,
            showSpecPicker: !1,
            editingSquad: -1,
            editingSlot: -1,
            selectedClass: "",
            availableSpecs: []
        });
    },
    onCloseClassPicker: function() {
        this.setData({
            showClassPicker: !1
        });
    },
    onCloseSpecPicker: function() {
        this.setData({
            showSpecPicker: !1
        });
    },
    getClassIcon: function(e) {
        var t = o.find(function(t) {
            return t.name === e;
        });
        return t ? t.icon : "";
    },
    getSpecIcon: function(e, t) {
        return "/images/class/".concat(e, "-").concat(t, ".jpg");
    },
    onSubmit: function() {
        var e = this.data, t = e.form, a = e.squads;
        if (t.title.trim()) if (t.dungeon) {
            var hasEmpty = a.some(function(e) {
                return e.filledCount < 5;
            });
            if (hasEmpty) {
                i.showError("请填满所有职业需求位置");
                return;
            }
            var s = [], n = {};
            a.forEach(function(e) {
                e.slots.forEach(function(t) {
                    if (t.class) {
                        s.push({
                            class: t.class,
                            spec: t.spec,
                            squad: e.id
                        });
                        var a = t.class;
                        n[a] = (n[a] || 0) + 1;
                    }
                });
            }), 0 !== s.length ? this.setData({
                showSubmitModal: !0
            }) : i.showError("请配置至少一个职业需求");
        } else i.showError("请选择副本"); else i.showError("请输入活动标题");
    },
    onConfirmSubmit: function() {
        var t = this;
        return s(e().mark(function s() {
            var o, r, c, u, l, d, m, f, p, h;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if (t.setData({
                        showSubmitModal: !1,
                        loading: !0
                    }), i.showLoading(t.data.isEdit ? "保存中..." : "提交中..."), e.prev = 2, o = t.data, 
                    r = o.form, c = o.squads, u = o.isEdit, l = o.editId, d = [], m = {}, c.forEach(function(e) {
                        e.slots.forEach(function(t) {
                            t.class && (d.push({
                                class: t.class,
                                spec: t.spec,
                                squad: e.id
                            }), m[t.class] = (m[t.class] || 0) + 1);
                        });
                    }), f = "".concat(r.start_date.replace(/\//g, "-"), " ").concat(r.start_time, ":00"), 
                    p = Object.entries(m).map(function(e) {
                        var t = a(e, 2);
                        return {
                            class: t[0],
                            count: t[1]
                        };
                    }), h = {
                        title: r.title,
                        dungeon: r.dungeon,
                        dungeon_code: r.dungeon_code,
                        difficulty: r.difficulty,
                        start_time: f,
                        loot_type: r.loot_type,
                        description: r.description,
                        max_members: r.max_members,
                        requirements: p,
                        squad_requirements: d
                    }, !u) {
                        e.next = 18;
                        break;
                    }
                    return e.next = 13, n.activity.update(l, h);

                  case 13:
                    i.hideLoading(), i.showSuccess("保存成功"), setTimeout(function() {
                        return wx.navigateBack();
                    }, 1500), e.next = 23;
                    break;

                  case 18:
                    return e.next = 20, n.activity.create(h);

                  case 20:
                    i.hideLoading(), i.showSuccess("提交成功，等待审核"), setTimeout(function() {
                        return wx.navigateBack();
                    }, 1500);

                  case 23:
                    e.next = 31;
                    break;

                  case 25:
                    e.prev = 25, e.t0 = e.catch(2), i.hideLoading(), t.setData({
                        loading: !1
                    }), i.showError(t.data.isEdit ? "保存失败，请重试" : "提交失败，请重试"), console.error(isEdit ? "更新活动失败:" : "创建活动失败:", e.t0);

                  case 31:
                  case "end":
                    return e.stop();
                }
            }, s, null, [ [ 2, 25 ] ]);
        }))();
    },
    onCancelSubmit: function() {
        this.setData({
            showSubmitModal: !1
        });
    },
    onReset: function() {
        var e = this;
        i.showConfirm("提示", "确定要清空所有填写的内容吗？").then(function(t) {
            if (t) {
                var a = new Date(), s = "".concat(a.getFullYear(), "/").concat(String(a.getMonth() + 1).padStart(2, "0"), "/").concat(String(a.getDate()).padStart(2, "0"));
                e.setData({
                    form: {
                        title: "",
                        dungeon: "",
                        dungeon_code: "",
                        difficulty: "英雄",
                        start_date: s,
                        start_time: "19:00:00",
                        loot_type: "roll",
                        description: "",
                        max_members: 0,
                        requirements: []
                    },
                    squads: r(40)
                });
            }
        });
    }
});