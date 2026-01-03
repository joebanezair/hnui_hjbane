"use client"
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
import { HiUsers } from "react-icons/hi2";
import { FaGlobeAfrica } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

import ChatWindow from "./ChatWindow";
import { SearBarDesign } from "./SearchBar";
import { ChatPublicUsers } from "./ChatPublicUsers";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  profileImage?: string;
}

interface ChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatComponent({ isOpen, onClose }: ChatProps) {
  const [profile, setProfile] = useState<any>(null);
  const [formData, setFormData] = useState({ firstName: "", lastName: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("friends");
  const [users, setUsers] = useState<User[]>([]);
  const [count, setCount] = useState<number | null>(null); 

  useEffect(() => {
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

    fetchProfile();
  }, []);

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
  }, []);

  const ShowMyFriends = () => (
    <div>
      <h1>Friends Users</h1>
    </div>
  );

  return (
    <Modal
      size="sm" hideCloseButton
      isOpen={isOpen} radius="none"
      onOpenChange={onClose}
      scrollBehavior="inside"
    >
      <ModalContent>
        {(close) => (
          <>
            <ModalHeader>
              <div className="flex w-full flex-col items-start gap-1">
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
                    <Button
                      isIconOnly
                      size="sm"
                      variant="solid"
                      className="border-none bg-gray-200 hover:text-blue-700 hover:bg-green-50 border-gray-700"
                      startContent={<MdOpenWith size={20} />}
                    />
                  </div>
                </div>
                <div className="w-full flex flex-col gap-4 mr-5">
                  <SearBarDesign />
                  <div className="flex flex-row items-center gap-1">
                    <Button
                      size="sm"
                      onPress={() => setActiveTab("friends")}
                      variant="solid"
                      className="border bg-transparent hover:text-blue-700 hover:bg-green-50 border-gray-700"
                      startContent={<HiUsers size={20} />}
                    >
                      Friends
                      <span className="font-bold text-blue-500">{count}</span>
                    </Button>
                    <Button
                      isIconOnly
                      size="sm"
                      onPress={() => setActiveTab("public")}
                      variant="solid"
                      className="border bg-transparent hover:text-blue-700 hover:bg-green-50 border-gray-700"
                      startContent={<FaGlobeAfrica size={20} />}
                    />
                  </div>
                </div>
              </div>
            </ModalHeader>

            <ModalBody className="border-t border-b py-4 border-gray-300">
              {activeTab === "public" ? (
                <ChatPublicUsers />
              ) : (
                <ShowMyFriends />
              )}
            </ModalBody>

            <ModalFooter>
              <Button
                size="sm"
                onPress={close}
                variant="solid" style={{ borderBottomWidth: 2 }}
                className="border bg-transparent hover:text-blue-700 hover:bg-green-50 border-gray-700"
              // startContent={<IoClose size={20} />}
              >
                <span className="font-bold text-blue-500">Close Chat</span>
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
