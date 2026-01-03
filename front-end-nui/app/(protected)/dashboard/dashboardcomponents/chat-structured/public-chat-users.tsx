import React, { useState } from 'react'
import { UseProfileData } from './variables';
import { Card } from '@heroui/card';
import { Avatar } from '@heroui/avatar';
import { Button } from '@heroui/button';
import { HiUsers } from "react-icons/hi2";
import "./../blog.css";
import ChatWindow from './ChatWindow';
import { BsPersonFillAdd, BsPersonFillSlash } from 'react-icons/bs';

export default function PublicClientChatUsers() {
    const {
        users,
        API_BASE,
        activeChatUser,
        profile, openChat,
        showUsers, setShowUsers
    } = UseProfileData();

    // 👈 toggle state

    const ReturnPublicUsers = () => {
        return (
            <div className="flex flex-col gap-1">
                {users.map((user) => (
                    <div
                        key={user._id} style={{ borderBottomWidth: 2 }}
                        onClick={() => openChat(user._id)}
                        className="p-3 flex flex-col gap-2 border rounded-lg border-blue-100 cursor-pointer hover:bg-blue-50"
                    >
                        <div className="flex items-center gap-3">
                            <Avatar
                                radius="full"
                                className="w-13 h-13 object-cover"
                                alt="User Avatar"
                                src={
                                    user?.profileImage
                                        ? `${API_BASE.replace("/api", "")}${user.profileImage}`
                                        : "https://heroui.com/avatars/avatar-1.png"
                                }
                            />
                            <div className="flex flex-col gap-0 items-start justify-center">
                                <h4
                                    onClick={() => openChat(user._id)}
                                    className="text-small font-bold leading-none text-default-1000 hover:underline hover:text-default-800 cursor-pointer"
                                >
                                    {user.firstName} {user.lastName}
                                </h4>
                                <p style={{ fontSize: 12 }}>{user.email}</p>
                            </div>
                        </div>
                        <div>
                            <div className="flex flex-row gap-1">
                                <Button startContent={<BsPersonFillAdd size={20} />} style={{ borderBottomWidth: 2 }}
                                    color="primary" className="border border-blue-100" 
                                    radius="sm" variant="light" size="sm">
                                    Follow
                                </Button>
                                <Button startContent={<BsPersonFillSlash size={20} />} style={{ borderBottomWidth: 2 }}
                                    color="danger" className="border border-red-100" radius="sm" 
                                    variant="light" size="sm">
                                    Remove
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className='flex flex-row'>
            <div className='py-3 flex flex-col w-fit gap-1 border-r border-gray-300'>
                <div className='pb-3 px-3 mb-2 border-b border-gray-300'>
                    <Button
                        size="sm" radius='full'
                        variant="flat" startContent={<HiUsers size={20} />}
                        color={showUsers ? "primary" : "secondary"}
                        onPress={() => setShowUsers(prev => !prev)}
                    >
                        {showUsers ? "Hide Users" : "Show Users"}
                    </Button>
                </div>
                {/* h-screen h-[500px]*/}
                <div className='p-3 pt-0 left-side min-w-[350px]  overflow-y-auto scrollbar-hide'>
                    {showUsers && <ReturnPublicUsers />}
                </div>
            </div>
            <div className='right-side p-3 border-none border-gray-900 h-fit rounded-none w-full'>
                {activeChatUser ? (<div>
                    <ChatWindow receiverId={activeChatUser} currentUser={profile?._id} />
                </div>)
                    : (<div className='p-0 text-xss text-gray-600'>
                        Choose users : Ex. tap johndoe@gmail.com
                    </div>)}
            </div>
        </div>
    );
}
