

// import React, { useEffect, useState } from "react";

// const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

// interface ChatWindowProps {
//   receiverId: string;
//   currentUser: string;
// }

// const ChatWindow: React.FC<ChatWindowProps> = ({ receiverId, currentUser }) => {
//   const [messages, setMessages] = useState<any[]>([]);
//   const [page, setPage] = useState(1);
//   const [limit] = useState(20);
//   const [hasMore, setHasMore] = useState(true);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const fetchMessages = async (reset = false) => {
//     if (!receiverId) return;
//     const token = localStorage.getItem("token");
//     if (!token) {
//       setError("No token found");
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const res = await fetch(
//         `${API_BASE}/chat/${receiverId}?page=${reset ? 1 : page}&limit=${limit}`,
//         {
//           method: "GET",
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       const data = await res.json();

//       if (!data?.success) throw new Error(data?.error || "Failed to fetch messages");

//       if (reset) {
//         setMessages(data.messages || []);
//         setPage(1);
//       } else {
//         setMessages((prev) => [...prev, ...(data.messages || [])]);
//       }

//       setHasMore(Boolean(data.hasMore));
//     } catch (e: any) {
//       setError(e.message || "Unable to load messages");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchMessages(true);
//   }, [receiverId]);

//   return (
//     <div className="flex flex-col h-full border rounded-lg shadow-md">
//       <div className="p-4 border-b bg-gray-100">
//         <h2 className="text-lg font-semibold">Chat</h2>
//       </div>

//       <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
//         {loading && <p>Loading...</p>}
//         {error && <p className="text-red-500">{error}</p>}
//         {messages.map((msg) => {
//           const isMine = msg.sender._id === currentUser;
//           return (
//             <div
//               key={msg._id}
//               className={`flex items-start ${isMine ? "justify-end" : "justify-start"}`}
//             >
//               {!isMine && (
//                 <img
//                   src={msg.sender.profileImage}
//                   alt="profile"
//                   className="w-8 h-8 rounded-full mr-2"
//                 />
//               )}
//               <div
//                 className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
//                   isMine ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-900"
//                 }`}
//               >
//                 <p>{msg.text}</p>
//                 <span className="block text-xs opacity-70 mt-1">
//                   {new Date(msg.createdAt).toLocaleTimeString()}
//                 </span>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {hasMore && !loading && (
//         <button
//           onClick={() => {
//             setPage((prev) => prev + 1);
//             fetchMessages();
//           }}
//           className="p-2 bg-gray-200 hover:bg-gray-300"
//         >
//           Load more
//         </button>
//       )}

//       <div className="p-4 border-t bg-gray-100 flex">
//         <input
//           type="text"
//           placeholder="Type a message..."
//           className="flex-1 border rounded-lg px-3 py-2 mr-2"
//         />
//         <button className="bg-blue-500 text-white px-4 py-2 rounded-lg">
//           Send
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ChatWindow;

// _____________________________________________________________________________________________________________________________


// import React, { useState, useEffect } from "react";
// import {
//   Drawer,
//   DrawerContent,
//   DrawerHeader,
//   DrawerBody,
//   DrawerFooter,
// } from "@heroui/drawer";
// import { Button } from "@heroui/button";
// import { useDisclosure } from "@heroui/modal";
// import { Tooltip } from "@heroui/tooltip";
// import { MessageCircle } from "lucide-react";
// import io from "socket.io-client";

// type DrawerPlacement = "left" | "right" | "top" | "bottom";

// const socket = io("http://localhost:5000"); // backend server

// const ChatComponentDrawer = ({ receiverId, token, currentUserId }) => {
//   const { isOpen, onOpen, onOpenChange } = useDisclosure();
//   const [placement, setPlacement] = useState<DrawerPlacement>("left");
//   const [messages, setMessages] = useState<any[]>([]);
//   const [newMessage, setNewMessage] = useState("");

//   const handleOpen = (placement: DrawerPlacement) => {
//     setPlacement(placement);
//     onOpen();
//   };

//   // Fetch messages when drawer opens
//   useEffect(() => {
//     if (isOpen) {
//       fetch(`/api/chat/${receiverId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       })
//         .then((res) => res.json())
//         .then((data) => setMessages(data.messages));
//     }
//   }, [isOpen]);

//   // Socket.io listener
//   useEffect(() => {
//     socket.on("newMessage", (msg) => {
//       if (
//         (msg.sender._id === currentUserId && msg.receiver === receiverId) ||
//         (msg.receiver._id === currentUserId && msg.sender === receiverId)
//       ) {
//         setMessages((prev) => [...prev, msg]);
//       }
//     });
//     return () => {
//       socket.off("newMessage");
//     };
//   }, [receiverId, currentUserId]);

//   const handleSendMessage = async () => {
//     if (!newMessage.trim()) return;
//     const res = await fetch("/api/chat", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//       body: JSON.stringify({ receiver: receiverId, content: newMessage }),
//     });
//     const data = await res.json();
//     setMessages((prev) => [...prev, data.message]);
//     setNewMessage("");
//     socket.emit("sendMessage", data.message);
//   };

//   return (
//     <>
//       <div className="flex flex-wrap gap-3">
//         <Tooltip key="left" content="Chat" placement="bottom">
//           <Button
//             isIconOnly
//             className="capitalize"
//             startContent={<MessageCircle />}
//             onPress={() => handleOpen("left")}
//           />
//         </Tooltip>
//       </div>

//       <Drawer isOpen={isOpen} placement={placement} onOpenChange={onOpenChange}>
//         <DrawerContent>
//           {(onClose) => (
//             <>
//               <DrawerHeader className="flex flex-col gap-1">
//                 Chat Drawer
//               </DrawerHeader>
//               <DrawerBody>
//                 <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto">
//                   {messages.map((msg) => (
//                     <div
//                       key={msg._id}
//                       className={`p-2 rounded-lg max-w-[70%] ${
//                         msg.sender._id === currentUserId
//                           ? "bg-blue-500 text-white self-end"
//                           : "bg-gray-200 text-black self-start"
//                       }`}
//                     >
//                       <p>{msg.content}</p>
//                       {msg.media && (
//                         <img
//                           src={msg.media}
//                           alt="attachment"
//                           className="mt-2 rounded-md"
//                         />
//                       )}
//                       <span className="text-xs opacity-70">
//                         {new Date(msg.createdAt).toLocaleTimeString()}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               </DrawerBody>
//               <DrawerFooter className="flex gap-2">
//                 <input
//                   type="text"
//                   value={newMessage}
//                   onChange={(e) => setNewMessage(e.target.value)}
//                   placeholder="Type a message..."
//                   className="flex-1 border rounded px-3 py-2"
//                 />
//                 <Button color="primary" onPress={handleSendMessage}>
//                   Send
//                 </Button>
//                 <Button color="danger" variant="light" onPress={onClose}>
//                   Close
//                 </Button>
//               </DrawerFooter>
//             </>
//           )}
//         </DrawerContent>
//       </Drawer>
//     </>
//   );
// };

// export default ChatComponentDrawer;
