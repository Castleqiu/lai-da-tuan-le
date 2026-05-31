if (!Object.entries) { Object.entries = function(t) { return Object.keys(t).map(function(e) { return [e, t[e]]; }); }; }

var e = require("../../@babel/runtime/helpers/slicedToArray"), t = require("../../@babel/runtime/helpers/toConsumableArray"), a = require("../../@babel/runtime/helpers/regeneratorRuntime"), r = require("../../@babel/runtime/helpers/createForOfIteratorHelper"), n = require("../../@babel/runtime/helpers/asyncToGenerator"), c = require("../../utils/api"), s = require("../../utils/util");

var ROLE_MAP = {坦克:["防护","鲜血","酒仙","守护","复仇"],治疗:["神圣","戒律","恢复","织雾","恩护"],近战:["武器","狂暴","惩戒","冰霜","邪恶","奇袭","狂徒","敏锐","踏风","浩劫","野性","增强"],远程:["兽王","射击","生存","奥术","火焰","冰霜","痛苦","恶魔","毁灭","暗影","平衡","元素","湮灭","增辉","噬灭"]};

Page({
    data: {
        activityId: null,
        activity: null,
        loading: !0,
        showJoinModal: !1,
        selectedCharacter: null,
        myCharacters: []
    },
    onLoad: function(e) {
        var t = e.id;
        if (!t) return wx.showToast({
            title: "活动ID不能为空",
            icon: "none"
        }), void wx.navigateBack();
        this.setData({
            activityId: t
        }), this.loadData();
    },
    onShow: function() {
        this.data.activityId && this.loadData();
    },
    loadData: function() {
        var e = this;
        return n(a().mark(function t() {
            var n, s, i, o, u, l, d, h, f, p, v, m, g, b, w, x, y;
            return a().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if ((n = e.data.activityId) && "undefined" !== n) {
                        t.next = 5;
                        break;
                    }
                    return console.error("活动ID无效:", n), e.setData({
                        loading: !1
                    }), t.abrupt("return");

                  case 5:
                    return e.setData({
                        loading: !0
                    }), t.prev = 6, t.next = 9, c.activity.getDetail(n);

                  case 9:
                    if (s = t.sent, (i = s.squad_requirements || []).length > 0) {
                        for (var R = 0; R < i.length; R++) {
                            var A = i[R], B = A.class || A.name || "", C = A.spec || A.specialization || A.talent || "", D = "", E = !1, F = !1;
                            if ("坦克" === B || "治疗" === B || "近战" === B || "远程" === B) {
                                E = !0;
                                var G = {
                                    坦克: "/images/class/role-tank.png",
                                    治疗: "/images/class/role-heal.png",
                                    近战: "/images/class/role-melee.png",
                                    远程: "/images/class/role-ranged.png"
                                };
                                D = G[B] || "";
                            } else if ("占坑" === B) {
                                F = !0;
                                D = "/images/class/role-hold.png";
                            } else if (B && C) {
                                D = "/images/class/".concat(B, "-").concat(C, ".jpg");
                            }
                            i[R] = {
                                class: B,
                                spec: C,
                                icon: D,
                                role: E,
                                hold: F
                            };
                        }
                    } else {
                        i = Array.from({
                            length: 40
                        }, function() {
                            return {
                                class: null,
                                spec: null,
                                icon: null
                            };
                        }), o = s.requirements || s.class_needs || [], u = 0, l = r(o);
                        try {
                            for (l.s(); !(d = l.n()).done; ) for (h = d.value, f = h.count || 1, p = h.class || h.name, 
                            v = h.talent || h.spec, m = 0; m < f && u < 40; m++) i[u] = {
                                class: p,
                                spec: v,
                                icon: h.icon || (p && v ? "/images/class/".concat(p, "-").concat(v, ".jpg") : "")
                            }, u++;
                        } catch (e) {
                            console.error("处理小队信息失败:", e);
                            l.e(e);
                        } finally {
                            l.f();
                        }
                    }
                    for (var H = s.max_members || 40, I = Math.ceil(H / 5), g = [], b = 0; b < I; b++) w = 5 * b, x = i.slice(w, w + 5), y = x.filter(function(e) {
                        return e && (e.class || e.specialization);
                    }).length, g.push({
                        id: b + 1,
                        name: "小队".concat(b + 1),
                        filledCount: y,
                        slots: x
                    });
                    s.squads = g;
                    var sqAssignments = s.squad_assignments || [];
                    var sqAssignMap = {};
                    sqAssignments.forEach(function(a) {
                        var sk = (a.squad || 1) - 1;
                        var slk = a.slot || 0;
                        sqAssignMap[sk + '-' + slk] = a;
                    });
                    var hasAllAssigned = true;
                    g.forEach(function(squad, squadIdx) {
                        squad.slots.forEach(function(slot, slotIdx) {
                            var key = squadIdx + '-' + slotIdx;
                            var assign = sqAssignMap[key];
                            if (assign) {
                                slot.assigned = true;
                                slot.assignedMember = assign;
                            } else {
                                slot.assigned = false;
                                hasAllAssigned = false;
                            }
                        });
                    });
                    s.assignedCount = sqAssignments.length, s.hasAllAssigned = hasAllAssigned, s.members && s.members.length > 0 && (s.members = e.preprocessMembers(s.members), s.members = e.sortMembers(s.members, s.squad_requirements || s.requirements || [])), 
                    e.setData({
                        activity: s,
                        loading: !1,
                        isSquadMode: !1,
                        showMemberPicker: !1,
                        pickingSlot: null
                    }), t.next = 23;
                    break;

                  case 19:
                    t.prev = 19, t.t0 = t.catch(6), console.error("加载活动详情失败:", t.t0), e.setData({
                        loading: !1
                    });

                  case 23:
                  case "end":
                    return t.stop();
                }
            }, t, null, [ [ 6, 19 ] ]);
        }))();
    },
    getClassIcon: function(e) {
        return "/images/class/".concat(e, ".png");
    },
    getSpecIcon: function(e, t) {
        return "/images/class/".concat(e, "-").concat(t, ".jpg");
    },
    sortMembers: function(e, a) {
        if (!a || 0 === a.length) return e;
        var r = new Set(), n = new Set();
        return a.forEach(function(e) {
            var t = e.class || e.name || "", a = e.spec || e.specialization || e.talent || "";
            t && n.add(t), t && a && r.add("".concat(t, "-").concat(a));
        }), t(e).sort(function(e, t) {
            var a = e.character || {}, c = t.character || {}, s = a.talent_name || a.spec || "", i = c.talent_name || c.spec || "", o = a.class_name || a.class || "", u = c.class_name || c.class || "", l = r.has("".concat(o, "-").concat(s)) ? 2 : n.has(o) ? 1 : 0;
            return (r.has("".concat(u, "-").concat(i)) ? 2 : n.has(u) ? 1 : 0) - l;
        });
    },
    preprocessMembers: function(e) {
        return e.map(function(m) {
            var c = m.character || {};
            // 专精字段：全量回退链
            var t = c.talent_name || c.spec || c.specialization || c.talent
                 || m.talent_name || m.spec || m.specialization || m.talent || '';
            var cn = c.class_name || c.class || m.class_name || '';
            if (!t) {
                t = '-';
            } else {
                if (Array.isArray(t)) t = t.join('/');
                else t = String(t).split(',').join('/');
                if (cn === '德鲁伊' && t === '恢复') t = '奶德';
                else if (cn === '圣骑士' && t === '神圣') t = '奶骑';
                else if (cn === '牧师' && t === '神圣') t = '神牧';
                else if (cn === '萨满祭司' && t === '恢复') t = '奶萨';
            }
            m._d = {
                name: c.name || c.character_name || (m.user && m.user.nickName) || '未知',
                realm: c.realm || c.server || m.realm || '-',
                il: c.item_level || m.item_level || '-',
                talent: t
            };
            return m;
        });
    },
    onOpenJoinModal: function() {
        var e = this;
        return n(a().mark(function t() {
            var r, n;
            return a().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if (r = e.data.activity) {
                        t.next = 3;
                        break;
                    }
                    return t.abrupt("return");

                  case 3:
                    if (!r.is_registered) {
                        t.next = 6;
                        break;
                    }
                    return s.showError("您已经报名了"), t.abrupt("return");

                  case 6:
                    if (r.canJoin) {
                        t.next = 9;
                        break;
                    }
                    return s.showError("该活动已满员"), t.abrupt("return");

                  case 9:
                    return t.prev = 9, t.next = 12, c.auth.login({ nickName: '微信用户', avatarUrl: '' });

                  case 12:
                    var loginRes = t.sent;
                    if (loginRes && loginRes.token) {
                        getApp().login(loginRes.userInfo, loginRes.token);
                    }

                  case 14:
                    t.next = 17;
                    break;

                  case 15:
                    t.t0 = t.catch(9);
                    console.error("自动登录失败，尝试直接加载角色:", t.t0);

                  case 17:
                    return t.prev = 17, t.next = 20, c.character.getList();

                  case 20:
                    if (0 !== (n = t.sent).length) {
                        t.next = 24;
                        break;
                    }
                    return s.showConfirm("提示", "您还没有绑定角色，是否去绑定？").then(function(e) {
                        e && wx.navigateTo({
                            url: "/pages/character/add"
                        });
                    }), t.abrupt("return");

                  case 24:
                    e.setData({
                        myCharacters: n,
                        selectedCharacter: n.find(function(e) { return e.is_default; }) || n[0],
                        showJoinModal: !0
                    });

                  case 28:
                    t.next = 34;
                    break;

                  case 30:
                    t.prev = 30, t.t0 = t.catch(17), console.error("加载角色失败:", t.t0), "Token expired" !== t.t0.message && s.showError("加载角色失败，请重试");

                  case 34:
                  case "end":
                    return t.stop();
                }
            }, t, null, [ [ 9, 15 ], [ 17, 30 ] ]);
        }))();
    },
    onConfirmJoinDirect: function() {
        var e = this;
        return n(a().mark(function t() {
            var r;
            return a().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if (r = e.data.selectedCharacter) {
                        t.next = 4;
                        break;
                    }
                    return s.showError("请选择角色"), t.abrupt("return");

                  case 4:
                    return s.showLoading("报名中..."), t.prev = 5, t.next = 8, c.activity.join(e.data.activityId, {
                        character_id: r.id || r._id
                    });

                  case 8:
                    s.hideLoading(), s.showSuccess("报名成功"), e.loadData(), t.next = 19;
                    break;

                  case 14:
                    t.prev = 14, t.t0 = t.catch(5), s.hideLoading(), s.showError("报名失败"), console.error("报名失败:", t.t0);

                  case 19:
                  case "end":
                    return t.stop();
                }
            }, t, null, [ [ 5, 14 ] ]);
        }))();
    },
    onCloseJoinModal: function() {
        this.setData({
            showJoinModal: !1
        });
    },
    onSelectCharacter: function(e) {
        var t = e.currentTarget.dataset.id, a = this.data.myCharacters.find(function(e) {
            return e.id === t || e._id === t;
        });
        this.setData({
            selectedCharacter: a
        });
    },
    onConfirmJoin: function() {
        var e = this;
        return n(a().mark(function t() {
            var r;
            return a().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if (r = e.data.selectedCharacter) {
                        t.next = 4;
                        break;
                    }
                    return s.showError("请选择角色"), t.abrupt("return");

                  case 4:
                    return s.showLoading("报名中..."), t.prev = 5, t.next = 8, c.activity.join(e.data.activityId, {
                        character_id: r.id || r._id
                    });

                  case 8:
                    s.hideLoading(), e.setData({
                        showJoinModal: !1
                    }), s.showSuccess("报名成功"), e.loadData(), t.next = 19;
                    break;

                  case 14:
                    t.prev = 14, t.t0 = t.catch(5), s.hideLoading(), s.showError("报名失败"), console.error("报名失败:", t.t0);

                  case 19:
                  case "end":
                    return t.stop();
                }
            }, t, null, [ [ 5, 14 ] ]);
        }))();
    },
    onCancelJoin: function() {
        var e = this;
        return n(a().mark(function t() {
            return a().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return t.next = 2, s.showConfirm("提示", "确定要取消报名吗？");

                  case 2:
                    if (t.sent) {
                        t.next = 5;
                        break;
                    }
                    return t.abrupt("return");

                  case 5:
                    return s.showLoading("取消中..."), t.prev = 6, t.next = 9, c.activity.cancelJoin(e.data.activityId);

                  case 9:
                    s.hideLoading(), s.showSuccess("已取消报名"), e.loadData(), t.next = 18;
                    break;

                  case 14:
                    t.prev = 14, t.t0 = t.catch(6), s.hideLoading(), console.error("取消报名失败:", t.t0);

                  case 18:
                  case "end":
                    return t.stop();
                }
            }, t, null, [ [ 6, 14 ] ]);
        }))();
    },
    onEditActivity: function() {
        wx.navigateTo({
            url: "/pages/activity/create?id=".concat(this.data.activityId)
        });
    },
    onNotifyMembers: function() {
        var e = this;
        return n(a().mark(function t() {
            var r, i;
            return a().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    if ((r = e.data.activity) && r.isLeader) {
                        t.next = 4;
                        break;
                    }
                    return s.showError("无权限"), t.abrupt("return");

                  case 4:
                    if (0 !== (i = r.members && r.members.length || 0)) {
                        t.next = 8;
                        break;
                    }
                    return s.showError("暂无团员可通知"), t.abrupt("return");

                  case 8:
                    wx.showModal({
                        title: "通知团员",
                        content: "将向 ".concat(i, " 位团员发送站内通知，确定发送？"),
                        confirmText: "发送",
                        cancelText: "取消",
                        success: function() {
                            var t = n(a().mark(function t(n) {
                                var i;
                                return a().wrap(function(t) {
                                    for (;;) switch (t.prev = t.next) {
                                      case 0:
                                        if (!n.confirm) {
                                            t.next = 14;
                                            break;
                                        }
                                        return s.showLoading("发送中..."), t.prev = 2, t.next = 5, c.notification.notifyMembers(e.data.activityId, "团长通知", "「".concat(r.name || r.title, "」有新的消息，请查看活动详情"));

                                      case 5:
                                        i = t.sent, s.hideLoading(), s.showSuccess("已通知 ".concat(i.sentCount, " 人")), t.next = 14;
                                        break;

                                      case 10:
                                        t.prev = 10, t.t0 = t.catch(2), s.hideLoading(), s.showError(t.t0.message || "发送失败");

                                      case 14:
                                      case "end":
                                        return t.stop();
                                    }
                                }, t, null, [ [ 2, 10 ] ]);
                            }));
                            return function(e) {
                                return t.apply(this, arguments);
                            };
                        }()
                    });

                  case 9:
                  case "end":
                    return t.stop();
                }
            }, t);
        }))();
    },
    onRemoveSlot: function(t) {
        var r = this;
        return n(a().mark(function n() {
            var i, o, u, l, slot, isSqMode, newAssignments;
            return a().wrap(function(a) {
                for (;;) switch (a.prev = a.next) {
                  case 0:
                    i = t.currentTarget.dataset, o = parseInt(i.squad), u = parseInt(i.slot),
                    l = r.data.activity, slot = l.squads[o].slots[u];
                    if (!slot.assignedMember) {
                        s.showError("该位置尚未排团");
                        return a.abrupt("return");
                    }
                    isSqMode = r.data.isSquadMode;
                    if (isSqMode) {
                        // 排团模式 → 只更新本地 tempAssignments
                        newAssignments = (r.data.tempAssignments || []).filter(function(asg) {
                            return !((asg.squad || 1) - 1 === o && (asg.slot || 0) === u);
                        });
                        slot.assigned = false;
                        slot.assignedMember = null;
                        r.setData({ tempAssignments: newAssignments, activity: JSON.parse(JSON.stringify(l)) });
                        wx.showToast({ title: "已取消排团", icon: "success", duration: 1200 });
                        return a.abrupt("return");
                    }
                    // 非排团模式 → 调云函数保存
                    newAssignments = (l.squad_assignments || []).filter(function(asg) {
                        return !((asg.squad || 1) - 1 === o && (asg.slot || 0) === u);
                    });
                    s.showLoading("取消中..."), a.prev = 2, a.next = 5;
                    return c.activity.update(r.data.activityId, {
                        squad_assignments: newAssignments
                    });

                  case 5:
                    s.hideLoading(), s.showSuccess("已取消排团"), r.loadData(), a.next = 9;
                    break;

                  case 7:
                    a.prev = 7, a.t0 = a.catch(2), s.hideLoading(), s.showError("操作失败"), console.error("取消排团失败:", a.t0);

                  case 9:
                  case "end":
                    return a.stop();
                }
            }, n, null, [ [ 2, 7 ] ]);
        }))();
    },
    onCancelActivity: function() {
        var e = this;
        return n(a().mark(function t() {
            return a().wrap(function(t) {
                for (;;) switch (t.prev = t.next) {
                  case 0:
                    return t.next = 2, s.showConfirm("提示", "确定要取消该活动吗？此操作不可恢复");

                  case 2:
                    if (t.sent) {
                        t.next = 5;
                        break;
                    }
                    return t.abrupt("return");

                  case 5:
                    return s.showLoading("取消中..."), t.prev = 6, t.next = 9, c.activity.cancel(e.data.activityId);

                  case 9:
                    s.hideLoading(), s.showSuccess("活动已取消"), setTimeout(function() {
                        return wx.navigateBack();
                    }, 1500), t.next = 18;
                    break;

                  case 14:
                    t.prev = 14, t.t0 = t.catch(6), s.hideLoading(), console.error("取消活动失败:", t.t0);

                  case 18:
                  case "end":
                    return t.stop();
                }
            }, t, null, [ [ 6, 14 ] ]);
        }))();
    },
    onShareAppMessage: function() {
        var e = this.data.activity;
        return {
            title: "".concat(e.name || e.title, " - ").concat(e.dungeon || e.raid_name),
            path: "/pages/activity/detail?id=".concat(e.id),
            imageUrl: "/images/share.png"
        };
    },
    onEnterSquadMode: function() {
        var activity = this.data.activity;
        var assignments = activity.squad_assignments || [];
        this.setData({
            isSquadMode: !0,
            tempAssignments: JSON.parse(JSON.stringify(assignments)),
            showMemberPicker: !1,
            pickingSlot: null
        });
    },
    onCancelSquadMode: function() {
        var activity = this.data.activity;
        var squads = activity.squads;
        var assignments = activity.squad_assignments || [];
        var assignmentMap = {};
        assignments.forEach(function(a) {
            var sk = (a.squad || 1) - 1;
            var slk = a.slot || 0;
            assignmentMap[sk + '-' + slk] = a;
        });
        squads.forEach(function(squad, squadIdx) {
            squad.slots.forEach(function(slot, slotIdx) {
                var key = squadIdx + '-' + slotIdx;
                var assign = assignmentMap[key];
                if (assign) {
                    slot.assigned = true;
                    slot.assignedMember = assign;
                } else {
                    slot.assigned = false;
                    slot.assignedMember = null;
                }
            });
        });
        this.setData({
            isSquadMode: !1,
            showMemberPicker: !1,
            pickingSlot: null,
            activity: activity
        });
    },
    onSlotAssignTap: function(e) {
        var dataset = e.currentTarget.dataset;
        var squadIdx = parseInt(dataset.squad);
        var slotIdx = parseInt(dataset.slot);
        var activity = this.data.activity;
        var squads = activity.squads;
        var slot = squads[squadIdx].slots[slotIdx];
        var members = activity.members || [];
        var tempAssignments = this.data.tempAssignments || [];
        var usedMemberIds = {};
        tempAssignments.forEach(function(a) {
            if (a.user_id) usedMemberIds[a.user_id] = true;
        });
        var label = slot.class + (slot.spec ? '-' + slot.spec : '');
        var matchingMembers = [];
        members.forEach(function(m) {
            var char = m.character || {};
            var talentRaw = char.talent_name || '';
            var className = char.class_name || '';
            // 拆分多专精：兼容逗号分隔和斜杠分隔
            var talents = talentRaw ? String(talentRaw).split(/[,，/]/).map(function(s) { return s.trim(); }).filter(Boolean) : [];
            var match = false;
            if (slot.hold) {
                match = true;
            } else if (slot.role) {
                var roleList = ROLE_MAP[slot.class] || [];
                match = talents.some(function(t) { return roleList.indexOf(t) >= 0; });
            } else {
                match = className === slot.class && talents.indexOf(slot.spec) >= 0;
            }
            if (match) {
                var isUsed = usedMemberIds[m.user_id] && !(slot.assignedMember && slot.assignedMember.user_id === m.user_id);
                var selected = !!(slot.assignedMember && slot.assignedMember.user_id === m.user_id);
                matchingMembers.push(Object.assign({}, m, { disabled: isUsed, selected: selected }));
            }
        });
        this.setData({
            showMemberPicker: !0,
            pickingSlot: { squadIdx: squadIdx, slotIdx: slotIdx, label: label, canHold: slot.hold },
            availableMembers: matchingMembers
        });
    },
    onCloseMemberPicker: function() {
        this.setData({
            showMemberPicker: !1,
            pickingSlot: null
        });
    },
    onSelectMemberForSlot: function(e) {
        var index = parseInt(e.currentTarget.dataset.index);
        var member = this.data.availableMembers[index];
        if (!member || member.disabled) return;
        var pickingSlot = this.data.pickingSlot;
        var squadIdx = pickingSlot.squadIdx;
        var slotIdx = pickingSlot.slotIdx;
        var activity = this.data.activity;
        var squads = activity.squads;
        var slot = squads[squadIdx].slots[slotIdx];
        var tempAssignments = this.data.tempAssignments || [];
        tempAssignments = tempAssignments.filter(function(a) {
            return !((a.squad || 1) - 1 === squadIdx && (a.slot || 0) === slotIdx);
        });
        tempAssignments.push({
            squad: squadIdx + 1,
            slot: slotIdx,
            user_id: member.user_id,
            character_id: member.character_id || (member.character && member.character._id) || '',
            character_name: (member.character && (member.character.name || member.character.character_name)) || (member.user && member.user.nickName) || '未知'
        });
        slot.assigned = true;
        slot.assignedMember = {
            user_id: member.user_id,
            character_name: (member.character && (member.character.name || member.character.character_name)) || (member.user && member.user.nickName) || '未知'
        };
        this.setData({
            tempAssignments: tempAssignments,
            activity: activity,
            showMemberPicker: !1,
            pickingSlot: null
        });
        wx.showToast({ title: '已分配', icon: 'success', duration: 1200 });
    },
    onSelectHoldForSlot: function() {
        var pickingSlot = this.data.pickingSlot;
        var squadIdx = pickingSlot.squadIdx;
        var slotIdx = pickingSlot.slotIdx;
        var activity = this.data.activity;
        var squads = activity.squads;
        var slot = squads[squadIdx].slots[slotIdx];
        var tempAssignments = this.data.tempAssignments || [];
        tempAssignments = tempAssignments.filter(function(a) {
            return !((a.squad || 1) - 1 === squadIdx && (a.slot || 0) === slotIdx);
        });
        tempAssignments.push({
            squad: squadIdx + 1,
            slot: slotIdx,
            hold: true
        });
        slot.assigned = true;
        slot.assignedMember = { hold: true };
        this.setData({
            tempAssignments: tempAssignments,
            activity: activity,
            showMemberPicker: !1,
            pickingSlot: null
        });
        wx.showToast({ title: '已占坑', icon: 'success', duration: 1200 });
    },
    onConfirmSquadMode: function() {
        var that = this;
        var activity = this.data.activity;
        var tempAssignments = this.data.tempAssignments || [];
        s.showLoading('保存中...');
        c.activity.update(activity.id, {
            squad_assignments: tempAssignments
        }).then(function() {
            s.hideLoading();
            s.showSuccess('排团成功');
            that.setData({
                isSquadMode: !1,
                showMemberPicker: !1,
                pickingSlot: null
            });
            that.loadData();
        }).catch(function(err) {
            s.hideLoading();
            s.showError('保存失败');
            console.error('排团保存失败:', err);
        });
    }
});