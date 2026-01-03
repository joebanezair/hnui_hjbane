import React, { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import { Card } from "@heroui/card";
import { Avatar } from "@heroui/avatar";
import { Tooltip } from "@heroui/tooltip";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal";
import { HiUsers } from "react-icons/hi2";
import ChatWindow from "./ChatWindow";
import { useProfile, useProfileMain } from "../../exportableprofile/ExportableFunctions";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export const ChatPublicUsers = () => {

  const { profile } = useProfileMain();

  const [users, setUsers] = useState<any[]>([]);
  const [activeChatUser, setActiveChatUser] = useState<string | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const response = await fetch(`${API_BASE}/auth/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUsers();
  }, []);

  const openChat = (userId: string) => {
    setActiveChatUser(userId);
    setModalOpen(true);
  };

  const closeChat = () => {
    setModalOpen(false);
    setActiveChatUser(null);
  };

  return (
    <div>
      <div className="mb-2 flex gap-1 justify-between flex-row">
        <Button
          size="sm"
          style={{ borderWidth: 2 }}
          className="text-md border border-gray-700 bg-black text-white border-gray-700"
          variant="bordered"
          radius="sm"
          startContent={<HiUsers />}
        >
          Users
        </Button>
      </div>

      <div className="h-screen overflow-y-auto flex flex-col gap-1 scrollbar-hide">
        {users.map((user) => (
          <Card
            key={user._id}
            radius="sm"
            shadow="none"
            className="p-4 border-none bg-gray-50 cursor-pointer hover:bg-blue-50"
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
          </Card>
        ))}
      </div>

      {/* Modal opens only after click */}
      <Modal hideCloseButton isOpen={isModalOpen} className="p-0 py-0 pt-0" radius="none" onOpenChange={setModalOpen} size="lg">
        <ModalContent>
          {(close) => (
            <>
              <ModalBody className="p-0 pb-0">
                {activeChatUser && (<>
                  <ChatWindow receiverId={activeChatUser} currentUser={profile?._id} />
                </>)}
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

    </div>
  );
};


