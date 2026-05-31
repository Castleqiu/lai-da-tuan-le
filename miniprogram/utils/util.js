var t = function(t) {
    var n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "YYYY-MM-DD HH:mm";
    if (!t) return "";
    var e = new Date(t), o = e.getFullYear(), r = String(e.getMonth() + 1).padStart(2, "0"), a = String(e.getDate()).padStart(2, "0"), c = String(e.getHours()).padStart(2, "0"), i = String(e.getMinutes()).padStart(2, "0"), u = String(e.getSeconds()).padStart(2, "0");
    return n.replace("YYYY", o).replace("MM", r).replace("DD", a).replace("HH", c).replace("mm", i).replace("ss", u);
}, n = function() {
    var t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "操作成功", n = arguments.length > 1 ? arguments[1] : void 0;
    wx.showToast({
        title: t,
        icon: "success",
        duration: 1500,
        success: n
    });
}, e = function() {
    var t = getCurrentPages();
    return t[t.length - 1];
}, o = {
    set: function(t, n) {
        wx.setStorageSync(t, n);
    },
    get: function(t) {
        var n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : null;
        return wx.getStorageSync(t) || n;
    },
    remove: function(t) {
        wx.removeStorageSync(t);
    },
    clear: function() {
        wx.clearStorageSync();
    }
};

module.exports = {
    formatDate: t,
    formatRelativeTime: function(n) {
        if (!n) return "";
        var e = new Date() - new Date(n), o = 864e5;
        return e < 6e4 ? "刚刚" : e < 36e5 ? "".concat(Math.floor(e / 6e4), "分钟前") : e < o ? "".concat(Math.floor(e / 36e5), "小时前") : e < 7 * o ? "".concat(Math.floor(e / o), "天前") : t(n, "MM-DD");
    },
    formatCountdown: function(t) {
        var n = Math.floor(t / 3600), e = Math.floor(t % 3600 / 60), o = t % 60;
        return n > 0 ? "".concat(n, "小时").concat(e, "分") : e > 0 ? "".concat(e, "分").concat(o, "秒") : "".concat(o, "秒");
    },
    debounce: function(t) {
        var n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 300, e = null;
        return function() {
            for (var o = this, r = arguments.length, a = new Array(r), c = 0; c < r; c++) a[c] = arguments[c];
            e && clearTimeout(e), e = setTimeout(function() {
                t.apply(o, a);
            }, n);
        };
    },
    throttle: function(t) {
        var n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 300, e = 0;
        return function() {
            var o = Date.now();
            if (o - e >= n) {
                e = o;
                for (var r = arguments.length, a = new Array(r), c = 0; c < r; c++) a[c] = arguments[c];
                t.apply(this, a);
            }
        };
    },
    showLoading: function() {
        var t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "加载中...", n = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1];
        wx.showLoading({
            title: t,
            mask: n
        });
    },
    hideLoading: function() {
        wx.hideLoading();
    },
    showSuccess: n,
    showError: function() {
        var t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "操作失败";
        wx.showToast({
            title: t,
            icon: "error",
            duration: 2e3
        });
    },
    showConfirm: function() {
        var t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "提示", n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "";
        return new Promise(function(e) {
            wx.showModal({
                title: t,
                content: n,
                success: function(t) {
                    e(t.confirm);
                }
            });
        });
    },
    copyText: function(t) {
        wx.setClipboardData({
            data: t,
            success: function() {
                n("已复制");
            }
        });
    },
    makePhoneCall: function(t) {
        wx.makePhoneCall({
            phoneNumber: t
        });
    },
    getCurrentPage: e,
    getCurrentPagePath: function() {
        var t = e();
        if (!t) return "";
        var n = t.options, o = Object.keys(n).map(function(t) {
            return "".concat(t, "=").concat(n[t]);
        }).join("&");
        return o ? "/".concat(t.route, "?").concat(o) : "/".concat(t.route);
    },
    storage: o
};