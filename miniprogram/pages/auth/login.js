var e = require("../../@babel/runtime/helpers/regeneratorRuntime"), r = require("../../@babel/runtime/helpers/asyncToGenerator"), t = require("../../utils/api"), n = require("../../utils/util"), o = require("../../utils/request");

Page({
    data: {
        loading: !1,
        agreed: !1
    },
    onLoad: function(e) {
        wx.getStorageSync("token") && wx.navigateBack();
    },
    onWechatLogin: function() {
        var a = this;
        return r(e().mark(function r() {
            var s, i, u;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if (!a.data.agreed) {
                        return n.showError("请先阅读并同意用户协议和隐私政策"), e.abrupt("return");
                    }
                    if (a.data.loading) {
                        return e.abrupt("return");
                    }
                    a.setData({ loading: !0 }), n.showLoading("登录中..."), e.prev = 2, e.next = 5;
                    return wx.login();

                  case 5:
                    s = e.sent, i = s.code;
                    if (i) {
                        e.next = 11;
                    } else {
                        n.hideLoading(), a.setData({ loading: !1 }), n.showError("登录失败，请重试");
                        return e.abrupt("return");
                    }
                    return t.auth.login({ code: i, nickName: '微信用户', avatarUrl: '' });

                  case 11:
                    u = e.sent, wx.setStorageSync("token", u.token), wx.setStorageSync("userInfo", u.userInfo), 
                    o._navigating = !1, getApp().globalData.isLogin = !0, getApp().globalData.token = u.token, 
                    getApp().globalData.userInfo = u.userInfo, n.hideLoading(), n.showSuccess("登录成功"), 
                    setTimeout(function() {
                        getCurrentPages().length > 1 ? wx.navigateBack() : wx.switchTab({
                            url: "/pages/index/index"
                        });
                    }, 1500), e.next = 13;
                    break;

                  case 7:
                    e.prev = 7, e.t0 = e.catch(2), n.hideLoading(), a.setData({ loading: !1 }), 
                    n.showError("登录失败，请重试"), console.error("登录失败:", e.t0);

                  case 13:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 2, 7 ] ]);
        }))();
    },
    onGetPhoneNumber: function(t) {
        return r(e().mark(function r() {
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    if ("getPhoneNumber:ok" === t.detail.errMsg) {
                        e.next = 2;
                        break;
                    }
                    return e.abrupt("return");

                  case 2:
                    console.log("获取手机号:", t.detail);

                  case 3:
                  case "end":
                    return e.stop();
                }
            }, r);
        }))();
    },
    onToggleAgree: function() {
        this.setData({ agreed: !this.data.agreed });
    },
    onUserAgreement: function() {
        wx.navigateTo({
            url: "/pages/webview/index?url=" + encodeURIComponent("https://www.wowraid.com/agreement")
        });
    },
    onPrivacyPolicy: function() {
        wx.navigateTo({
            url: "/pages/webview/index?url=" + encodeURIComponent("https://www.wowraid.com/privacy")
        });
    }
});