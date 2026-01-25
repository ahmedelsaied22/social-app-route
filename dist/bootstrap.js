"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
const routes_1 = __importDefault(require("./modules/routes"));
const chalk_1 = __importDefault(require("chalk"));
const connectDB_1 = require("./DB/config/connectDB");
const gateway_1 = require("./modules/gateway/gateway");
const cors_1 = __importDefault(require("cors"));
const bootstrap = async () => {
    const port = process.env.PORT || 5000;
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.use('/api/v1', routes_1.default);
    (0, connectDB_1.DBConnection)();
    // await sendEmail({
    //     to: "maheressam665@gmail.com",
    //     subject: "Login OTP",
    //     html: template({otp: 123456, name: "ahmed", subject: "Verfication Code"})
    // })
    app.use((err, req, res, next) => {
        res.status(err.statusCode || 500).json({ msg: err.message, cause: err.cause || 500 });
    });
    const server = app.listen(port, () => {
        console.log(chalk_1.default.yellow('Server running on port => ', port));
    });
    (0, gateway_1.initialize)(server);
};
exports.default = bootstrap;
