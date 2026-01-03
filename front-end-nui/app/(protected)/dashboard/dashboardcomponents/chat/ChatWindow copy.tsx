"use client";
import { Button } from "@heroui/button";
import React, { useEffect, useState } from "react";
import { BiSolidMessageSquareDots } from "react-icons/bi";
import { RiSendPlane2Fill } from "react-icons/ri";
import { GrSend } from "react-icons/gr";
import { useProfile } from "../../exportableprofile/ExportableFunctions";
import { Tooltip } from "@heroui/tooltip";

import {
  FaRegThumbsUp,   // Like
  FaRegThumbsDown, // Unlike
  FaRegLaughBeam,  // Haha
  FaRegGrinStars,  // Proud
  FaRegHeart       // Heart
} from "react-icons/fa";
import { Badge } from "@heroui/badge";

interface ChatWindowProps {
  receiverId: string;
  currentUser: string | undefined;
}

interface Reaction {
  user: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    profileImage?: string;
  };
  emoji: string;
  type: "Like" | "Unlike" | "Haha" | "Proud" | "Heart";
}

interface Message {
  _id: string;
  sender: { _id: string; profileImage?: string };
  receiver: { _id: string };
  content: string;
  createdAt: string;
  replyTo?: Message | string;
  reactions?: Reaction[];
}

interface Message {
  _id: string;
  sender: { _id: string; profileImage?: string };
  receiver: { _id: string };
  content: string;
  createdAt: string;
  replyTo?: Message | string; // for reply indication
  reactions?: Reaction[];
}

