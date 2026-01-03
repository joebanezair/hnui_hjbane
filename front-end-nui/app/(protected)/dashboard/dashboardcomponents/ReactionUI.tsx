"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import { addToast } from "@heroui/toast";
import { Tooltip } from "@heroui/tooltip";
import { Badge } from "@heroui/badge";
import { Modal, ModalBody, ModalHeader, ModalFooter, useDisclosure, ModalContent } from '@heroui/modal';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/table";
import {
  FaRegThumbsUp,   // Like
  FaRegThumbsDown, // Unlike
  FaRegLaughBeam,  // Haha
  FaRegGrinStars,  // Proud
  FaRegHeart       // Heart
} from "react-icons/fa";
import { Chip } from "@heroui/chip";

interface ReactionProps {
  gigId: string;
}

interface ReactionCount {
  type: string;
  count: number;
}

interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  profileImage?: string;
}


const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
const ReactionUI: React.FC<ReactionProps> = ({ gigId }) => {
  const [userReaction, setUserReaction] = useState<string | null>(null);
  const [reactionCounts, setReactionCounts] = useState<ReactionCount[]>([]);
  const [hoveredReaction, setHoveredReaction] = useState<string | null>(null);

  // ✅ Fetch current user's reaction
  useEffect(() => {
    const fetchUserReaction = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/react/${gigId}/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUserReaction(data?.type || null);
        }
      } catch (err) {
        console.error("Error fetching user reaction:", err);
      }
    };
    if (gigId) fetchUserReaction();
  }, [gigId, API_BASE]);


  // ✅ Fetch reaction counts
  useEffect(() => {
    const fetchReactionCounts = async () => {
      try {
        const res = await fetch(`${API_BASE}/react/${gigId}/reactions/counts`);
        if (res.ok) {
          const data = await res.json();
          const counts = Array.isArray(data) ? data : data.counts || [];
          setReactionCounts(counts);
        }
      } catch (err) {
        console.error("Error fetching reaction counts:", err);
      }
    };
    if (gigId) fetchReactionCounts();
  }, [gigId, API_BASE]);

  // ✅ React to a gig
  const reactToGig = async (type: string) => {
    try {
      const token = localStorage.getItem("token");

      if (userReaction === type) {
        // Remove reaction
        const res = await fetch(`${API_BASE}/react/${gigId}/react`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setUserReaction(null);
          // addToast({ title: "Reaction removed 🗑️", description: `Your ${type} reaction was removed`, color: "success" });
        }
      } else {
        // Add/update reaction
        const res = await fetch(`${API_BASE}/react/${gigId}/react`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ type }),
        });
        if (res.ok) {
          const data = await res.json();
          setUserReaction(data.reaction.type);
          // addToast({ title: "Reaction added 🎉", description: `You reacted with ${type}`, color: "success" });
        }
      }

      // Refresh counts
      const countsRes = await fetch(`${API_BASE}/react/${gigId}/reactions/counts`);
      if (countsRes.ok) {
        const countsData = await countsRes.json();
        const counts = Array.isArray(countsData) ? countsData : countsData.counts || [];
        setReactionCounts(counts);
      }
    } catch (err) {
      // addToast({ title: "Reaction failed ❌", description: "Something went wrong.", color: "danger" });
    }
  };

  // ✅ Icons
  const reactionIcons: Record<string, JSX.Element> = {
    Like: <FaRegThumbsUp fontSize={18} />,
    Unlike: <FaRegThumbsDown fontSize={18} />,
    Haha: <FaRegLaughBeam fontSize={18} />,
    Proud: <FaRegGrinStars fontSize={18} />,
    Heart: <FaRegHeart fontSize={18} />,
  };

  const ReactHover = () => {
    return (<>
      <div className="flex flex-row gap-1 p-2">
        {Object.keys(reactionIcons).map((type) => {
          const count = reactionCounts.find((r) => r.type === type)?.count || 0;
          const isActive = userReaction === type;
          return (
            <Tooltip key={type} content={type} placement="bottom">
              <Badge
                content={count}
                color={isActive ? "primary" : "default"}
                variant="solid"
                size="sm"
                placement="bottom-right"
              >
                <Button
                  onClick={() => reactToGig(type)}
                  variant="flat"
                  size="sm"
                  radius="sm"
                  isIconOnly
                  startContent={reactionIcons[type]}
                  color={isActive ? "success" : "default"}
                />
              </Badge>
            </Tooltip>
          );
        })}
      </div>
    </>)
  }

  const ReactionBadge = () => {
    return (<>
      <div style={{ fontSize: 12 }} className="text-sm text-gray-700">
        <p><span className="font-bold">{reactionCounts.length > 0 ? reactionCounts.length : 0}</span></p>
      </div>
    </>);
  }

  return (
    <div className="flex gap-2 items-center">
      <div className="relative">
        <Badge content={<ReactionBadge />} placement="bottom-right">
          <Tooltip content={<ReactHover />} className="p-0 border border-green-700" placement="bottom">
            <Button size="sm"
              className="border text-gray-700 border-gray-700"
              variant={userReaction ? "ghost" : "ghost"} isIconOnly
              startContent={reactionIcons[hoveredReaction || userReaction || "Like"]}
              color={userReaction ? "success" : "default"}
              onClick={() => reactToGig(userReaction || "Like")}
              radius="sm">
            </Button>
          </Tooltip>
        </Badge>
      </div>

    </div>
  );
};




