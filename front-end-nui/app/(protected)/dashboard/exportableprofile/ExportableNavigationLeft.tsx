"use client";

import { RiHomeSmileFill } from "react-icons/ri";
import { TbMessageCircleCode } from "react-icons/tb";
import React, { useState } from "react";
import { RiMapPinFill } from "react-icons/ri";
import { LuListTodo } from "react-icons/lu";
import { IoNotificationsCircleSharp } from "react-icons/io5";
import ChatComponent from "../dashboardcomponents/chat/BrandNewChat";
import { HiMiniBell } from "react-icons/hi2";
import ChatClientModal from "../dashboardcomponents/chat-structured/client-chat-modal";

const ExportableNavigationLeft = () => {
  const [open, setOpen] = useState(false);
  const [open2, setOpen2] = useState(false);

  const navItems = [
    { 
      icon: <RiHomeSmileFill size={20} />, 
      toolTip: "Home", 
      onClick: () => setOpen2(true),
    },
    {
      icon: <TbMessageCircleCode size={20} />,
      toolTip: "Messages",
      onClick: () => setOpen(true),
    },
    {
      icon: <RiMapPinFill size={20} />,
      toolTip: "Task Map",
      onClick: () => setOpen(true),
    },
    {
      icon: <LuListTodo size={20} />,
      toolTip: "TO-DO",
      onClick: () => setOpen(true),
    },
    {
      icon: <HiMiniBell color="blue" size={22} />,
      toolTip: "Notifications",
      onClick: () => setOpen(true),
    },
  ];

  return (
    <>
      <ChatComponent isOpen={open} onClose={() => setOpen(false)} />
      <ChatClientModal isOpen={open2} onClose={()=>setOpen2(false)} />
      <div className="w-full text-black p-3 h-fit overflow-y-auto">
        <div className="flex flex-col gap-1">
          {navItems.map((item, idx) => (
            <button
              key={idx}
              onClick={item.onClick} // just call the handler directly
              className="flex items-center gap-3 w-full px-4 py-2 cursor-pointer rounded-md text-gray-800 text-sm font-medium hover:text-black hover:bg-gray-200 hover:font-semibold transition-colors text-left"
            >
              <span>{item.icon}</span>
              <span className="text-lg font-medium" style={{ fontSize: 14 }}>
                {item.toolTip}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

export default ExportableNavigationLeft;
