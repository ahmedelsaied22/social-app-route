"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const chat_services_1 = require("./chat.services");
const router = (0, express_1.Router)({
    mergeParams: true
});
const chatServices = new chat_services_1.ChatServices();
router.get('/', auth_middleware_1.auth, chatServices.getChat);
router.post('/create-group', auth_middleware_1.auth, chatServices.createChatGroup);
router.get('/get-group-chat/:groupId', auth_middleware_1.auth, chatServices.getGroupChat);
exports.default = router;
