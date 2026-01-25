"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendRequestModel = exports.FriendRequestSchema = void 0;
const mongoose_1 = require("mongoose");
exports.FriendRequestSchema = new mongoose_1.Schema({
    from: {
        type: mongoose_1.Schema.Types.ObjectId,
        required: true,
        ref: 'users'
    },
    to: {
        type: mongoose_1.Schema.Types.ObjectId,
        required: true,
        ref: "users"
    },
    acceptedAt: {
        type: Date,
    }
}, {
    timestamps: true
});
exports.friendRequestModel = mongoose_1.models.friendRequset || (0, mongoose_1.model)('friendRequest', exports.FriendRequestSchema);
