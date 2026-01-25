import { model, models, Schema, SchemaType, Types } from "mongoose";


export interface IFriendRequest {
    from: Types.ObjectId,
    to: Types.ObjectId,
    acceptedAt: Date,
    createdAt: Date,
    updatedAt: Date
}

export const FriendRequestSchema = new Schema<IFriendRequest>({
    from: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'users'
    },
    to: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "users"
    },
    acceptedAt: {
        type: Date,
    }
}, {
    timestamps: true
})


export const friendRequestModel = models.friendRequset || model<IFriendRequest>('friendRequest', FriendRequestSchema)