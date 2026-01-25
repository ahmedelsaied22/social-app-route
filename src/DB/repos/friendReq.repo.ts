import { Model } from "mongoose";
import { friendRequestModel, IFriendRequest } from "../models/friendRequest.model";
import { DBRepo } from "./DBRepo";


export class FriendRepo extends DBRepo<IFriendRequest> {
    constructor(protected override readonly model: Model<IFriendRequest> = friendRequestModel){
        super(friendRequestModel)
    }

}