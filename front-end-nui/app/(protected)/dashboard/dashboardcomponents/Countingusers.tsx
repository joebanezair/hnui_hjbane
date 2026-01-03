
"use client"; // Next.js App Router client component

import { LoginTextData } from "@/apptexts/TextAndLanguage";
import { Chip } from "@heroui/chip";
import { Tooltip } from "@heroui/tooltip";
import { FiUsers } from "react-icons/fi";
import React, { useEffect, useState } from "react";
import { Avatar } from "@heroui/avatar";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";
import { Button } from "@heroui/button";
import { TiUserAdd, TiUserDelete } from "react-icons/ti";
import { Input } from "@heroui/input";
import { FaEye, FaSearch } from "react-icons/fa";
import { FaEyeSlash, FaUserCheck } from "react-icons/fa6";
import { HiUsers } from "react-icons/hi2";

interface GigFile {
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
}

interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  profileImage?: string;
}

export default function UserCount() {
  const [count, setCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const [isFollowed, setIsFollowed] = React.useState<string>("");
  const [usersShow, setUsersShow] = React.useState(true);
  const [users, setUsers] = useState<User[]>([]);

  const [error, setError] = useState("");

  // ✅ Fetch profile data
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

      if (!response.ok) throw new Error("Failed to fetch users");

      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []); // ✅ always an array
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  // ✅ Fetch user count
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
    fetchProfile();
    fetchCount();
  }, [API_BASE]);

  if (loading) return <p>Loading user count...</p>;

  return (
    <>
      <>
        <SearBarDesign />
      </>
      <div className="flex flex-row gap-2">
        <Tooltip placement="bottom" content={`${LoginTextData.NumberOfUsers} ${count}`}>
          <Button variant="flat" color="primary"
            className="text-xs bg-black text-white border border-gray-700" radius="full"
            startContent={usersShow ? <FaEyeSlash fontSize={20} /> : <HiUsers fontSize={20} />}
            size="sm" onPress={() => {
              setUsersShow(prev => !prev)
            }}>
            {usersShow ? `show users ${count}` : `hide users ${count}`}
          </Button>
        </Tooltip>
      </div>

      {!usersShow && (<>
      {/* max-h-[300px] */}
        <div style={{ borderStyle: "dashed" }} className="border-b
             h-fit
             overflow-x-auto    
             scrollbar-hide  
             border-t border-gray-700 my-2">
          <div
            className="
              flex flex-row gap-2 p-4 
            ">
            {users.map((user, idx) => (
              <Card radius="sm" shadow="none" className="p-4 pt-6 border min-w-fit bg-green-0 border-gray-700" style={{ borderBottomWidth: 2 }} key={user._id ?? idx}>
                <div className="flex gap-2 flex-col">
                  {/* className="flex flex-row justify-between gap-3 items-top-center" */}
                  <div className="flex flex-col gap-2 items-center">
                    <img
                      className="w-15 h-15 rounded-full border-gray-700 object-cover"
                      alt="User Avatar" style={{borderWidth: 2}}
                      src={
                        user?.profileImage
                          ? `${API_BASE.replace("/api", "")}${user.profileImage}`
                          : "https://heroui.com/avatars/avatar-1.png"
                      }
                    />
                    <div className="flex flex-col gap-1 items-center justify-center">
                      <h4 style={{textAlign:"center"}}
                        className="text-small text-centerhover:font-bold cursor-pointer font-bold leading-none text-default-600 hover:underline hover:text-default-800"
                      >
                        {user.firstName} {user.lastName}
                      </h4>

                      <h5 className="text-small tracking-tight text-default-400">{user.email}</h5>
                    </div>
                  </div>

                </div>
                <div className="flex mt-2 flex-wrap gap-1">
                  <Button
                    className={isFollowed === user._id ? "border border-gray-700 font-bold bg-black text-white text-xs" : "text-white border border-gray-700 bg-black text-xs"}
                    color="default"
                    radius="full"
                    size="sm" startContent={isFollowed === user._id ? <FaUserCheck fontSize={16} /> : <TiUserAdd fontSize={16} />}
                    style={{}}
                    variant={isFollowed === user._id ? "bordered" : "bordered"}
                    onPress={() => setIsFollowed(isFollowed === user._id ? "" : user._id)}>
                    {isFollowed === user._id ? "Followed" : "Follow"}
                  </Button>
                  <Button
                    className="mt-0 border text-xs font-bold border-gray-700" radius="full" variant="light"
                    color="default" size="sm">
                    Remove
                  </Button>
                </div>
              </Card>
            ))}
          </div>

        </div>
      </>)}
    </>
  );
}


export const SearBarDesign = () => {

  return (<>
    <div className="flex flex-row gap-1 w-fit
      rounded-lg border-none bg-gray-100 
      mb-2
      items-center p-1">
      <input
        type="text"
        color="primary"
        placeholder="Find People..."
        style={{borderStyle:"dashed"}}
        className="w-fit text-sm p-1.5 
               rounded-lg border border-gray-700 
               focus:outline-none"
      />
      <Button isIconOnly radius="full"
        className="border bg-black border-gray-700 " style={{borderWidth: 2}} color="success" variant="flat" size="sm">
        <FaSearch color="white" />
      </Button>
    </div>
  </>)
}