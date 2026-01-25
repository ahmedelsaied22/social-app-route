import { Response } from "express"

export const successHandler = ({res, msg = "Success", data = {}, status = 200}: {res: Response, msg?: string, data?: any, status?: number}) => {
    return res.status(status).json({ msg, data, status})
}
