module.exports = {
    _navigating: !1,
    handle401: function() {
        if (this._navigating) return;
        this._navigating = !0;
        wx.removeStorageSync("token");
        wx.showToast({ title: "请先登录", icon: "none" });
        setTimeout(function() {
            var pages = getCurrentPages();
            var isLoginPage = pages.length > 0 && pages[pages.length - 1].route === "pages/auth/login";
            if (!isLoginPage) {
                wx.navigateTo({ url: "/pages/auth/login" });
            }
        }, 500);
    },
    callCloudFunction: function o(n, e) {
        var request = this;
        var t = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {}, c = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 1;
        return new Promise(function(a, r) {
            var s = Date.now();
            wx.cloud.callFunction({
                name: n,
                data: {
                    action: e,
                    data: t
                },
                success: function(o) {
                    var t = Date.now() - s;
                    console.log("[云函数] ".concat(n, "/").concat(e, " 成功，耗时").concat(t, "ms")), console.log("[云函数] ".concat(n, "/").concat(e, " 原始返回:"), JSON.stringify(o.result));
                    var c = o.result;
                    0 === c.code ? a(c.data) : 401 === c.code ? (r(new Error("Token expired")), request.handle401()) : (wx.showToast({
                        title: c.message || "请求失败",
                        icon: "none"
                    }), r(new Error(c.message)));
                },
                fail: function(s) {
                    console.error("[云函数] ".concat(n, "/").concat(e, " 失败:"), s), c > 0 && (-501005 === s.errCode || s.errMsg && -1 !== s.errMsg.indexOf("timeout")) ? (console.log("[云函数] ".concat(n, "/").concat(e, " 超时，正在重试...")), 
                    setTimeout(function() {
                        o(n, e, t, c - 1).then(a).catch(r);
                    }, 1e3)) : (wx.showToast({
                        title: "网络请求失败",
                        icon: "none"
                    }), r(s));
                }
            });
        });
    }
};