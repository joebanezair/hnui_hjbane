"use client";
import React, { useEffect, useState } from "react";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
} from "@heroui/modal";
import { Button } from "@heroui/button";
import { Tooltip } from "@heroui/tooltip";
import { Card } from "@heroui/card";
import { Avatar } from "@heroui/avatar";
import { MdEditSquare, MdOpenWith } from "react-icons/md";
import { HiArrowsExpand } from "react-icons/hi";
import { HiUsers } from "react-icons/hi2";
import { FaGlobeAfrica } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { SearBarDesign } from "./searchbar";
import { UseProfileData } from "./variables";
import PublicClientChatUsers from "./public-chat-users";
import { IoArrowRedoCircleOutline } from "react-icons/io5";
import { LuExpand, LuShrink } from "react-icons/lu";

interface ChatProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function ChatClientModal({ isOpen, onClose }: ChatProps) {

    const { count, activeTab, setActiveTab, isFull, setIsFull } = UseProfileData();

    return (
        <>
            <Modal
                size={isFull ? "full" : "5xl"}
                hideCloseButton
                isOpen={isOpen}
                radius="none"
                onOpenChange={onClose}
                scrollBehavior="inside"
            >
                <ModalContent>
                    {(close) => (
                        <>
                            <ModalHeader>
                                <div className="flex w-full flex-col items-start gap-1">
                                    {/* Header row */}
                                    <div className="flex flex-row justify-between w-full">
                                        <h1>Chats</h1>
                                        <div className="flex flex-row items-center gap-1">
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="solid"
                                                className="border-none bg-gray-200 hover:text-blue-700 hover:bg-green-50 border-gray-700"
                                                startContent={<MdEditSquare size={20} />}
                                            />
                                            <Tooltip className="p-0 bg-transparent" content={<div style={{ marginTop: -2 }} className="text-sm px-2 bg-blue-300 text-black rounded-full" >
                                                {isFull ? "Shrink back" : "Expand to full"}
                                            </div>
                                            }
                                                placement="bottom"
                                            >
                                             <Button
                                                isIconOnly
                                                size="sm"
                                                variant="solid"
                                                onPress={() => setIsFull((prev) => !prev)}
                                                className="border-none bg-gray-200 hover:text-blue-700 hover:bg-green-50 border-gray-700"
                                                startContent={isFull ? <LuShrink size={20} /> : <LuExpand  size={20} />}
                                            />
                                            </Tooltip>
                                           
                                            <Tooltip className="p-0 bg-transparent" content={
                                                <div style={{ marginTop: -2 }} className="text-sm px-2 bg-blue-300 text-black rounded-full">Exit</div>
                                            } placement="bottom">
                                                <Button
                                                    isIconOnly
                                                    size="sm"
                                                    variant="flat" color="danger"
                                                    onPress={close}
                                                    startContent={<IoArrowRedoCircleOutline size={20} />}
                                                />
                                            </Tooltip>
                                        </div>
                                    </div>

                                    {/* Search + Tabs */}
                                    <div className="w-fit flex flex-row gap-1">
                                        <SearBarDesign />
                                        <div className="flex flex-row items-center gap-1">
                                            <Button
                                                size="sm"
                                                onPress={() => setActiveTab("friends")}
                                                variant="solid" radius="full"
                                                className="border bg-transparent hover:text-blue-700 hover:bg-green-50 border-gray-700"
                                                startContent={<HiUsers size={20} />}
                                            >
                                                Friends
                                                <span className="font-bold text-blue-500">{count}</span>
                                            </Button>
                                            <Button
                                                size="sm"
                                                onPress={() => setActiveTab("public")}
                                                variant="solid" radius="full"
                                                className="border bg-transparent hover:bg-red-50 border-gray-700"
                                                startContent={<FaGlobeAfrica size={20} />}
                                            >
                                                Public
                                                <span className="font-bold text-blue-500">{count}</span>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </ModalHeader>
                            <ModalBody className="max-h-screen min-h-[350px] border-t border-b py-0 px-0 border-gray-300">
                                {activeTab === "public" ? (<>
                                    <PublicClientChatUsers />
                                </>) : (<div>
                                    <div className="p-0">
                                      <PublicClientChatUsers />
                                    </div>
                                </div>)}
                            </ModalBody>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    );
}
