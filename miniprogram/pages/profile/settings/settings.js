var t = require("../../utils/util");

Page({
    data: {
        cacheSize: "计算中..."
    },
    onLoad: function() {
        this.calcCacheSize();
    },
    calcCacheSize: function() {
        try {
            var e = wx.getStorageInfoSync();
            var a = e.currentSize;
            var n = a < 1024 ? a + " KB" : (a / 1024).toFixed(2) + " MB";
            this.setData({ cacheSize: n });
        } catch (e) {
            this.setData({ cacheSize: "未知" });
        }
    },
    onClearCache: function() {
        var e = this;
        t.showConfirm("提示", "确定要清除所有缓存数据吗？这将退出登录。").then(function(a) {
            a && (wx.clearStorageSync(), t.showSuccess("缓存已清除"), setTimeout(function() {
                wx.reLaunch({ url: "/pages/auth/login" });
            }, 1500));
        });
    },
    onFeedback: function() {
        wx.showModal({
            title: "意见反馈",
            content: "请通过QQ群 547239697 提交反馈",
            showCancel: false,
            confirmText: "复制QQ号",
            success: function(e) {
                e.confirm && wx.setClipboardData({
                    data: "547239697",
                    success: function() {
                        wx.showToast({ title: "QQ号已复制", icon: "success" });
                    }
                });
            }
        });
    },
    goBack: function() {
        wx.navigateBack();
    }
});
