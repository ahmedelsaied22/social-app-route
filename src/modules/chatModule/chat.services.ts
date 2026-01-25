import { HydratedDocument, Types } from "mongoose";
import { ChatRepo } from "../../DB/repos/chat.repo";
import { Request, Response } from "express";
import { IUser } from "../userModule/user.types";
import { UserRepo } from "../../DB/repos/user.repo";
import { NotFoundException } from "../../utils/errors/types";
import { successHandler } from "../../utils/successHandler";
import { nanoid } from "nanoid";


export class ChatServices {
    private readonly chatModel = new ChatRepo()
    private readonly userModel = new UserRepo()


    getChat = async(req: Request, res: Response) => {
        const authUser: HydratedDocument<IUser> = res.locals.user
        const {id} = req.params
        const friend = await this.userModel.findById({id})

        if(!friend){
            throw new NotFoundException("user not found")
        }
        
        let chat = await this.chatModel.findOne({
            filter: {
                group: {
                    $exists: false
                },
                participants: {
                    $all: [authUser._id, friend._id]
                }
            },
            options: {
                populate: [{
                    path: 'participants',
                    select: 'firstName lastName profileImage'
                }]
            }
        })
        if(!chat) {            
            chat = await this.chatModel.create({ doc:{
                participants: [authUser._id, friend._id],
                createdBy: authUser._id,
                messages: []
            }})
        }
        chat = await chat.populate('participants')
        chat.save()

        return successHandler({res, data: chat})
    }

    createChatGroup = async(req: Request, res: Response) => {
        const {group, participants}: {
            group: string,
            participants: [Types.ObjectId]
        } = req.body

        const user = res.locals.user as HydratedDocument<IUser>
        const dbParticipants = await this.userModel.find({
            filter: {
                _id: {
                    $in: participants
                }
            }
        })
        if(participants.length != dbParticipants.length){
            throw new NotFoundException('some participants not found')
        }
        const roomId = nanoid(15)
        const newGroup = await this.chatModel.create({
            doc: {
                participants: [...participants, user._id],
                group,
                createdBy: user._id,
                roomId
            }
        })
        return successHandler({res, data: newGroup})
    }

    getGroupChat = async (req: Request, res: Response) => {
        const {groupId} = req.params as {groupId: string}
        const user = res.locals.user as HydratedDocument<IUser>
        const chat = await this.chatModel.findOne({
            filter: {
                group: {
                    $exists: true
                },
                _id: groupId,
                participants: {
                    $in: [user._id]
                }
            },
            options: {
                populate: [{
                    path: "messages.createdBy"
                }]
            }
        })
        return successHandler({res, data: {
            chat
        }})
    }
}