import { verifyToken } from "../utils/security/token"
import { UserRepo } from "../DB/repos/user.repo"
import { InvalidTokenException } from "../utils/errors/types"
import { Request, Response, NextFunction } from "express"


export enum TokenTypesEnum {
    ACCESS = "access",
    REFRESH = "refresh"
}

export const decodeToken = async (
    {
        authorization = "",
        tokenTypes = TokenTypesEnum.ACCESS
    }: {
        authorization?: string,
        tokenTypes?: TokenTypesEnum
    }
) => {
    const userModel = new UserRepo()
    if (!authorization) {
        throw new Error("error")
    }
    if (!authorization.startsWith("Bearer ")) {
        throw new Error("error")
    }

    const token: string = authorization.split(' ')[1] as string
    const payload: any = verifyToken({
        token: token,
        signature: tokenTypes == TokenTypesEnum.ACCESS ?
            process.env.ACCESS_TOKEN as string
            : process.env.REFRESH_TOKEN as string
    })

    const user = await userModel.findById({ id: payload._id })
    if (!user) {
        throw new InvalidTokenException()
    }
    return user
}

export const auth = async (req: Request, res: Response, next: NextFunction) => {
    const data = await decodeToken(
        {
            authorization: req.headers.authorization as string,
            tokenTypes: TokenTypesEnum.ACCESS
        })
        res.locals.user = data
        return next()
}