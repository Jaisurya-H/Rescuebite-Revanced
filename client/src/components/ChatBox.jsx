import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import API from "../lib/api";

const ChatBox = ({ foodId, currentUser }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        // Fetch past messages
        const fetchMessages = async () => {
            try {
                const res = await API.get(`/chat/${foodId}`);
                setMessages(res.data);
            } catch (error) {
                console.error("Error fetching messages:", error);
            }
        };

        fetchMessages();

        // Connect Socket
        const newSocket = io("http://localhost:5000"); // Standardize URL or use env
        setSocket(newSocket);

        // Join room specific to this food item
        newSocket.emit("joinRoom", foodId);

        newSocket.on("receiveMessage", (message) => {
            setMessages((prev) => [...prev, message]);
        });

        return () => newSocket.close();
    }, [foodId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket) return;

        const messageData = {
            foodId,
            senderId: currentUser.id,
            text: newMessage,
        };

        // Emit through socket for real-time
        socket.emit("sendMessage", messageData);

        // Save to DB via API
        try {
            const res = await API.post(`/chat/${foodId}`, messageData);
            // We rely on socket to receive it back, or we can optimistically add it
            // Only adding optimistically if the server doesn't broadcast to sender, 
            // but standard is broadcast to all in room.
        } catch (error) {
            console.error("Error sending message:", error);
        }

        setNewMessage("");
    };

    return (
        <div className="flex flex-col h-72 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-emerald-600 text-white px-4 py-3 font-bold text-sm flex items-center gap-2 shadow-sm">
                <span>💬</span> Coordination Chat
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-400 text-sm italic">
                        Start the conversation to coordinate pickup.
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMine = msg.senderId === currentUser.id || msg.senderId._id === currentUser.id;
                        return (
                            <div key={index} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm shadow-sm ${isMine ? "bg-emerald-500 text-white rounded-br-sm" : "bg-white text-gray-800 border border-gray-100 rounded-bl-sm"}`}>
                                    {msg.text}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white p-2 text-sm font-bold rounded-full h-9 w-9 flex items-center justify-center shadow-md active:scale-95 transition-all"
                >
                    ➤
                </button>
            </form>
        </div>
    );
};

export default ChatBox;
