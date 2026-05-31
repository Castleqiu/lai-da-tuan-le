App({
    onLaunch: function() {
        wx.cloud ? wx.cloud.init({
            env: "cloud1-d9gien8nqf858d932",
            traceUser: !0
        }) : console.error("请使用 2.2.3 或以上的基础库以使用云能力"), this.checkLoginStatus();
    },
    globalData: {
        userInfo: null,
        isLoggedIn: !1,
        unreadCount: 0
    },
    checkLoginStatus: function() {
        var t = wx.getStorageSync("userInfo"), o = wx.getStorageSync("token");
        t && o && (this.globalData.userInfo = t, this.globalData.isLoggedIn = !0, this.globalData.token = o);
    },
    login: function(t, o) {
        this.globalData.userInfo = t, this.globalData.isLoggedIn = !0, this.globalData.token = o, 
        wx.setStorageSync("userInfo", t), wx.setStorageSync("token", o);
    },
    logout: function() {
        this.globalData.userInfo = null, this.globalData.isLoggedIn = !1, this.globalData.token = null, 
        wx.removeStorageSync("userInfo"), wx.removeStorageSync("token");
    },
    updateUnreadCount: function(t) {
        this.globalData.unreadCount = t;
    },
    restoreProfile: function() {
        var e = this;
        if (!this.globalData.isLoggedIn || this.globalData._restoring) return;
        this.globalData._restoring = !0;
        var api = require("./utils/api");
        api.user.getProfile().then(function(t) {
            e.globalData.userInfo = t;
            wx.setStorageSync("userInfo", t);
        }).catch(function() {}).finally(function() {
            e.globalData._restoring = !1;
        });
    }
});