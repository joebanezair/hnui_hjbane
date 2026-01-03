"use client";
import React, { useEffect, useState } from "react";
import {
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    useDisclosure,
} from "@heroui/modal";
import { Button, ButtonGroup } from "@heroui/button";
import { FaMessage, FaTrash } from "react-icons/fa6";
import { Avatar } from "@heroui/avatar";
import { Card, CardBody, CardFooter } from "@heroui/card";
import { FaCommentDots, FaEdit, FaRegEdit } from "react-icons/fa";
import { Chip } from "@heroui/chip";
import { Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/dropdown";
import { cn } from "@heroui/theme";
import { SlOptions } from "react-icons/sl";
import { Textarea } from "@heroui/input";
import { DeleteIcon } from "lucide-react";
import { BiEdit } from "react-icons/bi";
import "./blog.css";

interface Gig {
    _id: string;
    title: string;
    description: string;
    author: string;
}

interface CommentFormProps {
    gigId: string;
}

interface Comment {
    _id: string;
    text: string;
    author: { _id: string; username: string };
    createdAt: string;
}

interface User {
    _id: string;
    firstName?: string;
    lastName?: string;
    username?: string;
    email?: string;
    profileImage?: string;
}
export default function CommentAreaForm({ gigId }: CommentFormProps) {
    const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();
    const iconClasses = "text-xl text-default-500 pointer-events-none";
    const [gig, setGig] = useState<Gig | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [comment, setComment] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null); // 🔹 track edit target
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    

    // 🔹 Fetch gig + comments + user
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [gigRes, commentsRes, userRes] = await Promise.all([
                fetch(`${API_BASE}/gigs/${gigId}`),
                fetch(`${API_BASE}/gigs/${gigId}/comments`),
                fetch(`${API_BASE}/auth/users`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }),
            ]);

            if (!gigRes.ok || !commentsRes.ok || !userRes.ok) {
                throw new Error("Failed to fetch data");
            }

            const gigData: Gig = await gigRes.json();
            const commentsData: Comment[] = await commentsRes.json();
            const userData: User = await userRes.json();


            setUsers(Array.isArray(userData) ? userData : []);
            setGig(gigData);
            setComments(commentsData);
            setCurrentUser(userData);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };
    // 🔹 Save (create or update) comment
    const handleSave = async () => {
        if (!comment.trim()) return;

        try {
            const token = localStorage.getItem("token");
            let res;

            if (editingId) {
                // 🔹 UPDATE existing comment
                res = await fetch(`${API_BASE}/gigs/${gigId}/comments/${editingId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ text: comment }),
                });
            } else {
                // 🔹 CREATE new comment
                res = await fetch(`${API_BASE}/gigs/${gigId}/comments`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ text: comment }),
                });
            }

            if (!res.ok) throw new Error("Failed to save comment");
            const data = await res.json();
            const savedComment: Comment = data.comment || data;

            setComments((prev) =>
                editingId
                    ? prev.map((c) => (c._id === editingId ? savedComment : c)) // replace old
                    : [...prev, savedComment] // append new
            );

            // reset
            setComment("");
            setEditingId(null);
            onClose();
        } catch (err) {
            setError((err as Error).message);
        }
    };

    // 🔹 Fetch comments only (no modal needed)
    const fetchComments = async () => {
        try {
            const res = await fetch(`${API_BASE}/gigs/${gigId}/comments`);
            if (!res.ok) throw new Error("Failed to fetch comments");
            const data: Comment[] = await res.json();
            setComments(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (gigId) fetchData();
        if (gigId) fetchComments();
    }, [isOpen, gigId]);


    const handleEdit = (c: Comment) => {
        setComment(c.text);
        setEditingId(c._id); // 🔹 mark which comment is being edited
        onOpen();
    };

    const handleDelete = async (id: string) => {
        try {
            await fetch(`${API_BASE}/gigs/${gigId}/comments/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
            });
            setComments((prev) => prev.filter((c) => c._id !== id));
        } catch (err) {
            setError((err as Error).message);
        }
    };
    return (<>
        <div className="w-full flex
        p-2
        pt-0
        sm:p-4 
        flex-col">
            <div style={{ backgroundColor: "", borderRadius: 10 }}
                className="p-0 flex border border-gray-500 bg-green-none flex-col gap-1 my-2 mt-0 p-2 rounded-lg md:w-fit lg:w-full sm:w-full">
                <div className="flex flex-row gap-2 flex-wrap md:flex-nowrap">
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Write your comment..."
                        style={{ borderRadius: 10, fontSize: 12 }}
                        className="
                            border border-gray-600
                            p-2
                            transition-all duration-200
                            max-h-[40px]
                            w-full md:w-full   /* 🔹md:w-fit full width on small screens, fit on medium+ */
                            focus:max-h-[200px]
                            focus:outline-none
                            overflow-hidden
                            resize-none
                        "/>
                    <Button
                        color="success"
                        className="border border-gray-700"
                        onPress={handleSave}
                        variant="solid"
                        radius="md" size="sm"
                        isDisabled={!comment.trim() || loading}
                    >
                        {"Comment"}
                    </Button>
                </div>
                {comments.length > 0 ? (<>
                    <div className="text-xs px-2" style={{ fontSize: 12, color: "gray" }}>
                        {"comments "} <span className="font-bold">{comments.length}</span>
                    </div>
                    <div className="text-xs font-bold text-gray-700">
                        {"View all comments below"}
                    </div>
                </>) : (<>
                    <div className="text-xs px-2" style={{ fontSize: 12, color: "gray" }}>
                        {"comments first!"}
                    </div>
                </>)}
            </div>
            <div className=" 
                    space-y-1
                    max-h-[250px]       /* limit height to 400px */
                    overflow-y-scroll   /* enable vertical scrolling */
                    scrollbar-hide    /* hide scrollbar for cleaner look */">
                {comments.map((c) => {
                    return (<div key={c._id} style={{borderBottomWidth: 2}} className="p-0 border rounded-lg border-gray-700">
                        <div key={c._id} className="p-4 w-full ">
                            {users
                                .filter((usr) => usr._id === c.author._id) // ✅ only keep the author - w-full
                                .map((usr) => (<div key={usr._id} className="flex flex-row justify-between gap-2 w-full"> 
                                    <div className="flex w-full p-0 flex-row gap-2 items-top-center">
                                        <img
                                            className="w-8 h-8 rounded-full cursor-pointer"
                                            alt="User Avatar"
                                            onClick={() => {
                                                // handle avatar click here
                                            }}
                                            src={
                                                usr?.profileImage
                                                    ? `${API_BASE.replace("/api", "")}${usr.profileImage}`
                                                    : "https://heroui.com/avatars/avatar-1.png"
                                            }
                                            style={{ backgroundSize: "cover" }}
                                        />

                                        <div>
                                            <div className="flex flex-col gap-0 
                                                        text-xs">
                                                <div className="text-xs font-bold">{usr.firstName} {usr.lastName}</div>
                                                <p>
                                                    {new Date(c.createdAt).toLocaleDateString("en-US", {
                                                        month: "2-digit",
                                                        day: "2-digit",
                                                        year: "2-digit",
                                                    })}-
                                                    {new Date(c.createdAt).toLocaleTimeString("en-US", {
                                                        hour: "numeric",
                                                        minute: "2-digit",
                                                        hour12: true,
                                                    })}
                                                </p>
                                            </div>

                                            <Card radius="none" 
                                                shadow="none" style={{borderRadius: 10}}
                                                className="my-2 flex bg-green-none border border-gray-400 rounded-md items-center w-fit flex-row p-2 text-xs">
                                                <div>
                                                    {c.text}
                                                </div>
                                            </Card>
                                        </div>
                                    </div>

                                    <div>
                                        <div>
                                            {currentUser &&
                                                (currentUser._id === c.author._id ||
                                                    currentUser._id === gig?.author) && (
                                                    <div className="flex gap-1">
                                                        <>
                                                            <Dropdown size="sm">
                                                                <DropdownTrigger>
                                                                    <Button style={{ cursor: "pointer" }} 
                                                                        isIconOnly className="border border-gray-700"
                                                                        color="success" radius="sm" variant="flat"  size="sm"><SlOptions /></Button>
                                                                </DropdownTrigger>
                                                                <DropdownMenu aria-label="Dropdown menu with icons" variant="flat">
                                                                    <DropdownItem
                                                                        key="new"
                                                                        // onClick={() => setComment(c.text)}
                                                                        onClick={() => handleEdit(c)}
                                                                        startContent={<FaEdit className={iconClasses} />}
                                                                    >
                                                                        Edit
                                                                    </DropdownItem>
                                                                    <DropdownItem
                                                                        key="delete"
                                                                        className="text-danger"
                                                                        color="danger"
                                                                        onClick={() => handleDelete(c._id)}
                                                                        startContent={<FaTrash className={cn(iconClasses, "text-danger")} />}
                                                                    >
                                                                        Delete Comment
                                                                    </DropdownItem>
                                                                    <DropdownItem
                                                                        key="edit"
                                                                        startContent={<FaRegEdit className={iconClasses} />}
                                                                    >
                                                                        Reply
                                                                    </DropdownItem>
                                                                </DropdownMenu>
                                                            </Dropdown>
                                                        </>
                                                    </div>
                                                )}
                                        </div>
                                    </div>
                                </div>))}
                        </div>
                    </div>)
                })}
            </div>
        </div>

    </>)
}



export const CommentDataCount = ({ gigId }: CommentFormProps) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    const [comments, setComments] = useState<Comment[]>([]);


    const fetchComments = async () => {
        try {
            const res = await fetch(`${API_BASE}/gigs/${gigId}/comments`);
            if (!res.ok) throw new Error("Failed to fetch comments");
            const data: Comment[] = await res.json();
            setComments(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (gigId) fetchComments();
    }, [gigId]);

    return (<>

        <p className="text-xs" style={{ fontSize: 12 }}>
            <span className="font-bold">
                {comments.length > 0 ? comments.length : 0}
            </span>
        </p>

    </>)
}