"use client";

import { Button } from "@heroui/button";
import { Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenu, NavbarMenuItem } from "@heroui/navbar";
import { siteConfig } from "../config/site";
import { BellRing, Home, Link, ListTodo, MapPin, MessageCircle, UserRoundPen } from "lucide-react";
import { Avatar } from "@heroui/avatar";
import { Tooltip } from "@heroui/tooltip";
import { useRouter } from "next/navigation";
import { RxHamburgerMenu } from "react-icons/rx";
import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
// import ChatComponentDrawer from "../../dashboard/dashboardcomponents/chat/ChatComponentDrawer";

export const AcmeLogo = () => ( //w-36
    <svg fill="none" height="39" viewBox="0 0 32 32" width="39">
        <path
            clipRule="evenodd"
            d="M17.6482 10.1305L15.8785 7.02583L7.02979 22.5499H10.5278L17.6482 10.1305ZM19.8798 14.0457L18.11 17.1983L19.394 19.4511H16.8453L15.1056 22.5499H24.7272L19.8798 14.0457Z"
            fill="currentColor"
            fillRule="evenodd"
        />
    </svg>
);

const LogoComponent = (
    <div className="flex flex-row gap-0 items-center">
        {/* Mobile */}
        <div className="flex sm:hidden">
            <Button variant="ghost" color="success" radius="sm" isIconOnly size="sm" style={{ borderWidth: 0 }}>
                <AcmeLogo />
            </Button>
        </div>

        {/* Desktop */}
        <div className="hidden sm:flex">
            <Button
                variant="bordered" className="bg-gradient-to-r from-green-500 to-yellow-400 border border-gray-700"
                color="success"
                radius="full"
                size="md"
                style={{ paddingLeft: 5, color: "white", paddingRight: 13, borderWidth: 2, border: "" }}
            >
                <AcmeLogo />
                <p className="font-bold text-inherit text-lg" style={{ marginLeft: -8 }}>
                    {siteConfig.name}
                </p>
            </Button>
        </div>
    </div>
);

const navItems = [
    { icon: <Home />, toolTip: "Home", path: "/dashboard" },
    { icon: <MessageCircle />, toolTip: "Messages", path: "/messages" },
    { icon: <MapPin />, toolTip: "Task Map", path: "/map" },
    { icon: <ListTodo />, toolTip: "TO-DO", path: "/todo" },
    { icon: <BellRing />, toolTip: "Notifications", path: "/notifications" },
];

const rightItems = [
    { icon: <UserRoundPen />, toolTip: "Profile", path: "/profile" },
];

const rightItemSmall = [
    { icon: <UserRoundPen />, toolTip: "Profile", path: "/profile" },
];
const navItemsSmall = [
    { icon: <Home />, toolTip: "Home", path: "/dashboard" },
    { icon: <ListTodo />, toolTip: "TO-DO", path: "/todo" },
    { icon: <BellRing />, toolTip: "Notifications", path: "/notifications" },
];

