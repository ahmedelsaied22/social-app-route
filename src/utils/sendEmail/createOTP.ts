import { customAlphabet } from "nanoid";

export const createOTP = () => {
    const custom = customAlphabet('012345678')
    const otp = custom(6)
    return otp
    }    