const ChatWindow: React.FC<ChatWindowProps> = ({ receiverId, currentUser }) => {
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const [messages, setMessages] = useState<Message[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const { profile2 } = useProfile();

  const fetchMessages = async (reset = false) => {
    if (!receiverId) return;
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No token found");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await fetch(
        `${API_BASE}/chat/${receiverId}?page=${reset ? 1 : page}&limit=${limit}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        // fallback: show error but don't crash
        setError("Server error: did not return JSON");
        setLoading(false);
        return;
      }

      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || "Failed to fetch messages");

      // If replyTo is a string, resolve to message object for UI
      const allMsgs = data.messages || [];
      const msgMap = Object.fromEntries(allMsgs.map((m: any) => [m._id, m]));
      for (const m of allMsgs) {
        if (m.replyTo && typeof m.replyTo === 'string' && msgMap[m.replyTo]) {
          m.replyTo = msgMap[m.replyTo];
        }
      }

      if (reset) {
        setMessages(allMsgs);
        setPage(1);
      } else {
        setMessages((prev) => [...prev, ...allMsgs]);
      }

      setHasMore(Boolean(data.hasMore));
    } catch (e: any) {
      setError(e.message || "Unable to load messages");
    } finally {
      setLoading(false);
    }
  };


  const handleCreateMessage = async () => {
    if (!newMessage.trim()) return;
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No token found");
      return;
    }

    try {
      const body: any = { content: newMessage };
      if (replyTo) body.replyTo = replyTo._id;
      const res = await fetch(`${API_BASE}/chat/${receiverId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        setError("Server error: did not return JSON");
        return;
      }

      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || "Failed to send message");

      // If replyTo is a string, resolve to message object for UI
      let msg = data.message;
      if (msg.replyTo && typeof msg.replyTo === 'string') {
        const found = messages.find((m) => m._id === msg.replyTo);
        if (found) msg.replyTo = found;
      }

      setMessages((prev) => [...prev, msg]);
      setNewMessage("");
      setReplyTo(null);
    } catch (e: any) {
      setError(e.message || "Unable to send message");
    }
  };

  // Edit message
  const handleEdit = (msg: Message) => {
    setEditingId(msg._id);
    setEditContent(msg.content);
  };

  const handleEditSave = async (msg: Message) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No token found");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/chat/${msg._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: editContent }),
      });
      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || "Failed to edit message");
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? { ...m, content: editContent } : m)));
      setEditingId(null);
      setEditContent("");
    } catch (e: any) {
      setError(e.message || "Unable to edit message");
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditContent("");
  };

  // Delete message
  const handleDelete = async (msg: Message) => {
    if (!window.confirm("Delete this message?")) return;
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No token found");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/chat/${msg._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || "Failed to delete message");
      setMessages((prev) => prev.filter((m) => m._id !== msg._id));
    } catch (e: any) {
      setError(e.message || "Unable to delete message");
    }
  };

  // Reply to message
  const handleReply = (msg: Message) => {
    setReplyTo(msg);
  };

  const handleCancelReply = () => {
    setReplyTo(null);
  };

  useEffect(() => {
    fetchMessages(true);
  }, [receiverId]);

  const senderProfile2 =
    profile2?.find((user) => user._id === receiverId) || {
      email: "",
      firstName: "",
      lastName: "",
      _id: "",
    };

  const filteredMessages = searchTerm
    ? messages.filter((msg) => {
      const term = searchTerm.toLowerCase();

      // sender profile lookup
      const senderProfile =
        profile2?.find((user) => user._id === msg.sender._id) || {
          email: "",
          firstName: "",
          lastName: "",
          _id: "",
        };

      // match against content
      const contentMatch = msg.content.toLowerCase().includes(term);

      // match against sender name/email
      const senderMatch =
        senderProfile.firstName.toLowerCase().includes(term) ||
        senderProfile.lastName.toLowerCase().includes(term) ||
        senderProfile.email.toLowerCase().includes(term);

      // match against reactions (emoji, type, or user email)
      const reactionMatch =
        msg.reactions?.some(
          (r) =>
            r.emoji?.toLowerCase().includes(term) ||
            r.type?.toLowerCase().includes(term) ||
            r.user?.email?.toLowerCase().includes(term)
        ) ?? false;

      return contentMatch || senderMatch || reactionMatch;
    })
    : messages;

  const handleReact = async (msg: Message, emoji: string, type: "Like" | "Unlike" | "Haha" | "Proud" | "Heart") => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No token found");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/chat/${msg._id}/react`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ emoji, type }), // ✅ send both
      });

      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || "Failed to react");

      setMessages((prev) =>
        prev.map((m) =>
          m._id === msg._id ? { ...m, reactions: data.reactions } : m
        )
      );
    } catch (e: any) {
      setError(e.message || "Unable to react");
    }
  };


  const reactionIcons: Record<string, JSX.Element> = {
    Like: <FaRegThumbsUp fontSize={18} />,
    Unlike: <FaRegThumbsDown fontSize={18} />,
    Haha: <FaRegLaughBeam fontSize={18} />,
    Proud: <FaRegGrinStars fontSize={18} />,
    Heart: <FaRegHeart fontSize={18} />,
  };

  const emojiMap: Record<"Like" | "Unlike" | "Haha" | "Proud" | "Heart", string> = { Like: "👍", Unlike: "👎", Haha: "😂", Proud: "😮", Heart: "❤️", };

  return (<>
    <div className="flex flex-col h-full border-none border-gray-400 rounded-none">
      {/* Search Bar */}

      <div className="flex flex-row items-center gap-3 p-2 border-b border-gray-400">
        <div className="" >
          <img
            src={
              senderProfile2.profileImage
                ? `${API_BASE.replace("/api", "")}${senderProfile2.profileImage}`
                : "https://heroui.com/avatars/avatar-1.png"
            }
            alt="profile"
            className="w-12 h-12 rounded-full"
          />
        </div>
        <div>
          <h3 className="">{senderProfile2.firstName + ' ' + senderProfile2.lastName}</h3>
          <p className="text-xs" style={{ marginTop: -5 }}>{senderProfile2.email}</p>
        </div>
      </div>

      <div className="p-2 border-b border-gray-200 bg-white flex items-center">
        <input
          type="text"
          placeholder="Search messages..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs p-2 rounded-lg border-none bg-gray-200 focus:outline-none"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-0 bg-transparent">
        {loading && <p>Loading...</p>}
        {error && <p className="text-red-500">⚠️ {error}</p>}
        <div className="max-h-[350px] overflow-y-scroll flex gap-1 flex-col scrollbar-hide">

          {/*  */}
          {filteredMessages.map((msg) => {
            const isSender = msg.sender._id !== receiverId;
            const senderProfile =
              profile2?.find((user) => user._id === msg.sender._id) || {
                email: "",
                firstName: "",
                lastName: "",
                _id: "",
              };

            return (
              <div
                key={msg._id}
                className={`flex items-start ${isSender ? "justify-end" : "justify-start"}`}
              >
                {/* Avatar for receiver side */}
                {!isSender && (
                  <img
                    src={
                      msg.sender.profileImage
                        ? `${API_BASE.replace("/api", "")}${msg.sender.profileImage}`
                        : "https://heroui.com/avatars/avatar-1.png"
                    }
                    alt="profile"
                    className="w-8 h-8 rounded-full mr-2"
                  />
                )}

                <div className="flex flex-col">
                  {/* Sender name above bubble */}
                  {!isSender && (
                    <div className="text-xs text-gray-600 mr-2">
                      {senderProfile.firstName + " " + senderProfile.lastName}
                    </div>
                  )}

                  {/* Message bubble */}
                  <div
                    style={{ borderRadius: 15 }}
                    className={`max-w-xs px-3 py-2 rounded-lg text-sm ${isSender ? "bg-blue-200 text-black" : "bg-gray-200 text-gray-900"
                      }`}
                  >
                    {/* Reply preview */}
                    {msg.replyTo && typeof msg.replyTo === "object" && (
                      <div className="flex flex-col mb-2">
                        {/* Show full replied text on top */}
                        <div className="text-xs text-gray-700 italic mb-1">
                          Replying to: "{msg.replyTo.content}"
                        </div>

                        {/* Styled reply bubble */}
                        <div
                          className="flex items-center gap-2 px-3 py-1 rounded-xl bg-white/80 shadow border-l-4 border-blue-400"
                          style={{ maxWidth: "90%", background: "rgba(255,255,255,0.85)" }}
                        >
                          <span className="text-blue-500 text-lg">↩️</span>
                          <div className="flex flex-col">
                            <span className="font-semibold text-xs text-blue-700 flex items-center gap-1">
                              {typeof msg.replyTo.sender === "object" &&
                                "firstName" in msg.replyTo.sender
                                ? (msg.replyTo.sender.firstName as string)
                                : (typeof msg.replyTo.sender === "object" &&
                                  msg.replyTo.sender._id) || "Unknown"}
                              {typeof msg.replyTo.sender === "object" &&
                                msg.replyTo.sender._id === currentUser && (
                                  <span className="text-xs text-pink-500 font-bold">
                                    ❤️ replied to you
                                  </span>
                                )}
                            </span>
                            <span className="text-xs text-gray-700 truncate max-w-[180px]">
                              {msg.replyTo.content.length > 40
                                ? msg.replyTo.content.slice(0, 40) + "…"
                                : msg.replyTo.content}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Editing mode OR normal content */}
                    {editingId === msg._id ? (
                      <>
                        <input
                          className="border-none rounded-lg bg-blue-100 outline-none px-2 py-1 text-sm w-full"
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                        />
                        <div className="flex gap-1 mt-1">
                          <button
                            className="text-xs text-green-600 hover:underline"
                            onClick={() => handleEditSave(msg)}
                          >
                            Save
                          </button>
                          <button
                            className="text-xs text-gray-600 hover:underline"
                            onClick={handleEditCancel}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p>{msg.content}</p>
                        {msg._id === replyTo?._id && (
                          <span className="block text-xs text-blue-500">
                            Replying to this message
                          </span>
                        )}
                      </>
                    )}

                    {/* Reactions */}
                    <div className="flex flex-col gap-1 mt-1 items-center">
                      <span className="text-xs text-gray-500">Reactions:</span>

                      {msg.reactions && msg.reactions.length > 0 && (() => {
                        // Group reactions by type/emoji
                        const grouped = Object.values(
                          msg.reactions.reduce((acc, r) => {
                            const key = r.type || r.emoji;
                            if (!acc[key]) {
                              acc[key] = { emoji: r.emoji, type: r.type, users: [], count: 0 };
                            }
                            acc[key].count += 1;
                            if (r.user?.email) {
                              acc[key].users.push(r.user.email);
                            }
                            return acc;
                          }, {} as Record<string, { emoji: string; type?: string; users: string[]; count: number }>)
                        );

                        // ✅ total reactors across all types
                        const totalReactors = grouped.reduce((sum, g) => sum + g.count, 0);

                        return (
                          <div className="flex flex-col gap-2">
                            {/* Show grouped reactions */}
                            <div className="flex flex-wrap gap-2">
                              <div className="flex flex-row " style={{gap: -10}}>
                                {grouped.map((reacti, i) => (<div key={i}>
                                  <div>
                                    <span className="text-lg">{reacti.emoji}</span>
                                  </div>
                                </div>))}
                              </div>
                              {grouped.map((reaction, i) => (
                                <div
                                  key={i}
                                  className="flex flex-row items-center gap-1 text-xs bg-white px-2 py-1 rounded shadow"
                                >
                                  <div>
                                    <span className="text-lg">{reaction.emoji}</span>
                                  </div>
                                  {/* <div>
                                    {reaction.type && (
                                      <span className="text-gray-700 font-semibold">{reaction.type}</span>
                                    )}
                                  </div> */}
                                  
                                  <div>
                                    {reaction.users.length > 0 && (
                                      <span className="text-gray-600">
                                        {reaction.users.join(", ")}
                                      </span>
                                    )}
                                  </div>
                                  {/* <div>
                                    <span className="text-gray-500">{reaction.count}</span>
                                  </div> */}
                                </div>
                              ))}
                            </div>

                            {/* ✅ Show total reactors */}
                            <div className="text-xs text-gray-600">
                              Total reactors: {totalReactors}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Reaction buttons */}
                      <div>
                         <button onClick={() => handleReact(msg, "👍", "Like")}>👍</button>
                      <button onClick={() => handleReact(msg, "❤️", "Heart")}>❤️</button>
                      <button onClick={() => handleReact(msg, "😂", "Haha")}>😂</button>
                      <button onClick={() => handleReact(msg, "😮", "Proud")}>😮</button>
                      </div>
                    </div>

                    {/* Timestamp */}
                    <span className="block text-xs opacity-70 mt-1">
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </span>

                    {/* Action buttons */}
                    <div className="flex gap-2 mt-1">
                      <button
                        className="text-xs text-blue-600 hover:underline"
                        onClick={() => handleReply(msg)}
                      >
                        Reply
                      </button>
                      {isSender && msg.sender._id === currentUser && (
                        <>
                          <button
                            className="text-xs text-green-600 hover:underline"
                            onClick={() => handleEdit(msg)}
                          >
                            Edit
                          </button>
                          <button
                            className="text-xs text-red-600 hover:underline"
                            onClick={() => handleDelete(msg)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/*  */}

        </div>


      </div>

      {hasMore && !loading && (
        <button
          onClick={() => {
            setPage((prev) => prev + 1);
            fetchMessages();
          }}
          className="p-2 bg-gray-200 hover:bg-gray-300"
        >
          Load more
        </button>
      )}

      <div className="p-2 border-t border-gray-400 bg-transparent-100 flex flex-col gap-1">
        {replyTo && (
          <div className="flex items-center gap-2 mb-1 bg-blue-50 px-2 py-1 rounded">
            <span className="text-xs text-blue-700">Replying to: {replyTo.content.slice(0, 40)}{replyTo.content.length > 40 ? '...' : ''}</span>
            <button className="text-xs text-red-500 hover:underline" onClick={handleCancelReply}>Cancel</button>
          </div>
        )}
        <div className="flex w-full">
          <textarea
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 border-none bg-gray-200 
            transition-all duration-200
            max-h-[40px]
            w-full md:w-full   /* 🔹md:w-fit full width on small screens, fit on medium+ */
            focus:max-h-[200px]
            outline-none rounded-lg px-3 py-2 mr-2"
          />
          <Button isIconOnly color="primary" className="border-blue-400" style={{ borderWidth: 3 }}
            onClick={handleCreateMessage} size="md" radius="md"
          >
            <GrSend size={20} />
          </Button>
        </div>
      </div>
    </div>
  </>);
};

export default ChatWindow;
















     {/*  */}
                            {/* {grouped.map((reacti, i) => {
                              const HoverButton = () => {
                                return (
                                  <>
                                    {(Object.keys(reactionIcons2) as ReactionType[]).map((type) => (
                                      <div className="" key={type}>
                                        <Badge content="" shape="circle" color="success" variant="flat">
                                          <Button
                                            onClick={() => handleReact(msg, "", type)} // no need for template string
                                            variant="flat"
                                            size="sm"
                                            radius="sm"
                                            isIconOnly
                                            startContent={reactionIcons2[type]}
                                            color="success"
                                          />
                                        </Badge>
                                      </div>
                                    ))}
                                  </>
                                );
                              };
                              return (<div key={i}>
                                <div>
                                  <div>
                                    <Tooltip className="flex flex-row gap-1" content={<HoverButton />} placement="bottom">
                                      <Button size="sm" color="success"
                                        variant="flat"
                                        startContent={reactionIcons[hoveredReaction || reacti.type || "Like"]}
                                        isIconOnly />
                                    </Tooltip>
                                  </div>
                                </div>
                              </div>)
                            })} */}


                            {/*  */}




                              {/* {msg.reactions && msg.reactions.length > 0 && (() => {
                                                    // Group reactions by type/emoji
                                                    const grouped = Object.values(
                                                      msg.reactions.reduce((acc, r) => {
                                                        const key = r.type || r.emoji;
                                                        if (!acc[key]) {
                                                          acc[key] = { emoji: r.emoji, type: r.type, users: [], count: 0 };
                                                        }
                                                        acc[key].count += 1;
                                                        if (r.user?.email) {
                                                          acc[key].users.push(r.user.email);
                                                        }
                                                        return acc;
                                                      }, {} as Record<string, { emoji: string; type?: string; users: string[]; count: number }>)
                                                    );
                            
                                                    // ✅ total reactors across all types
                                                    const totalReactors = grouped.reduce((sum, g) => sum + g.count, 0);
                            
                                                    const HoverButton = () => {
                                                      return (
                                                        <>
                                                          {(Object.keys(reactionIcons2) as ReactionType[]).map((type) => (
                                                            <div className="" key={type}>
                                                              <Badge content="" shape="circle" color="success" variant="flat">
                                                                <Button
                                                                  onClick={() => handleReact(msg, "", type)} // no need for template string
                                                                  variant="flat"
                                                                  size="sm"
                                                                  radius="sm"
                                                                  isIconOnly
                                                                  startContent={reactionIcons2[type]}
                                                                  color="success"
                                                                />
                                                              </Badge>
                                                            </div>
                                                          ))}
                                                        </>
                                                      );
                                                    };
                            
                            
                                                    return (
                                                      <div className="flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                          {grouped.map((reaction, i) => (
                                                            <div
                                                              key={i}
                                                              className="flex flex-row items-center gap-1 text-xs bg-white px-2 py-1 rounded shadow"
                                                            >
                                                              <div>
                                                                <div>
                                                                  {Object.keys(reactionIcons).map((typ) => {
                                                                    return (<div key={typ}>
                                                                      {typ === reaction.type && (<>
                                                                        <Badge content={reaction.count} shape="circle" color="success" variant="flat">
                                                                          <Tooltip className="flex flex-row gap-1" key={typ} content={<HoverButton />} placement="bottom">
                                                                            <Button size="sm" color="success" variant="flat" startContent={reactionIcons[typ]} isIconOnly />
                                                                          </Tooltip>
                                                                        </Badge>
                                                                      </>)}
                                                                    </div>)
                                                                  })}
                                                                </div>
                                                              </div>
                            
                                                              <div>
                                                                {reaction.users.length > 0 && (
                                                                  <span className="text-gray-600">
                                                                    {reaction.users.join(", ")}
                                                                  </span>
                                                                )}
                                                              </div>
                            
                                                            </div>
                                                          ))}
                                                        </div>
                            
                                                        <div className="text-xs text-gray-600">
                                                          Total reactors: {totalReactors}
                                                        </div>
                                                      </div>
                                                    );
                                                  })()} */}
                            
                                                  {/*  */}
                                                  {/*  */}