"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = exports.decodeToken = exports.TokenTypesEnum = void 0;
const token_1 = require("../utils/security/token");
const user_repo_1 = require("../DB/repos/user.repo");
const types_1 = require("../utils/errors/types");
var TokenTypesEnum;
(function (TokenTypesEnum) {
    TokenTypesEnum["ACCESS"] = "access";
    TokenTypesEnum["REFRESH"] = "refresh";
})(TokenTypesEnum || (exports.TokenTypesEnum = TokenTypesEnum = {}));
const decodeToken = async ({ authorization = "", tokenTypes = TokenTypesEnum.ACCESS }) => {
    const userModel = new user_repo_1.UserRepo();
    if (!authorization) {
        throw new Error("error");
    }
    if (!authorization.startsWith("Bearer ")) {
        throw new Error("error");
    }
    const token = authorization.split(' ')[1];
    const payload = (0, token_1.verifyToken)({
        token: token,
        signature: tokenTypes == TokenTypesEnum.ACCESS ?
            process.env.ACCESS_TOKEN
            : process.env.REFRESH_TOKEN
    });
    const user = await userModel.findById({ id: payload._id });
    if (!user) {
        throw new types_1.InvalidTokenException();
    }
    return user;
};
exports.decodeToken = decodeToken;
const auth = async (req, res, next) => {
    const data = await (0, exports.decodeToken)({
        authorization: req.headers.authorization,
        tokenTypes: TokenTypesEnum.ACCESS
    });
    res.locals.user = data;
    return next();
};
exports.auth = auth;
