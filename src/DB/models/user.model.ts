import { model, models, Schema, Types } from "mongoose"
import { IUser } from "../../modules/userModule/user.types"

const userSchema = new Schema<IUser> ({
    firstName: {
        type: String,
        required: true
    }, 
    lastName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    age: {
        type: Number,
    },
    phone: {
        type: String,
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    emailOTP: {
        otp: String,
        expiredAt: Date
    },
    resetPassOTP: {
        otp: String,
        expiredAt: Date
    }, 
    profileImage: {
        type: String
    },
    friends: {
        type: [Types.ObjectId],
        default: [],
        ref: 'user'
    }
}, {
    timestamps: true
})


export const UserModel = models.user || model<IUser>('user', userSchema)