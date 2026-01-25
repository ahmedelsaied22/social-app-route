import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { ChatServices } from "./chat.services";
const router = Router({
    mergeParams: true
})

const chatServices = new ChatServices()

router.get('/', auth, chatServices.getChat)
router.post('/create-group', auth, chatServices.createChatGroup)
router.get('/get-group-chat/:groupId', auth, chatServices.getGroupChat)


export default router