export default function NavigationBar() {
    const router = useRouter();

    // usdata
    const [profile, setProfile] = useState<any>(null);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ firstName: "", lastName: "" });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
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
                });
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [API_BASE]);
    // usdata

    return (
        <>
            {/* Desktop Navbar */}
            <Navbar style={{ borderBottomWidth: 1, borderStyle: "solid" }} isBordered className="hidden bg-green-0 items-center border-b border-gray-300 sm:flex w-full px-0 mx-0" isBlurred={false}>
                <NavbarBrand className="flex flex-start hidden sm:flex">{LogoComponent}</NavbarBrand>
                <NavbarContent className="hidden sm:flex gap-9" justify="start">
                    <NavbarItem className="w-full ">
                        <MainSearBarDesign />
                    </NavbarItem>
                </NavbarContent>
                <NavbarContent className="hidden sm:flex" justify="end">
                    {profile && (<>
                        {rightItems.map((item, index) => (
                            <NavbarItem key={index}>
                                <Tooltip content={item.toolTip} placement="bottom">
                                    {/* <Button
                                        color="success"
                                        radius="full"
                                        size="sm"
                                        className="border-gray-700 bg-black"
                                        variant="solid"
                                        isIconOnly
                                        style={{ borderWidth: 3, padding: 7, color: "white" }}
                                        onClick={() => router.push(item.path)}
                                    >
                                        {item.icon}
                                    </Button> */}
                                    {/* {profile?.firstName + " " + profile?.lastName} */}
                                    <div className="flex flex-row gap-3 items-center">
                                        <div>
                                            <Avatar
                                                radius="full"
                                                size="md"
                                                className="cursor-pointer"
                                                color="primary"
                                                onClick={() => {
                                                }}
                                                src={
                                                    profile?.profileImage
                                                        ? `${API_BASE.replace("/api", "")}${profile.profileImage}`
                                                        : "https://heroui.com/avatars/avatar-1.png"
                                                }
                                                style={{ backgroundSize: "cover" }}
                                            />
                                        </div>
                                        <div className="flex flex-col gap-0">
                                            <p className="text-x font-bold"><span className="text-green-400 ">{profile?.firstName+' '}</span>{profile?.lastName}</p>
                                            <p className="text-xs" style={{marginTop: -4}}>{`Email: `+profile?.email}</p>
                                        </div>
                                    </div>
                                </Tooltip>
                            </NavbarItem>
                        ))}
                    </>)}
                </NavbarContent>
            </Navbar>

            {/* Mobile Navbar */}
            <Navbar isBordered className="w-full flex sm:hidden px-0 mx-0" isBlurred={false}>
                <NavbarContent>
                    <div className="w-full flex sm:hidden justify-center gap-4">
                        {navItemsSmall.map((item, index) => (
                            <NavbarItem key={index}>
                                <Tooltip content={item.toolTip} placement="bottom">
                                    <Button
                                        color="primary"
                                        radius="md"
                                        size="md"
                                        className="border-none"
                                        variant="ghost"
                                        isIconOnly
                                        style={{ padding: 10 }}
                                        onClick={() => (window.location.href = item.path)}
                                    >
                                        {item.icon}
                                    </Button>
                                </Tooltip>
                            </NavbarItem>
                        ))}

                        {rightItemSmall.map((item, index) => (
                            <NavbarItem key={index}>
                                <Tooltip content={item.toolTip} placement="bottom">
                                    <Button
                                        color="primary"
                                        radius="md"
                                        size="md"
                                        className="border-none"
                                        variant="ghost"
                                        isIconOnly
                                        style={{ padding: 10 }}
                                        onClick={() => (window.location.href = item.path)}
                                    >
                                        {item.icon}
                                    </Button>
                                </Tooltip>
                            </NavbarItem>
                        ))}
                    </div>

                    <NavbarMenu>
                        {rightItemSmall.map((item, index) => (
                            <NavbarMenuItem key={`${item}-${index}`}>
                                <Link
                                    className="w-full"
                                    color={
                                        index === 2 ? "primary" : index === rightItemSmall.length - 1 ? "danger" : "foreground"
                                    }
                                    href="#"
                                    size="lg"
                                >
                                    {item.icon}
                                </Link>
                            </NavbarMenuItem>
                        ))}
                    </NavbarMenu>
                </NavbarContent>
            </Navbar>
        </>
    );
}


export const MainSearBarDesign = () => {
    const [query, setQuery] = useState("");

    return (<>
        <div style={{border:"none" }} className="flex flex-row gap-1 w-full
      rounded-lg border bg-gray-100 
      items-center p-1">
            <input
                type="text"
                color="primary"
                placeholder="Search..."
                style={{ borderStyle: "dashed" }}
                className="w-full text-sm p-1.5 
               rounded-lg border border-gray-700 
               focus:outline-none"
            />
            <Button isIconOnly radius="full" style={{ borderWidth: 3 }} onClick={() => console.log("Search:", query)}
                className="border border-gray-700 bg-black" color="success" variant="flat" size="sm">
                <FaSearch color="white" />
            </Button>
        </div>
    </>)
}