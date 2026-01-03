"use client"
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@heroui/button";
import { FaSearch, FaUserCheck } from "react-icons/fa";

type UserLite = {
  _id: string;
  firstName?: string;
  lastName?: string;
  profileImage?: string;
};

interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  profileImage?: string;
}

type Message = {
  _id: string;
  sender: UserLite | string;
  receiver: UserLite | string;
  content: string;
  media?: string;
  createdAt: string;
  updatedAt?: string;
  readAt?: string | null;
};

interface Profile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string; // new avatar field
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface ChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearBarDesign = () => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    const people = ["Alice", "Bob", "Charlie", "David", "Eve"];
    if (value.trim()) {
      setSuggestions(
        people.filter((p) =>
          p.toLowerCase().includes(value.toLowerCase())
        )
      );
    } else {
      setSuggestions([]);
    }
  };

  const handleSelect = (name: string) => {
    setQuery(name);
    setSuggestions([]);
  };

  return (
    <div className="relative w-full">
      <div
        className="flex bg-gray-0 flex-row gap-1 w-full rounded-full border-none bg-gray-100 items-center p-1"
      >
        <input
          type="text"
          placeholder="Find People..."
          value={query}
          onChange={handleChange}
          style={{ borderStyle: "dashed" }}
          className="w-full text-sm p-1 rounded-full border border-gray-700 focus:outline-none"
        />
        <Button
          isIconOnly
          radius="full"
          className="border bg-black border-gray-700"
          style={{ borderWidth: 2 }}
          color="success"
          variant="flat"
          size="sm"
        >
          <FaSearch color="white" />
        </Button>
      </div>

      {suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 mt-1 bg-gray-50 border border-gray-400 rounded-lg shadow-lg z-10">
          {suggestions.map((s, idx) => (
            <li
              key={idx}
              onClick={() => handleSelect(s)}
              className="px-3 py-2 cursor-pointer hover:bg-gray-200 text-sm"
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

