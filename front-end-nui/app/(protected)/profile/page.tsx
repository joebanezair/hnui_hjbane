"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Card, CardBody, CardFooter, CardHeader } from "@heroui/card";
import { FaEdit } from "react-icons/fa";
import { IoIosLogOut } from "react-icons/io";
import { Avatar } from "@heroui/avatar";
import NavigationBar from "../indoor_components/components/navigationBar";
import { Chip } from "@heroui/chip";
import { CiEdit } from "react-icons/ci";
import { FaHandPointer } from "react-icons/fa";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/modal";
import { Image } from "@heroui/image";
import { SiPointy } from "react-icons/si";
import { FaTrash } from "react-icons/fa6";
import { Tooltip } from "@heroui/tooltip";
import { ToastProvider, addToast } from "@heroui/toast";
import { IoLogOutSharp } from "react-icons/io5";
import { Badge } from "@heroui/badge";
import { TiExportOutline } from "react-icons/ti";

interface Profile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string; // new avatar field
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(true);
  const [formData, setFormData] = useState({
    firstName: "", lastName: "",
    email: "", password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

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
          email: data.email || "",
          password: "",
          confirmPassword: "",
        });
      } catch (err: any) {
        setError(err.message);
        addToast({
          title: "Failed to load profile",
          description: err.message,
          color: "danger",
          variant: "flat",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [API_BASE]);



  const handleLogout = () => {

    const confirmed = window.confirm("Are you sure you want to log out?");
    if (!confirmed) return;

    localStorage.removeItem("token");
    window.location.href = "/login";
  };


  // ✅ Put it RIGHT HERE (computed value)
  const passwordsMatch =
    formData.password.length > 0 &&
    formData.password === formData.confirmPassword;

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    if (formData.password && formData.password !== formData.confirmPassword) {
      return addToast({
        title: "Passwords do not match",
        description: "Please make sure both passwords are the same.",
        color: "danger",
        variant: "flat",
      });
    }

    // ✅ Only show password success if user actually entered a new password
    if (formData.password) {
      addToast({
        title: "Password changed",
        description: "Your password has been updated successfully.",
        color: "success",
        variant: "flat",
      });
    }
    try {
      const response = await fetch(`${API_BASE}/auth/edit`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to update profile");

      const updated = await response.json();
      setProfile(updated);
      setEditing(false);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const token = localStorage.getItem("token");
    if (!token || !e.target.files?.[0]) return;

    const formData = new FormData();
    formData.append("profileImage", e.target.files[0]); // must match backend field in the user schema

    try {
      const response = await fetch(`${API_BASE}/auth/avatar`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to upload avatar");

      const updated = await response.json();
      setProfile(updated);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAvatarDelete = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      // `${API_BASE}/auth/avatar`
      const response = await fetch(`${API_BASE}/auth/avatar`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (!response.ok) throw new Error("Failed to delete avatar " + ` ${API_BASE}/auth/avatar` + localStorage.getItem("token"));

      const updated = await response.json();
      setProfile(updated.user);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    }
  };


  if (loading) return <p className="text-center mt-10">Loading profile...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">Error: {error}</p>;
  document.title = profile?.firstName + " " + profile?.lastName;
  return (<>
    <div>
      <NavigationBar />
      <Card className="p-4 w-full sm:w-3/4 mx-auto my-2 rounded-sm" shadow="none" radius="none">
        <div className="flex justify-between items-top-center">
          <Card className="flex flex-col gap-2 p-0 pb-2" radius={"sm"} shadow="sm">
            <div>

              <div className="w-fit mx-auto">
                <img
                  alt="HeroUI hero Image"
                  src={
                    profile?.profileImage
                      ? `${API_BASE.replace("/api", "")}${profile.profileImage}`
                      : "https://heroui.com/avatars/avatar-1.png"
                  }
                  className="rounded-none w-[250px] h-[100px] object-cover object-center"
                />

                <Badge isOneChar color="success" placement="bottom-right">
                  <Tooltip content="Edit Photo" placement="bottom">
                    <Avatar
                      isBordered
                      radius="full"
                      size="lg"
                      className="cursor-pointer mt-[-40] ml-5"
                      color="success"
                      onClick={() => {
                        onOpen();
                      }}
                      src={
                        profile?.profileImage
                          ? `${API_BASE.replace("/api", "")}${profile.profileImage}`
                          : "https://heroui.com/avatars/avatar-1.png"
                      }
                      style={{ backgroundSize: "cover" }}
                    />
                  </Tooltip>
                </Badge>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="font-bold" style={{ textAlign: "center" }}>{profile?.firstName} {profile?.lastName}</p>
              <Chip className="mx-auto" variant="flat" color="default">
                <p>{profile?.email}</p>
              </Chip>
            </div>
            <CardFooter className="flex justify-between items-center pt-2">
              <Tooltip content={editing ? "Close" : "Edit Profile"} placement="bottom">
                <Button
                  startContent={<CiEdit fontSize={18} />}
                  variant="light"
                  color={editing ? "danger" : "primary"}
                  size="sm"
                  onClick={() => setEditing(prev => !prev)}
                  radius="sm"
                >
                  {editing ? "Close" : "Edit"}
                </Button>
              </Tooltip>
              <div>

              </div>
            </CardFooter>
          </Card>

          <div className="flex flex-col" style={{ alignItems: "baseline", backgroundColor: "transparent" }}>
            <Tooltip content={"Log Out"} placement="bottom">
              <Button
                startContent={<TiExportOutline fontSize={18} />}
                onClick={() => handleLogout()}
                className='w-fit px-2 border rounded-md border-gray-300 hover:border-gray-500'
                radius='sm' variant="bordered"
                size='sm' color="default">
                <span className='pl-0'>{"Logout"}</span>
              </Button>
            </Tooltip>
            <div></div>
          </div>
        </div>

        {isOpen && (<>
          <Modal isOpen={isOpen} className="w-fit" placement="center" radius="sm" onOpenChange={onOpenChange} size="md">
            <ModalContent>
              {(onClose) => (
                <>
                  <div className="flex flex-col gap-2">
                    <ModalHeader className="pb-0 pt-2 px-4 flex-col items-start">
                    </ModalHeader>
                    <ModalBody className="overflow-visible py-2">
                      <Image
                        src={
                          profile?.profileImage
                            ? `${API_BASE.replace("/api", "")}${profile.profileImage}`
                            : "https://heroui.com/avatars/avatar-1.png"
                        }
                        alt="Profile image"
                        radius="sm"
                        onClick={() => fileInputRef.current?.click()}
                        className="
                          w-[60vw] h-[60vw]   /* default for mobile */
                          md:w-[40vw] md:h-[40vw] /* medium screens */
                          lg:w-[30vw] lg:h-[30vw] /* large screens */
                          object-cover cursor-pointer
                        "
                      />
                      <div style={{ fontSize: 12, color: "GrayText" }} className="flex flex-row items-center"><FaHandPointer className="mr-2" />Tap image to replace::</div>
                    </ModalBody>
                    <Input
                      type="file"
                      size="sm"
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="hidden w-fit"
                      label="Choose Files"
                      labelPlacement="outside"

                      onChange={handleAvatarUpload}
                      ref={fileInputRef}
                    />
                  </div>
                  <ModalFooter>
                    <Button startContent={<FaTrash />} variant="flat" radius="sm" color="danger" size="sm" onClick={handleAvatarDelete}>
                      Delete Avatar
                    </Button>
                  </ModalFooter>
                </>
              )}
            </ModalContent>
          </Modal>
        </>)}
      </Card>
    </div>

    {editing && (
      <Card
        shadow="none"
        className="p-4 w-full sm:w-3/4 mx-auto my-2 rounded-sm p-3 gap-2"
        radius="sm"
      >
        {/* Name Fields */}
        <div className="flex flex-row gap-2">
          <Input
            label="First Name"
            labelPlacement="outside-left"
            variant="bordered"
            value={formData.firstName}
            className="w-fit my-1"
            onChange={(e) =>
              setFormData({ ...formData, firstName: e.target.value })
            }
          />
          <Input
            label="Last Name"
            labelPlacement="outside-left"
            variant="bordered"
            value={formData.lastName}
            className="w-fit my-1"
            onChange={(e) =>
              setFormData({ ...formData, lastName: e.target.value })
            }
          />
        </div>

        {/* Email */}
        <div className="flex flex-row gap-2">
          <Input
            label="Change Email"
            labelPlacement="outside-left"
            variant="bordered"
            type="email"
            value={formData.email}
            className="w-fit my-1"
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
        </div>

        {/* ✅ Password Change Section */}
        <div className="w-fit flex flex-row gap-2 pt-4">

          <Input
            label="New Password"
            labelPlacement="outside-left"
            variant="bordered"
            type="password"
            value={formData.password}
            color={
              formData.password.length === 0
                ? "default"
                : passwordsMatch
                  ? "success"
                  : "danger"
            }
            className="w-full my-1"
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />

          <Input
            label="Confirm Password"
            labelPlacement="outside-left"
            variant="bordered"
            type="password"
            value={formData.confirmPassword}
            color={
              formData.confirmPassword.length === 0
                ? "default"
                : passwordsMatch
                  ? "success"
                  : "danger"
            }
            className="w-full my-1"
            onChange={(e) =>
              setFormData({ ...formData, confirmPassword: e.target.value })
            }
          />

        </div>

        {/* Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            startContent={<FaEdit />}
            variant="flat"
            size="sm"
            radius="sm"
            color="primary"
            onClick={handleSave}
          >
            Save
          </Button>
          <Button variant="light" size="sm" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </div>
      </Card>
    )}


    {ProfileEdit()}
  </>);
}


const ProfileEdit = () => {
  return (
    <>

    </>
  );
};


