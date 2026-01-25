import { Request, Response, NextFunction } from "express";
import {
    confirmEmailDTO,
    loginDTO,
    resendEamilOtpDTO,
    resetPassDTO,
    signUpDTO,
} from "./auth.DTO";
import {
    ApplicationError,
    ExpiredOTPException,
    InvalidCredintials,
    NotFoundException,
    NotVerifiedException,
} from "../../utils/errors/types";
import { UserRepo } from "../../DB/repos/user.repo";
import { compare, hash } from "../../utils/security/hash";
import {
    EMAIL_EVENTS_ENUM,
    emailEmitter,
} from "../../utils/sendEmail/email.events";
import { createOTP } from "../../utils/sendEmail/createOTP";
import { template } from "../../utils/sendEmail/generateHTML";
import { successHandler } from "../../utils/successHandler";
import { generateToken } from "../../utils/security/token";
import { IUser } from "../userModule/user.types";
import { decodeToken, TokenTypesEnum } from "../../middleware/auth.middleware";
import { uploadFile } from "../../utils/multer/s3.services";
import { FriendRepo } from "../../DB/repos/friendReq.repo";
import { HydratedDocument, ObjectId, Types } from "mongoose";
import { ChatRepo } from "../../DB/repos/chat.repo";

export class AuthServices {
    private userModel = new UserRepo();
    private friendModel = new FriendRepo()
    private chatModel = new ChatRepo()

    signUp = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<Response> => {
        const { firstName, lastName, email, password, age, phone }: signUpDTO =
            req.body;

        const userExist = await this.userModel.findByEmail({ email });
        if (userExist) {
            throw new ApplicationError("email already exist", 400);
        }

        const emailOtp = createOTP();

        const user = await this.userModel.create({
            doc: {
                    firstName,
                    lastName,
                    email,
                    password: await hash(password),
                    phone: phone as string,
                    age: age as number,
                    emailOTP: {
                        otp: await hash(emailOtp),
                        expiredAt: (Date.now() + 60 * 1000) as unknown as Date,
                    },
                },
        });

        emailEmitter.publish(EMAIL_EVENTS_ENUM.VERIFY_EMAIL, {
            to: `${email}`,
            subject: "Verfication Code",
            html: template({
                otp: emailOtp,
                name: `${firstName} ${lastName}`,
                subject: "verfication Code",
            }),
        });

        return res.json({ data: user, status: 200 });
    };

    confirmEmail = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<Response> => {
        const { email, otp }: confirmEmailDTO = req.body;

        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new NotFoundException("user not found", 400);
        }

        if (user.isVerified) {
            throw new ApplicationError("email already confirmed", 400);
        }

        const expiredOtp = user.emailOTP.expiredAt;
        if (Number(expiredOtp) <= Date.now()) {
            throw new ExpiredOTPException("expired otp", 400);
        }

        const acceptOtp = await compare(otp, user.emailOTP.otp);
        if (!acceptOtp) {
            throw new ExpiredOTPException("expired otp", 400);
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

        return successHandler({
            res,
            msg: "Email Confirmed Successfully",
            status: 200,
        });
    };

    resendEamilOtp = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<Response> => {
        const { email }: resendEamilOtpDTO = req.body;

        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new NotFoundException("user not found", 400);
        }

        if (user.isVerified) {
            throw new ApplicationError("email already confirmed", 400);
        }

        const expiredOtp = user.emailOTP.expiredAt;
        if (Number(expiredOtp) >= Date.now()) {
            throw new ApplicationError("use last sended otp", 400);
        }

        const newOTP = createOTP();
        emailEmitter.publish(EMAIL_EVENTS_ENUM.VERIFY_EMAIL, {
            to: `${email}`,
            subject: "Resend Email OTP",
            html: template({
                otp: newOTP,
                name: `${user.firstName} ${user.lastName}`,
                subject: "Resend Eamil OTP",
            }),
        });

        await this.userModel.updateOne({
            filter: { email },
            update: {
                emailOTP: {
                    otp: await hash(newOTP),
                    expiredAt: Date.now() + 1 * 60 * 1000,
                },
            },
        });

