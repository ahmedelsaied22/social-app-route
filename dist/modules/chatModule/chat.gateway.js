"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const chat_socket_events_1 = require("./chat.socket.events");
class ChatGateway {
    chatEvents = new chat_socket_events_1.ChatEvents();
    register = (socket) => {
        this.chatEvents.sendMessage(socket);
        this.chatEvents.joinRoom(socket);
        this.chatEvents.sendGroupMessage(socket);
    };
}
exports.ChatGateway = ChatGateway;
