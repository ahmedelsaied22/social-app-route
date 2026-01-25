"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DBConnection = void 0;
const chalk_1 = __importDefault(require("chalk"));
const mongoose_1 = __importDefault(require("mongoose"));
const DBConnection = async () => {
    await mongoose_1.default.connect(process.env.DB_URL)
        .then(() => console.log(chalk_1.default.yellow("DataBase Connected Successfully"))).catch((err) => {
        console.log(chalk_1.default.red("DB Error => ", err));
    });
};
exports.DBConnection = DBConnection;
