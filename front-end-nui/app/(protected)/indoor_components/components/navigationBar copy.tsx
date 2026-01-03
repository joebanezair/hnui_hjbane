"use client";

import { Button } from "@heroui/button";
import { Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenu, NavbarMenuItem } from "@heroui/navbar";
import { siteConfig } from "../config/site";
import { BellRing, Home, Link, ListTodo, MapPin, MessageCircle, UserRoundPen } from "lucide-react";
import { Avatar } from "@heroui/avatar";
import { Tooltip } from "@heroui/tooltip";
import { useRouter } from "next/navigation";
import { RxHamburgerMenu } from "react-icons/rx";
import ChatComponentDrawer from "../../dashboard/dashboardcomponents/chat/ChatComponentDrawer";
// import ChatComponentDrawer from "../../dashboard/dashboardcomponents/chat/ChatComponentDrawer";

export const AcmeLogo = () => (
    <svg fill="none" height="36" viewBox="0 0 32 32" width="36">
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
                variant="solid"
                color="success"
                radius="full"
                size="sm"
                style={{ paddingLeft: 5, paddingRight: 13, border: "none" }}
            >
                <AcmeLogo />
                <p className="font-bold text-inherit text-sm" style={{ marginLeft: -8 }}>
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

    return (
        <>
            {/* Desktop Navbar */}
            <Navbar style={{borderBottomWidth: 1, borderStyle:"solid"}} isBordered className="hidden bg-green-0 border-b border-gray-300 sm:flex w-full px-0 mx-0" isBlurred={false}>
                <NavbarBrand className="flex flex-start hidden sm:flex">{LogoComponent}</NavbarBrand>
                <NavbarContent className="hidden sm:flex gap-9" justify="start">
                    {navItems.map((item, index) => (
                        <NavbarItem key={index}>
                            <Tooltip content={item.toolTip} placement="bottom">
                                <Button
                                    color="success"
                                    radius="md"
                                    size="sm"
                                    className="border-none text-gray-700"
                                    variant="light" isIconOnly
                                    style={{ padding: 6}}
                                    onClick={() => router.push(item.path)}>
                                    {item.icon}  
                                </Button>
                            </Tooltip>
                        </NavbarItem>
                    ))}
                    <NavbarItem>
                        <ChatComponentDrawer />
                    </NavbarItem>
                </NavbarContent>
                <NavbarContent className="hidden sm:flex" justify="end">
                    {rightItems.map((item, index) => (
                        <NavbarItem key={index}>
                            <Tooltip content={item.toolTip} placement="bottom">
                                <Button
                                    color="success"
                                    radius="full"
                                    size="sm"
                                    className="border-none"
                                    variant="solid"
                                    isIconOnly
                                    style={{ padding: 7 }}
                                    onClick={() => router.push(item.path)}
                                >
                                    {item.icon}
                                </Button>
                            </Tooltip>
                        </NavbarItem>
                    ))}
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
