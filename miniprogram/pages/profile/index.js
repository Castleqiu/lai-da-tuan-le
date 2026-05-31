var e = require("../../@babel/runtime/helpers/regeneratorRuntime"), t = require("../../@babel/runtime/helpers/asyncToGenerator"), a = require("../../utils/api");

require("../../utils/util");

Page({
    data: {
        userInfo: {},
        stats: {
            joined: 0,
            created: 0,
            characters: 0
        },
        unreadCount: 0,
        isAdmin: !1,
        showServiceModal: !1
    },
    onLoad: function() {
        this.loadData();
    },
    onShow: function() {
        var e = this;
        this.loadData(), setTimeout(function() {
            return e.loadUnreadCount();
        }, 500);
    },
    loadData: function() {
        var o = this;
        return t(e().mark(function t() {
            var n;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    return e.prev = 0, e.next = 3, a.user.getProfile();

                  case 3:
                    n = e.sent, console.log("[Profile] userInfo:", n), o.setData({
                        userInfo: n,
                        isAdmin: n.is_admin || !1,
                        stats: n.stats || {
                            joined: 0,
                            created: 0,
                            characters: 0
                        }
                    }), e.next = 12;
                    break;

                  case 8:
                    e.prev = 8, e.t0 = e.catch(0), console.error("获取用户信息失败", e.t0), wx.showToast({
                        title: "获取用户信息失败，请下拉刷新",
                        icon: "none"
                    });

                  case 12:
                  case "end":
                    return e.stop();
                }
            }, t, null, [ [ 0, 8 ] ]);
        }))();
    },
    goToAdmin: function() {
        wx.navigateTo({
            url: "/pages/admin/dashboard"
        });
    },
    loadUnreadCount: function() {
        var count = getApp().globalData.unreadCount || 0;
        this.setData({ unreadCount: count });
        var tabBar = this.getTabBar();
        tabBar && tabBar.setData({ unreadCount: count });
    },
    goToCharacters: function() {
        wx.navigateTo({
            url: "/pages/character/list"
        });
    },
    goToMyActivities: function() {
        wx.navigateTo({
            url: "/pages/profile/activities"
        });
    },
    goToMyCreated: function() {
        wx.navigateTo({
            url: "/pages/profile/activities?tab=1"
        });
    },
    goToMessages: function() {
        wx.switchTab({
            url: "/pages/profile/messages"
        });
    },
    goToLogin: function() {
        wx.navigateTo({
            url: "/pages/auth/login"
        });
    },
    goToSettings: function() {
        wx.navigateTo({
            url: "/pages/profile/settings/settings"
        });
    },
    goToHelp: function() {
        wx.navigateTo({
            url: "/pages/profile/help/help"
        });
    },
    goToAbout: function() {
        wx.navigateTo({
            url: "/pages/profile/about/about"
        });
    },
    contactService: function() {
        this.setData({
            showServiceModal: !0
        });
    },
    closeServiceModal: function() {
        this.setData({
            showServiceModal: !1
        });
    },
    preventClose: function() {},
    copyQQ: function() {
        var e = this;
        wx.setClipboardData({
            data: "547239697",
            success: function() {
                wx.showToast({
                    title: "QQ号已复制",
                    icon: "success"
                }), e.setData({
                    showServiceModal: !1
                });
            },
            fail: function() {
                wx.showToast({
                    title: "复制失败",
                    icon: "none"
                });
            }
        });
    },
    logout: function() {
        wx.showModal({
            title: "确认退出",
            content: "确定要退出登录吗？",
            success: function(e) {
                e.confirm && (wx.removeStorageSync("token"), wx.removeStorageSync("userInfo"), wx.reLaunch({
                    url: "/pages/auth/login"
                }));
            }
        });
    },
    onChooseAvatar: function(e) {
        var url = e.detail.avatarUrl;
        if (!url) return;
        var userInfo = this.data.userInfo;
        userInfo.avatarUrl = url;
        this.setData({ userInfo: userInfo });
        wx.setStorageSync("userInfo", userInfo);
        getApp().globalData.userInfo = userInfo;
        try {
            a.user.updateProfile({ avatarUrl: url });
        } catch (err) {}
    },
    onNicknameBlur: function(e) {
        var name = e.detail.value;
        if (!name) return;
        this.saveNickname(name);
    },
    onNicknameChange: function(e) {
        var name = e.detail.value;
        if (!name) return;
        this.saveNickname(name);
    },
    saveNickname: function(name) {
        var userInfo = this.data.userInfo;
        userInfo.nickName = name;
        this.setData({ userInfo: userInfo });
        wx.setStorageSync("userInfo", userInfo);
        getApp().globalData.userInfo = userInfo;
        try { a.user.updateProfile({ nickName: name }); } catch (err) {}
    }
});