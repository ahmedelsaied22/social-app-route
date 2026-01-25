"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatServices = void 0;
const chat_repo_1 = require("../../DB/repos/chat.repo");
const user_repo_1 = require("../../DB/repos/user.repo");
const types_1 = require("../../utils/errors/types");
const successHandler_1 = require("../../utils/successHandler");
const nanoid_1 = require("nanoid");
class ChatServices {
    chatModel = new chat_repo_1.ChatRepo();
    userModel = new user_repo_1.UserRepo();
    getChat = async (req, res) => {
        const authUser = res.locals.user;
        const { id } = req.params;
        const friend = await this.userModel.findById({ id });
        if (!friend) {
            throw new types_1.NotFoundException("user not found");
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
        });
        if (!chat) {
            chat = await this.chatModel.create({ doc: {
                    participants: [authUser._id, friend._id],
                    createdBy: authUser._id,
                    messages: []
                } });
        }
        chat = await chat.populate('participants');
        chat.save();
        return (0, successHandler_1.successHandler)({ res, data: chat });
    };
    createChatGroup = async (req, res) => {
        const { group, participants } = req.body;
        const user = res.locals.user;
        const dbParticipants = await this.userModel.find({
            filter: {
                _id: {
                    $in: participants
                }
            }
        });
        if (participants.length != dbParticipants.length) {
            throw new types_1.NotFoundException('some participants not found');
        }
        const roomId = (0, nanoid_1.nanoid)(15);
        const newGroup = await this.chatModel.create({
            doc: {
                participants: [...participants, user._id],
                group,
                createdBy: user._id,
                roomId
            }
        });
        return (0, successHandler_1.successHandler)({ res, data: newGroup });
    };
    getGroupChat = async (req, res) => {
        const { groupId } = req.params;
        const user = res.locals.user;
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
        });
        return (0, successHandler_1.successHandler)({ res, data: {
                chat
            } });
    };
}
exports.ChatServices = ChatServices;
