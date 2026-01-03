import React, { useState, useEffect } from "react";

import {
    FaRegThumbsUp,   // Like
    FaRegThumbsDown, // Unlike
    FaRegLaughBeam,  // Haha
    FaRegGrinStars,  // Proud
    FaRegHeart       // Heart
} from "react-icons/fa";
import { FaRegFaceMeh } from "react-icons/fa6";

// types & interface
export interface User {
    _id: string;
    firstName?: string;
    lastName?: string;
    username?: string;
    email?: string;
    profileImage?: string;
}

export interface ChatProps {
    isOpen: boolean;
    onClose: () => void;
}

// Chat Window Client
export interface ChatWindowProps {
    receiverId: string;
    currentUser: string | undefined;
}

export interface Reaction {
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

export interface Message {
    _id: string;
    sender: { _id: string; profileImage?: string };
    receiver: { _id: string };
    content: string;
    createdAt: string;
    replyTo?: Message | string; // for reply indication
    reactions?: Reaction[];
}
// Chat Window Client

export type MessagePayload = {
    receiverId: string;
};

export const reactionIcons: Record<string, JSX.Element> = {
    Like: <FaRegThumbsUp fontSize={18} />,
    Unlike: <FaRegThumbsDown fontSize={18} />,
    Haha: <FaRegLaughBeam fontSize={18} />,
    Proud: <FaRegGrinStars fontSize={18} />,
    Heart: <FaRegHeart fontSize={18} />,
    Normal: <FaRegFaceMeh fontSize={18} />,
};

export type ReactionType = "Like" | "Unlike" | "Haha" | "Proud" | "Heart";
export const reactionIcons2: Record<ReactionType, JSX.Element> = {
    Like: <FaRegThumbsUp fontSize={18} />,
    Unlike: <FaRegThumbsDown fontSize={18} />,
    Haha: <FaRegLaughBeam fontSize={18} />,
    Proud: <FaRegGrinStars fontSize={18} />,
    Heart: <FaRegHeart fontSize={18} />,
};
// types & interface
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export function UseProfileData() {
    const [profile, setProfile] = useState<any>(null);
    const [formData, setFormData] = useState({ firstName: "", lastName: "" });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("friends");
    const [users, setUsers] = useState<User[]>([]);
    const [count, setCount] = useState<number | null>(null);

    //
    const [activeChatUser, setActiveChatUser] = useState<string | null>(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const [showUsers, setShowUsers] = useState(true);
    const [isFull, setIsFull] = useState(false);

    // Chat Window Client
    const [messages, setMessages] = useState<Message[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editContent, setEditContent] = useState("");
    const [replyTo, setReplyTo] = useState<Message | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [limit] = useState(20);
    const [hasMore, setHasMore] = useState(true);
    const [newMessage, setNewMessage] = useState("");
    const [hoveredReaction, setHoveredReaction] = useState<string | null>(null);

    // Chat Window Client Functions::
    const fetchMessages = async (receiverId: string, reset = false) => {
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


    const handleCreateMessage = async ({ receiverId }: MessagePayload) => {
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
    // Chat Window Client 


    // Example effect (optional)
    const fetchProfile = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/auth/profile`, {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!response.ok) throw new Error("Failed to fetch profile");

            const data = await response.json();
            setProfile(data);
            setFormData({
                firstName: data.firstName || "",
                lastName: data.lastName || "",
            });
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };


    // profile-2
    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${API_BASE}/auth/users`, {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) throw new Error("Failed to fetch users");
            const data = await response.json();
            setUsers(Array.isArray(data) ? data : []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchCount = async () => {
        try {
            const res = await fetch(`${API_BASE}/auth/count`);
            if (!res.ok) throw new Error("Failed to fetch user count");
            const data = await res.json();
            setCount(data.totalUsers);
        } catch (err) {
            console.error("Failed to fetch user count", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
        fetchCount();
        fetchProfile();
    }, []);

    // Chatting users
    const openChat = (userId: string) => {
        setActiveChatUser(userId);
        setModalOpen(true);
    };

    const closeChat = () => {
        setModalOpen(false);
        setActiveChatUser(null);
    };

    // Export all states, setters, and functions
    return {
        profile, setProfile,
        formData, setFormData,
        loading, setLoading,
        error, setError,
        activeTab, setActiveTab,
        count, setCount,
        users, setUsers,

        // Functions
        fetchUsers,
        fetchCount,
        openChat,
        closeChat,

        // boolean events
        activeChatUser, setActiveChatUser,
        isModalOpen, setModalOpen,
        API_BASE,
        showUsers, setShowUsers,
        isFull, setIsFull,

        // chat data
        messages, setMessages,
        editingId, setEditingId,
        editContent, setEditContent,
        replyTo, setReplyTo,
        searchTerm, setSearchTerm,
        page, setPage,
        limit,
        hasMore, setHasMore,
        newMessage, setNewMessage,
        hoveredReaction, setHoveredReaction,

    };

}
