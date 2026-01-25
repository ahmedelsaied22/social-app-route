"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const sendEmail = async ({ to, subject, html }) => {
    const transporter = nodemailer_1.default.createTransport({
        host: process.env.SEND_EMAIL_HOST,
        port: Number(process.env.SEND_EMAIL_PORT),
        secure: true,
        service: "gmail",
        auth: {
            user: process.env.USER,
            pass: process.env.PASS
        }, tls: {
            rejectUnauthorized: false
        }
    });
    const main = async () => {
        const info = await transporter.sendMail({
            from: `Social App HTI<${process.env.USER}>`,
            to,
            subject: "email OTP",
            html
        });
        console.log(info);
    };
    main().catch(err => {
        console.log(`Sending Email Error => ${err}`);
    });
};
exports.sendEmail = sendEmail;
