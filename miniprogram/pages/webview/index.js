Page({
    data: {
        url: ""
    },
    onLoad: function(t) {
        if (t.url) {
            this.setData({ url: decodeURIComponent(t.url) });
        } else {
            wx.showToast({ title: "缺少链接", icon: "none" });
            setTimeout(function() { wx.navigateBack(); }, 1500);
        }
    }
});
