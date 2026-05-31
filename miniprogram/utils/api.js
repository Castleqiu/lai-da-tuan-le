var t = require("../@babel/runtime/helpers/objectSpread2"), i = require("./request").callCloudFunction;

module.exports = {
    auth: {
        login: function(t) {
            return i("user", "login", t);
        },
        updateProfile: function(t) {
            return i("user", "updateProfile", t);
        }
    },
    user: {
        getProfile: function() {
            return i("user", "getProfile");
        },
        updateProfile: function(t) {
            return i("user", "updateProfile", t);
        }
    },
    character: {
        getList: function() {
            return i("character", "list");
        },
        add: function(t) {
            return i("character", "create", t);
        },
        update: function(e, n) {
            return i("character", "update", t({
                id: e
            }, n));
        },
        delete: function(t) {
            return i("character", "delete", {
                id: t
            });
        },
        setMain: function(t) {
            return i("character", "setDefault", {
                id: t
            });
        }
    },
    activity: {
        getList: function(t) {
            return i("activity", "list", t);
        },
        getDetail: function(t) {
            return i("activity", "getDetail", {
                id: t
            });
        },
        create: function(t) {
            return i("activity", "create", t);
        },
        update: function(e, n) {
            return i("activity", "update", t({
                id: e
            }, n));
        },
        cancel: function(t) {
            return i("activity", "delete", {
                id: t
            });
        },
        join: function(e, n) {
            return i("registration", "join", t({
                activity_id: e
            }, n));
        },
        cancelJoin: function(t) {
            return i("registration", "cancel", {
                activity_id: t
            });
        },
        getCalendar: function(t, e) {
            return i("activity", "calendar", {
                year: t,
                month: e
            });
        }
    },
    registration: {
        approve: function(t, e) {
            return i("registration", "approve", {
                activity_id: t,
                registration_id: e
            });
        },
        reject: function(t, e) {
            return i("registration", "reject", {
                activity_id: t,
                registration_id: e
            });
        },
        remove: function(t, e) {
            return i("registration", "remove", {
                activity_id: t,
                registration_id: e
            });
        }
    },
    notification: {
        getList: function(t) {
            return i("notification", "list", t);
        },
        markRead: function(t) {
            return i("notification", "markRead", {
                id: t
            });
        },
        markAllRead: function() {
            return i("notification", "markRead", {});
        },
        delete: function(t) {
            return i("notification", "delete", {
                id: t
            });
        },
        notifyMembers: function(t, e, n) {
            return i("notification", "notifyMembers", {
                activity_id: t,
                title: e,
                content: n
            });
        }
    },
    my: {
        getCreatedActivities: function(e) {
            return i("activity", "list", t(t({}, e), {}, {
                mine: !0
            }));
        },
        getJoinedActivities: function(t) {
            return i("registration", "myList", t);
        },
        getNotifications: function(t) {
            return i("notification", "list", t);
        },
        readNotification: function(t) {
            return i("notification", "markRead", {
                id: t
            });
        }
    },
    admin: {
        getDashboard: function() {
            return i("admin", "dashboard");
        },
        getActivityList: function(t) {
            return i("admin", "activityList", t);
        },
        approveActivity: function(t) {
            return i("admin", "approveActivity", {
                id: t
            });
        },
        rejectActivity: function(t) {
            return i("admin", "rejectActivity", {
                id: t
            });
        },
        getUserList: function(t) {
            return i("admin", "userList", t);
        },
        toggleAdmin: function(t) {
            return i("admin", "toggleAdmin", {
                user_id: t
            });
        },
        deleteActivity: function(t) {
            return i("admin", "deleteActivity", {
                id: t
            });
        },
        setWeight: function(t, e) {
            return i("admin", "setWeight", {
                id: t,
                weight: e
            });
        },
        cancelApproval: function(t) {
            return i("admin", "cancelApproval", {
                id: t
            });
        },
        clearAllData: function() {
            return i("admin", "clearAllData");
        }
    }
};