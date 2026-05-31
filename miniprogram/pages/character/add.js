var e = require("../../@babel/runtime/helpers/regeneratorRuntime"), a = require("../../@babel/runtime/helpers/asyncToGenerator"), t = require("../../utils/api"), s = require("../../utils/util"), n = [ {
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

Page({
    data: {
        isEdit: !1,
        characterId: null,
        form: {
            name: "",
            server: "",
            faction: "alliance",
            class: "",
            spec: "",
            item_level: ""
        },
        classList: n,
        availableSpecs: [],
        loading: !1,
        showClassPicker: !1,
        showSpecPicker: !1
    },
    onLoad: function(e) {
        var a = e.id;
        e.edit && a && (this.setData({
            isEdit: !0,
            characterId: a
        }), this.loadCharacter(a));
    },
    loadCharacter: function(s) {
        var r = this;
        return a(e().mark(function a() {
            var c, i, o;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    return e.prev = 0, e.next = 3, t.character.getList();

                  case 3:
                    c = e.sent, (i = c.find(function(e) {
                        return e.id === parseInt(s);
                    })) && (o = n.find(function(e) {
                        return e.name === i.class_name;
                    }), r.setData({
                        form: {
                            name: i.name,
                            server: i.server,
                            faction: i.faction,
                            class: i.class_name,
                            spec: i.talent_name || "",
                            item_level: i.item_level || ""
                        },
                        availableSpecs: o ? o.specs : []
                    })), e.next = 11;
                    break;

                  case 8:
                    e.prev = 8, e.t0 = e.catch(0), console.error("加载角色失败:", e.t0);

                  case 11:
                  case "end":
                    return e.stop();
                }
            }, a, null, [ [ 0, 8 ] ]);
        }))();
    },
    onNameInput: function(e) {
        this.setData({
            "form.name": e.detail.value
        });
    },
    onServerInput: function(e) {
        this.setData({
            "form.server": e.detail.value
        });
    },
    onSelectFaction: function(e) {
        var a = e.currentTarget.dataset.value;
        this.setData({
            "form.faction": a
        });
    },
    onItemLevelInput: function(e) {
        this.setData({
            "form.item_level": e.detail.value
        });
    },
    onOpenClassPicker: function() {
        this.setData({
            showClassPicker: !0
        });
    },
    onSelectClass: function(e) {
        var a = e.currentTarget.dataset.name, t = n.find(function(e) {
            return e.name === a;
        });
        this.setData({
            "form.class": a,
            "form.spec": "",
            availableSpecs: t ? t.specs : [],
            showClassPicker: !1,
            showSpecPicker: !0
        });
    },
    onCloseClassPicker: function() {
        this.setData({
            showClassPicker: !1
        });
    },
    onSelectSpec: function(e) {
        var a = e.currentTarget.dataset.spec;
        this.setData({
            "form.spec": a,
            showSpecPicker: !1
        });
    },
    onCloseSpecPicker: function() {
        this.setData({
            showSpecPicker: !1
        });
    },
    onChangeClass: function() {
        this.setData({
            showClassPicker: !0
        });
    },
    onOpenSpecPicker: function() {
        var e = this;
        if (this.data.form.class) {
            var a = n.find(function(a) {
                return a.name === e.data.form.class;
            });
            this.setData({
                availableSpecs: a ? a.specs : [],
                showSpecPicker: !0
            });
        }
    },
    getSpecIcon: function(e, a) {
        return "/images/class/".concat(e, "-").concat(a, ".jpg");
    },
    onSubmit: function() {
        var n = this;
        return a(e().mark(function a() {
            var r, c, i, o;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if (r = n.data, c = r.form, i = r.isEdit, o = r.characterId, c.name.trim()) {
                        e.next = 4;
                        break;
                    }
                    return s.showError("请输入角色名"), e.abrupt("return");

                  case 4:
                    if (c.server.trim()) {
                        e.next = 7;
                        break;
                    }
                    return s.showError("请输入区服"), e.abrupt("return");

                  case 7:
                    if (c.class) {
                        e.next = 10;
                        break;
                    }
                    return s.showError("请选择职业"), e.abrupt("return");

                  case 10:
                    if (c.spec) {
                        e.next = 13;
                        break;
                    }
                    return s.showError("请选择专精"), e.abrupt("return");

                  case 13:
                    if (n.setData({
                        loading: !0
                    }), s.showLoading(i ? "保存中..." : "添加中..."), e.prev = 15, !i) {
                        e.next = 21;
                        break;
                    }
                    return e.next = 19, t.character.update(o, {
                        talent_name: c.spec,
                        item_level: c.item_level
                    });

                  case 19:
                    e.next = 23;
                    break;

                  case 21:
                    return e.next = 23, t.character.add({
                        name: c.name,
                        server: c.server,
                        faction: c.faction,
                        class_name: c.class,
                        talent_name: c.spec,
                        item_level: c.item_level
                    });

                  case 23:
                    s.hideLoading(), s.showSuccess(i ? "保存成功" : "添加成功"), setTimeout(function() {
                        return wx.navigateBack();
                    }, 1500), e.next = 33;
                    break;

                  case 28:
                    e.prev = 28, e.t0 = e.catch(15), s.hideLoading(), n.setData({
                        loading: !1
                    }), console.error(i ? "保存失败:" : "添加失败:", e.t0);

                  case 33:
                  case "end":
                    return e.stop();
                }
            }, a, null, [ [ 15, 28 ] ]);
        }))();
    },
    onCancel: function() {
        wx.navigateBack();
    },
    onDelete: function() {
        var n = this;
        return a(e().mark(function r() {
            var c;
            return e().wrap(function(r) {
                for (;;) switch (r.prev = r.next) {
                  case 0:
                    c = n.data.characterId, wx.showModal({
                        title: "确认删除",
                        content: "删除后不可恢复，是否继续？",
                        success: function() {
                            var n = a(e().mark(function a(n) {
                                return e().wrap(function(e) {
                                    for (;;) switch (e.prev = e.next) {
                                      case 0:
                                        if (!n.confirm) {
                                            e.next = 11;
                                            break;
                                        }
                                        return e.prev = 1, e.next = 4, t.character.delete(c);

                                      case 4:
                                        s.showSuccess("删除成功"), setTimeout(function() {
                                            return wx.navigateBack();
                                        }, 1500), e.next = 11;
                                        break;

                                      case 8:
                                        e.prev = 8, e.t0 = e.catch(1), s.showError("删除失败");

                                      case 11:
                                      case "end":
                                        return e.stop();
                                    }
                                }, a, null, [ [ 1, 8 ] ]);
                            }));
                            return function(e) {
                                return n.apply(this, arguments);
                            };
                        }()
                    });

                  case 2:
                  case "end":
                    return r.stop();
                }
            }, r);
        }))();
    }
});