import jwt, { SignOptions } from 'jsonwebtoken'

export const generateToken = (
    { payload = {},
        signature,
        options = {} }:
        {
            payload: object,
            signature: string,
            options?: SignOptions
        }) => {
    return jwt.sign(payload, signature, options)
}

export const verifyToken = (
    {
        token,
        signature
    }:
        {
            token: string,
            signature: string
        }) => {
    const payload = jwt.verify(token, signature)
    return payload
}