        return successHandler({ res, msg: "New OTP Sended", status: 201 });
    };

    login = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<Response> => {
        const { email, password }: loginDTO = req.body;

        const user = await this.userModel.findByEmail({ email });

        if (!user) {
            throw new NotFoundException("email not found", 400);
        }
        const comparePass = await compare(password, user.password);
        if (!comparePass) {
            throw new InvalidCredintials();
        }
        if (!user.isVerified) {
            throw new InvalidCredintials();
        }

        const accessToken = generateToken({
            payload: {
                _id: user._id,
            },
            signature: process.env.ACCESS_TOKEN as string,
            options: {
                expiresIn: "1 Hour",
            },
        });

        const refreshToken = generateToken({
            payload: {
                _id: user._id,
            },
            signature: process.env.REFRESH_TOKEN as string,
            options: {
                expiresIn: "7 Days",
            },
        });

        return successHandler({
            res,
            data: { accessToken, refreshToken },
            status: 200,
        });
    };

    refreshToken = async (req: Request, res: Response): Promise<Response> => {
        const { refreshToken } = req.body;
        const user = decodeToken({
            authorization: refreshToken as string,
            tokenTypes: TokenTypesEnum.REFRESH,
        });

        const accessToken = generateToken({
            payload: {
                _id: (await user)._id,
            },
            signature: process.env.ACCESS_TOKEN as string,
            options: {
                expiresIn: "1 Hour",
            },
        });
        return successHandler({ res, data: { accessToken } });
    };

    forgetPassword = async (req: Request, res: Response): Promise<Response> => {
        const { email }: resetPassDTO = req.body;

        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new NotFoundException("email not found");
        }
        if (!user.isVerified) {
            throw new NotVerifiedException();
        }
        const resetPassOtp = createOTP();
        await user.updateOne({
            $set: {
                resetPassOTP: {
                    otp: await hash(resetPassOtp),
                    expiredAt: Date.now() + 1 * 60 * 1000,
                },
            },
        });

        emailEmitter.publish(EMAIL_EVENTS_ENUM.VERIFY_EMAIL, {
            to: `${email}`,
            subject: "Reset Password Code",
            html: template({
                otp: resetPassOtp,
                name: `${user.firstName} ${user.lastName}`,
                subject: "reset password Code",
            }),
        });

        return successHandler({ res, msg: "OTP for reset password sended" });
    };

    resetPassword = async (req: Request, res: Response): Promise<Response> => {
        const { email, otp, newPass }: resetPassDTO = req.body;

        const user = await this.userModel.findByEmail({ email });
        if (!user) {
            throw new NotFoundException("email not found");
        }
        const isExpired = user.resetPassOTP.expiredAt >= new Date(Date.now());
        if (!isExpired) {
            throw new ExpiredOTPException();
        }
        const compareOtp = await compare(otp, user.resetPassOTP.otp);
        if (!compareOtp) {
            throw new InvalidCredintials();
        }
        await user.updateOne({
            $unset: { resetPassOTP: "" },
            password: await hash(newPass),
        });

        return successHandler({ res });
    };

    me = async (
        req: Request,
        res: Response
    ): Promise<Response> => {
        let user = res.locals.user;
        user = await user.populate([
            {
                path: "friends",
                select: "_id firstName lastName email phone"
            }
        ])

        const groups = await this.chatModel.find({
            filter: {
                group: {
                    $exists: true
                },
                participants: {
                    $in:[ user._id]
                }
            }
        })

        // const user: HydratedDocument<IUser> = res.locals.user
        // if we wanna use properites of user like user.save()

        return successHandler({ res, data: { user, groups }, status: 200 });
    }

    profileImage = async (req: Request, res: Response) => {
        const file = req.file as Express.Multer.File;
        const user = res.locals.user;

        const path = await uploadFile({
            file,
            path: `${user._id}/profileImage`,
        });

        user.profileImage = path;
        await user.save();

        return successHandler({ res });
    };

    sendFriendRequest = async (req: Request, res: Response) => {
        const authUser: HydratedDocument<IUser> = res.locals.user;
        const from = authUser._id;
        let { to } = req.body
        
        if (from.toString() == to.toString()) {
            throw new ApplicationError("you can`t send message to yourself");
        }

        if(!await this.userModel.findById({
            id: to
        })){
            throw new NotFoundException("user not found")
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
            throw new ApplicationError("you are already friends");
        }

        const friendRequest = await this.friendModel.create({
            doc: {
                from: from.toString(),
                to: to.toString()
            }
        })
        return successHandler({res, data: friendRequest})

    }


    acceptFriendRequest = async(req: Request, res: Response) => {
        const {id} = req.params
        const authUser = res.locals.user
        const to = authUser._id

        const friendRequest = await this.friendModel.findOne({
            filter: {
                _id: id,
                acceptedAt: {
                    $exists: false
                }
            }
        })
        if(!friendRequest) {
            throw new ApplicationError("there is no request")
        }
        
        
        if(to.toString() != friendRequest?.to.toString()){
            throw new ApplicationError("you don`t have access on this request")
        }

        friendRequest.acceptedAt = new Date(Date.now())
        friendRequest.save()

        await this.userModel.updateOne({
            filter: {
                _id: friendRequest.to
            },
            update: {
                $addToSet: {
                    friends: friendRequest.from
                }
            }
        })

        await this.userModel.updateOne({
            filter: {
                _id: friendRequest.from
            },
            update: {
                $addToSet: {
                    friends: friendRequest.to
                }
            }
        })

        return successHandler({res})

    }
}
