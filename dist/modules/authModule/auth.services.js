"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthServices = void 0;
const types_1 = require("../../utils/errors/types");
const user_repo_1 = require("../../DB/repos/user.repo");
const hash_1 = require("../../utils/security/hash");
const email_events_1 = require("../../utils/sendEmail/email.events");
const createOTP_1 = require("../../utils/sendEmail/createOTP");
const generateHTML_1 = require("../../utils/sendEmail/generateHTML");
const successHandler_1 = require("../../utils/successHandler");
const token_1 = require("../../utils/security/token");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const s3_services_1 = require("../../utils/multer/s3.services");
const friendReq_repo_1 = require("../../DB/repos/friendReq.repo");
const chat_repo_1 = require("../../DB/repos/chat.repo");
class AuthServices {
    userModel = new user_repo_1.UserRepo();
    friendModel = new friendReq_repo_1.FriendRepo();
    chatModel = new chat_repo_1.ChatRepo();
    signUp = async (req, res, next) => {
        const { firstName, lastName, email, password, age, phone } = req.body;
        const userExist = await this.userModel.findByEmail({ email });
        if (userExist) {
            throw new types_1.ApplicationError("email already exist", 400);
        }
        const emailOtp = (0, createOTP_1.createOTP)();
        const user = await this.userModel.create({
            doc: {
                firstName,
                lastName,
                email,
                password: await (0, hash_1.hash)(password),
                phone: phone,
                age: age,
                emailOTP: {
                    otp: await (0, hash_1.hash)(emailOtp),
                    expiredAt: (Date.now() + 60 * 1000),
                },
            },
        });
        email_events_1.emailEmitter.publish(email_events_1.EMAIL_EVENTS_ENUM.VERIFY_EMAIL, {
            to: `${email}`,
            subject: "Verfication Code",
            html: (0, generateHTML_1.template)({
                otp: emailOtp,
                name: `${firstName} ${lastName}`,
                subject: "verfication Code",
            }),
        });
        return res.json({ data: user, status: 200 });
    };
    confirmEmail = async (req, res, next) => {
        const { email, otp } = req.body;
        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new types_1.NotFoundException("user not found", 400);
        }
        if (user.isVerified) {
            throw new types_1.ApplicationError("email already confirmed", 400);
        }
        const expiredOtp = user.emailOTP.expiredAt;
        if (Number(expiredOtp) <= Date.now()) {
            throw new types_1.ExpiredOTPException("expired otp", 400);
        }
        const acceptOtp = await (0, hash_1.compare)(otp, user.emailOTP.otp);
        if (!acceptOtp) {
            throw new types_1.ExpiredOTPException("expired otp", 400);
        }
        await this.userModel.updateOne({
            filter: { email },
            update: {
                $unset: {
                    emailOTP: "",
                },
                isVerified: true,
            },
        });
        return (0, successHandler_1.successHandler)({
            res,
            msg: "Email Confirmed Successfully",
            status: 200,
        });
    };
    resendEamilOtp = async (req, res, next) => {
        const { email } = req.body;
        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new types_1.NotFoundException("user not found", 400);
        }
        if (user.isVerified) {
            throw new types_1.ApplicationError("email already confirmed", 400);
        }
        const expiredOtp = user.emailOTP.expiredAt;
        if (Number(expiredOtp) >= Date.now()) {
            throw new types_1.ApplicationError("use last sended otp", 400);
        }
        const newOTP = (0, createOTP_1.createOTP)();
        email_events_1.emailEmitter.publish(email_events_1.EMAIL_EVENTS_ENUM.VERIFY_EMAIL, {
            to: `${email}`,
            subject: "Resend Email OTP",
            html: (0, generateHTML_1.template)({
                otp: newOTP,
                name: `${user.firstName} ${user.lastName}`,
                subject: "Resend Eamil OTP",
            }),
        });
        await this.userModel.updateOne({
            filter: { email },
            update: {
                emailOTP: {
                    otp: await (0, hash_1.hash)(newOTP),
                    expiredAt: Date.now() + 1 * 60 * 1000,
                },
            },
        });
        return (0, successHandler_1.successHandler)({ res, msg: "New OTP Sended", status: 201 });
    };
    login = async (req, res, next) => {
        const { email, password } = req.body;
        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new types_1.NotFoundException("email not found", 400);
        }
        const comparePass = await (0, hash_1.compare)(password, user.password);
        if (!comparePass) {
            throw new types_1.InvalidCredintials();
        }
        if (!user.isVerified) {
            throw new types_1.InvalidCredintials();
        }
        const accessToken = (0, token_1.generateToken)({
            payload: {
                _id: user._id,
            },
            signature: process.env.ACCESS_TOKEN,
            options: {
                expiresIn: "1 Hour",
            },
        });
        const refreshToken = (0, token_1.generateToken)({
            payload: {
                _id: user._id,
            },
            signature: process.env.REFRESH_TOKEN,
            options: {
                expiresIn: "7 Days",
            },
        });
        return (0, successHandler_1.successHandler)({
            res,
            data: { accessToken, refreshToken },
            status: 200,
        });
    };
    refreshToken = async (req, res) => {
        const { refreshToken } = req.body;
        const user = (0, auth_middleware_1.decodeToken)({
            authorization: refreshToken,
            tokenTypes: auth_middleware_1.TokenTypesEnum.REFRESH,
        });
        const accessToken = (0, token_1.generateToken)({
            payload: {
                _id: (await user)._id,
            },
            signature: process.env.ACCESS_TOKEN,
            options: {
                expiresIn: "1 Hour",
            },
        });
        return (0, successHandler_1.successHandler)({ res, data: { accessToken } });
    };
    forgetPassword = async (req, res) => {
        const { email } = req.body;
        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new types_1.NotFoundException("email not found");
        }
        if (!user.isVerified) {
            throw new types_1.NotVerifiedException();
        }
        const resetPassOtp = (0, createOTP_1.createOTP)();
        await user.updateOne({
            $set: {
                resetPassOTP: {
                    otp: await (0, hash_1.hash)(resetPassOtp),
                    expiredAt: Date.now() + 1 * 60 * 1000,
                },
            },
        });
        email_events_1.emailEmitter.publish(email_events_1.EMAIL_EVENTS_ENUM.VERIFY_EMAIL, {
            to: `${email}`,
            subject: "Reset Password Code",
            html: (0, generateHTML_1.template)({
                otp: resetPassOtp,
                name: `${user.firstName} ${user.lastName}`,
                subject: "reset password Code",
            }),
        });
        return (0, successHandler_1.successHandler)({ res, msg: "OTP for reset password sended" });
    };
    resetPassword = async (req, res) => {
        const { email, otp, newPass } = req.body;
        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new types_1.NotFoundException("email not found");
        }
        const isExpired = user.resetPassOTP.expiredAt >= new Date(Date.now());
        if (!isExpired) {
            throw new types_1.ExpiredOTPException();
        }
        const compareOtp = await (0, hash_1.compare)(otp, user.resetPassOTP.otp);
        if (!compareOtp) {
            throw new types_1.InvalidCredintials();
        }
        await user.updateOne({
            $unset: { resetPassOTP: "" },
            password: await (0, hash_1.hash)(newPass),
        });
        return (0, successHandler_1.successHandler)({ res });
    };
    me = async (req, res) => {
        let user = res.locals.user;
        user = await user.populate([
            {
                path: "friends",
                select: "_id firstName lastName email phone"
            }
        ]);
        const groups = await this.chatModel.find({
            filter: {
                group: {
                    $exists: true
                },
                participants: {
                    $in: [user._id]
                }
            }
        });
        // const user: HydratedDocument<IUser> = res.locals.user
        // if we wanna use properites of user like user.save()
        return (0, successHandler_1.successHandler)({ res, data: { user, groups }, status: 200 });
    };
    profileImage = async (req, res) => {
        const file = req.file;
        const user = res.locals.user;
        const path = await (0, s3_services_1.uploadFile)({
            file,
            path: `${user._id}/profileImage`,
        });
        user.profileImage = path;
        await user.save();
        return (0, successHandler_1.successHandler)({ res });
    };
    sendFriendRequest = async (req, res) => {
        const authUser = res.locals.user;
        const from = authUser._id;
        let { to } = req.body;
        if (from.toString() == to.toString()) {
            throw new types_1.ApplicationError("you can`t send message to yourself");
        }
        if (!await this.userModel.findById({
            id: to
        })) {
            throw new types_1.NotFoundException("user not found");
        }
        const isFriends = await this.friendModel.findOne({
            filter: {
                $or: [
                    { from, to },
                    { from: to, to: from },
                ],
            },
        });
        if (isFriends) {
            throw new types_1.ApplicationError("you are already friends");
        }
        const friendRequest = await this.friendModel.create({
            doc: {
                from: from.toString(),
                to: to.toString()
            }
        });
        return (0, successHandler_1.successHandler)({ res, data: friendRequest });
    };
    acceptFriendRequest = async (req, res) => {
        const { id } = req.params;
        const authUser = res.locals.user;
        const to = authUser._id;
        const friendRequest = await this.friendModel.findOne({
            filter: {
                _id: id,
                acceptedAt: {
                    $exists: false
                }
            }
        });
        if (!friendRequest) {
            throw new types_1.ApplicationError("there is no request");
        }
        if (to.toString() != friendRequest?.to.toString()) {
            throw new types_1.ApplicationError("you don`t have access on this request");
        }
        friendRequest.acceptedAt = new Date(Date.now());
        friendRequest.save();
        await this.userModel.updateOne({
            filter: {
                _id: friendRequest.to
            },
            update: {
                $addToSet: {
                    friends: friendRequest.from
                }
            }
        });
        await this.userModel.updateOne({
            filter: {
                _id: friendRequest.from
            },
            update: {
                $addToSet: {
                    friends: friendRequest.to
                }
            }
        });
        return (0, successHandler_1.successHandler)({ res });
    };
}
exports.AuthServices = AuthServices;
