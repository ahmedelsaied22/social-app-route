import { Types } from "mongoose"


export interface IUser {
    firstName: string,
    lastName: string
    email: string,
    password: string,
    age: number,
    phone: string,
    createdAt: Date,
    updatedAt: Date,
    isVerified: boolean,
    emailOTP: {
        otp: string,
        expiredAt: Date
    },
    resetPassOTP: {
        otp: string,
        expiredAt: Date
    },
    profileImage: string,
    friends: [Types.ObjectId]
}