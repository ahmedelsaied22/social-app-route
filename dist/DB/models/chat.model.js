"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatModel = exports.MessageModel = exports.chatSchema = exports.messageSchema = void 0;
const mongoose_1 = require("mongoose");
exports.messageSchema = new mongoose_1.Schema({
    createdBy: {
        type: mongoose_1.Types.ObjectId,
        required: true,
        ref: 'user'
    },
    content: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});
exports.chatSchema = new mongoose_1.Schema({
    participants: {
        type: [mongoose_1.Types.ObjectId],
        required: true,
        ref: 'user'
    },
    messages: {
        type: [exports.messageSchema],
        required: true
    },
    group: {
        type: String
    },
    groupImage: {
        type: String
    },
    roomId: {
        type: String
    },
    createdBy: {
        type: mongoose_1.Types.ObjectId,
        required: true,
        ref: "user"
    }
}, {
    timestamps: true
});
exports.MessageModel = mongoose_1.models.messageModel || (0, mongoose_1.model)("messageModel", exports.messageSchema);
exports.ChatModel = mongoose_1.models.chatModel || (0, mongoose_1.model)("chatModel", exports.chatSchema);
