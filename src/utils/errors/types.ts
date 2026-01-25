
export interface IError extends Error {
    statusCode: number
}

export class ApplicationError extends Error {
    constructor(msg: string, public statusCode: number = 400, options?: ErrorOptions){
        super(msg, options)
    }
}

export class NotFoundException extends Error{
    constructor(msg: string, public statusCode: number = 400, options?: ErrorOptions){
        super(msg = "Not found Exception", options)
    }
}


export class ExpiredOTPException extends Error{
    constructor(msg?: string, public statusCode?: number, options?: ErrorOptions){
        super(msg = "expired otp", options)
    }
}

export class InvalidCredintials extends Error {
    constructor(msg: string = "in-valid credintials", public statusCode: number = 400, options?: ErrorOptions){
        super(msg, options)
    }
}

export class InvalidTokenException extends Error {
    constructor(msg: string = "in-valid token exception", public statusCode: number = 400, options?: ErrorOptions){
        super(msg, options)
    }
}

export class NotVerifiedException extends Error {
    constructor(msg: string = "not verified exception", public statusCode: number = 400, options?: ErrorOptions){
        super(msg, options)
    }
}