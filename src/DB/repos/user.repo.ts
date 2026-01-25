import { Model, ProjectionType, QueryOptions } from "mongoose";
import { IUser } from "../../modules/userModule/user.types";
import { DBRepo } from "./DBRepo";
import { UserModel } from "../models/user.model";


export class UserRepo extends DBRepo<IUser> {
    constructor(protected override readonly model: Model<IUser> = UserModel){
        super(UserModel)
    }

        async findByEmail(
            {
                email ,
                projection = {},
                options = {}
            }:
                {
                    email?: any,
                    projection?: ProjectionType<IUser>,
                    options?: QueryOptions<IUser>
                }
        ) {
            const docs = await this.model.findOne({email}, projection, options)
            return docs
        }
}