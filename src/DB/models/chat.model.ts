import { model, models, Schema, Types } from "mongoose";

export interface IMessage {
    createdBy: Types.ObjectId,
    content: string,
    createdAt: Date,
    updatedAt: Date
}

export const messageSchema = new Schema<IMessage>({
    createdBy: {
        type: Types.ObjectId,
        required: true,
        ref: 'user'
    },
    content: {
        type: String,
        required: true
    }
}, {
    timestamps: true
})


export interface IChat {
    // OVO 
    participants: Types.ObjectId[],
    messages: IMessage[]

    // OVM
    group?:string,
    groupImage?:string,
    roomId?:string

    createdBy: Types.ObjectId,
    createdAt: Date,
    updatedAt: Date
}

export const chatSchema = new Schema<IChat>({
    participants: {
        type: [Types.ObjectId],
        required: true,
        ref: 'user'
    },
    messages: {
        type: [messageSchema],
        required: true
    },
    group: {
        type: String
    },
    groupImage: {
        type: String
    },
    roomId: {
        type: String
        },
    createdBy: {
        type: Types.ObjectId,
        required: true,
        ref: "user"
    }
}, {
    timestamps: true
})


export const MessageModel = models.messageModel || model<IMessage>("messageModel", messageSchema)
export const ChatModel = models.chatModel || model<IChat>("chatModel", chatSchema)