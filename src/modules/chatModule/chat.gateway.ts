import { AuthSocket } from "../gateway/gateway";
import { ChatEvents } from "./chat.socket.events";


export class ChatGateway{
    private readonly chatEvents = new ChatEvents()

    register = (socket: AuthSocket) => {
        this.chatEvents.sendMessage(socket)
        this.chatEvents.joinRoom(socket)
        this.chatEvents.sendGroupMessage(socket)
    }
}