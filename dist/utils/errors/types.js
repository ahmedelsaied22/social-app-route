"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotVerifiedException = exports.InvalidTokenException = exports.InvalidCredintials = exports.ExpiredOTPException = exports.NotFoundException = exports.ApplicationError = void 0;
class ApplicationError extends Error {
    statusCode;
    constructor(msg, statusCode = 400, options) {
        super(msg, options);
        this.statusCode = statusCode;
    }
}
exports.ApplicationError = ApplicationError;
class NotFoundException extends Error {
    statusCode;
    constructor(msg, statusCode = 400, options) {
        super(msg = "Not found Exception", options);
        this.statusCode = statusCode;
    }
}
exports.NotFoundException = NotFoundException;
class ExpiredOTPException extends Error {
    statusCode;
    constructor(msg, statusCode, options) {
        super(msg = "expired otp", options);
        this.statusCode = statusCode;
    }
}
exports.ExpiredOTPException = ExpiredOTPException;
class InvalidCredintials extends Error {
    statusCode;
    constructor(msg = "in-valid credintials", statusCode = 400, options) {
        super(msg, options);
        this.statusCode = statusCode;
    }
}
exports.InvalidCredintials = InvalidCredintials;
class InvalidTokenException extends Error {
    statusCode;
    constructor(msg = "in-valid token exception", statusCode = 400, options) {
        super(msg, options);
        this.statusCode = statusCode;
    }
}
exports.InvalidTokenException = InvalidTokenException;
class NotVerifiedException extends Error {
    statusCode;
    constructor(msg = "not verified exception", statusCode = 400, options) {
        super(msg, options);
        this.statusCode = statusCode;
    }
}
exports.NotVerifiedException = NotVerifiedException;
