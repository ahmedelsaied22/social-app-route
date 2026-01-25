"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const mongoose_1 = require("mongoose");
const userSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    age: {
        type: Number,
    },
    phone: {
        type: String,
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    emailOTP: {
        otp: String,
        expiredAt: Date
    },
    resetPassOTP: {
        otp: String,
        expiredAt: Date
    },
    profileImage: {
        type: String
    },
    friends: {
        type: [mongoose_1.Types.ObjectId],
        default: [],
        ref: 'user'
    }
}, {
    timestamps: true
});
exports.UserModel = mongoose_1.models.user || (0, mongoose_1.model)('user', userSchema);
