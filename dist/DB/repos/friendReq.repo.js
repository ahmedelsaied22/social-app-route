"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRepo = void 0;
const friendRequest_model_1 = require("../models/friendRequest.model");
const DBRepo_1 = require("./DBRepo");
class FriendRepo extends DBRepo_1.DBRepo {
    model;
    constructor(model = friendRequest_model_1.friendRequestModel) {
        super(friendRequest_model_1.friendRequestModel);
        this.model = model;
    }
}
exports.FriendRepo = FriendRepo;
