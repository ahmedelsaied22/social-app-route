"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.forgetPasswordSchema = exports.loginSchema = exports.resendEamilOtpSchema = exports.confirmEmailSchema = exports.signupSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.signupSchema = zod_1.default.object({
    firstName: zod_1.default.string(),
    lastName: zod_1.default.string(),
    email: zod_1.default.email(),
    password: zod_1.default.string(),
    age: zod_1.default.number().optional(),
    phone: zod_1.default.string().optional(),
});
exports.confirmEmailSchema = zod_1.default.object({
    email: zod_1.default.email(),
    otp: zod_1.default.string()
});
exports.resendEamilOtpSchema = zod_1.default.object({
    email: zod_1.default.email()
});
exports.loginSchema = zod_1.default.object({
    email: zod_1.default.email(),
    password: zod_1.default.string()
});
exports.forgetPasswordSchema = zod_1.default.object({
    email: zod_1.default.email()
});
exports.resetPasswordSchema = zod_1.default.object({
    email: zod_1.default.email(),
    otp: zod_1.default.string().length(6),
    newPass: zod_1.default.string()
});
