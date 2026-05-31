var e = require("../../@babel/runtime/helpers/regeneratorRuntime"), r = require("../../@babel/runtime/helpers/asyncToGenerator"), t = require("../../utils/api"), a = require("../../utils/util");

Page({
    data: {
        characters: [],
        loading: !0
    },
    onLoad: function() {
        this.loadCharacters();
    },
    onShow: function() {
        this.loadCharacters();
    },
    onPullDownRefresh: function() {
        this.loadCharacters().finally(function() {
            wx.stopPullDownRefresh();
        });
    },
    loadCharacters: function() {
        var a = this;
        return r(e().mark(function r() {
            var n;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    return a.setData({
                        loading: !0
                    }), e.prev = 1, e.next = 4, t.character.getList();

                  case 4:
                    n = e.sent, a.setData({
                        characters: n,
                        loading: !1
                    }), e.next = 12;
                    break;

                  case 8:
                    e.prev = 8, e.t0 = e.catch(1), console.error("加载角色失败:", e.t0), a.setData({
                        loading: !1
                    });

                  case 12:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 1, 8 ] ]);
        }))();
    },
    onAddCharacter: function() {
        wx.navigateTo({
            url: "/pages/character/add"
        });
    },
    onEditCharacter: function(e) {
        var r = e.currentTarget.dataset.id;
        wx.navigateTo({
            url: "/pages/character/add?id=".concat(r, "&edit=true")
        });
    },
    onDeleteCharacter: function(n) {
        var c, o = this, s = n.currentTarget.dataset.id;
        wx.showModal({
            title: "提示",
            content: "确定要删除这个角色吗？",
            confirmColor: "#999",
            success: (c = r(e().mark(function r(n) {
                return e().wrap(function(e) {
                    for (;;) switch (e.prev = e.next) {
                      case 0:
                        if (n.confirm) {
                            e.next = 2;
                            break;
                        }
                        return e.abrupt("return");

                      case 2:
                        return a.showLoading("删除中..."), e.prev = 3, e.next = 6, t.character.delete(s);

                      case 6:
                        a.hideLoading(), a.showSuccess("删除成功"), o.loadCharacters(), e.next = 16;
                        break;

                      case 11:
                        e.prev = 11, e.t0 = e.catch(3), a.hideLoading(), a.showError("删除失败"), console.error("删除角色失败:", e.t0);

                      case 16:
                      case "end":
                        return e.stop();
                    }
                }, r, null, [ [ 3, 11 ] ]);
            })), function(e) {
                return c.apply(this, arguments);
            })
        });
    },
    onSetMain: function(n) {
        var c = this;
        return r(e().mark(function r() {
            var o;
            return e().wrap(function(e) {
                for (;;) switch (e.prev = e.next) {
                  case 0:
                    return o = n.currentTarget.dataset.id, a.showLoading("设置中..."), e.prev = 2, e.next = 5, 
                    t.character.setMain(o);

                  case 5:
                    a.hideLoading(), a.showSuccess("设置成功"), c.loadCharacters(), e.next = 14;
                    break;

                  case 10:
                    e.prev = 10, e.t0 = e.catch(2), a.hideLoading(), console.error("设置主号失败:", e.t0);

                  case 14:
                  case "end":
                    return e.stop();
                }
            }, r, null, [ [ 2, 10 ] ]);
        }))();
    }
});