export const ReactionView: React.FC<ReactionProps> = ({ gigId }) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [userReaction, setUserReaction] = useState<string | null>(null);
  // const [hoveredReaction, setHoveredReaction] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [reactionCounts, setReactionCounts] = useState<
    { type: string; count: number }[]
  >([]);
  const [reactionUsers, setReactionUsers] = useState<
    {
      _id: string;
      user: string;
      type: string;
      gig: string;
      email: string
    }[]
  >([]);

  const fetchUserReaction = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/react/${gigId}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUserReaction(data?.type || null);
      }
    } catch (err) {
      console.error("Error fetching user reaction:", err);
    }
  };

  const fetchReactionUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/react/${gigId}/reactions`);
      if (res.ok) {
        const data = await res.json();
        const users = Array.isArray(data.reactions) ? data.reactions : [];
        setReactionUsers(users);
      }
    } catch (err) {
      console.error("Error fetching reaction users:", err);
    }
  };

  const fetchReactionCounts = async () => {
    try {
      const res = await fetch(`${API_BASE}/react/${gigId}/reactions/counts`);
      if (res.ok) {
        const data = await res.json();
        const counts = Array.isArray(data) ? data : data.counts || [];
        setReactionCounts(counts);
      }
    } catch (err) {
      console.error("Error fetching reaction counts:", err);
    }
  };

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/auth/users`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch profile");
      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch reaction counts
  useEffect(() => {
    if (gigId) fetchReactionUsers();
    if (gigId) fetchUserReaction();
    if (gigId) fetchProfile();
    if (gigId) fetchReactionCounts();
  }, [gigId, API_BASE]);



  const reactionIcons: Record<string, JSX.Element> = {
    Like: <FaRegThumbsUp fontSize={18} />,
    Unlike: <FaRegThumbsDown fontSize={18} />,
    Haha: <FaRegLaughBeam fontSize={18} />,
    Proud: <FaRegGrinStars fontSize={18} />,
    Heart: <FaRegHeart fontSize={18} />,
  };

  type Row = {
    key: string;
    profileImage: JSX.Element;
    name: string;
    email?: string;
  };

  // Build a dictionary: userId -> reactions[]
  const reactionMap = reactionUsers.reduce(
    (acc, r) => {
      // If this userId doesn't exist yet in the accumulator, initialize it with an empty array
      if (!acc[r.user]) acc[r.user] = [];

      // Push the current reaction object into the array for this userId
      acc[r.user].push(r);

      // Return the accumulator so reduce can continue building it
      return acc;
    },
    // Initial value: an empty object typed as a dictionary
    {} as Record<string, typeof reactionUsers>
  );


  return (<>
    <div>
      <div className='responsive-row'>
        <div className="text-sm text-gray-700" style={{ fontSize: 12 }}>
          <Chip onClick={onOpen} startContent={<FaRegThumbsUp />}
            size="sm" variant="light" color="primary" radius="none"
            style={{}} className="flex px-2 border-b cursor-pointer hover:font-bold border-gray-700 flex-row items-center">Reactions
            <span className="text-sm pl-1 font-bold" style={{ fontSize: 12 }}>{reactionCounts.length > 0 ? reactionCounts.length : 0}</span>
          </Chip>
        </div>
      </div>
    </div>

    {/*  */}
    <Modal hideCloseButton isOpen={isOpen} onOpenChange={onOpenChange} size="xl" radius="none">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader><span className="text-sm">People who reacted from this Gig</span></ModalHeader>
            <ModalBody>
              <div className="space-y-4">
                {/* ✅ Total reactions */}
                <div className="font-bold text-gray-800">
                  Reactors:{" "}
                  {reactionCounts.reduce((acc, r) => acc + r.count, 0)}
                </div>

                {/* ✅ Loop by category */}

                <div className="flex flex-wrap gap-2">
                  {reactionCounts.map((rc) => (
                    <Button
                      key={rc.type}
                      variant="bordered"
                      size="sm"
                      color={
                        rc.type === "Like"
                          ? "primary"
                          : rc.type === "Unlike"
                            ? "warning"
                            : rc.type === "Haha"
                              ? "secondary"
                              : rc.type === "Proud"
                                ? "success"
                                : rc.type === "Heart"
                                  ? "danger"
                                  : "danger"
                      } 
                      style={{borderBottomWidth: 2}}
                      className="flex border border-gray-700 items-center gap-2 px-3 py-1">
                      {reactionIcons[rc.type]}
                      <span className="text-sm text-gray-700">{rc.type}</span>
                      <span className="ml-auto text-gray-700 font-bold">{rc.count}</span>
                    </Button>
                  ))}
                </div>


                {/* ✅ Users who reacted */}
                <div className="pt-4">
                  <div className="font-bold text-gray-800 mb-2">
                    Users who reacted:
                  </div>
                  {reactionUsers.length === 0 ? (
                    <div className="text-sm text-gray-500">No reactions yet.</div>
                  ) : (
                    <div className="space-y-0">
                      {users.map((usrs) => {
                        const reactions = reactionMap[usrs._id]; // cache lookup
                        // Skip rendering if no reactions
                        if (!reactions || reactions.length === 0) return null;
                        return (
                          <div className="border-b p-2 border-gray-300" key={usrs._id}>
                            <div className="flex flex-row gap-1 w-full justify-between items-center">
                              {/* User avatar + email */}
                              <div className="flex flex-row gap-3 items-center">
                                <img
                                  src={
                                    usrs?.profileImage
                                      ? `${API_BASE.replace("/api", "")}${usrs.profileImage}`
                                      : "https://heroui.com/avatars/avatar-1.png"
                                  }
                                  alt={usrs.firstName}
                                  className="w-6 h-6 rounded-full object-cover"
                                />
                                <div>{usrs.email}</div>
                              </div>

                              {/* Reaction icons */}
                              <div className="flex flex-row gap-1">
                                {reactions.map((r) => (
                                  <span key={r._id}>{reactionIcons[r.type]}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                    </div>
                  )}
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button color="secondary" variant="bordered"
                style={{ borderBottomWidth: 2 }}
                className="border border-gray-700" size="sm" onPress={onClose}>
                Close
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>

  </>);
}

export default ReactionUI;



