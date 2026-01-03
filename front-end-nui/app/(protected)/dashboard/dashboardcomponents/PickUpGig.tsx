"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import { addToast } from "@heroui/toast";
import { FaGetPocket } from "react-icons/fa";
import { RiBox2Fill } from "react-icons/ri";
import { Tooltip } from "@heroui/tooltip";
import { Badge } from "@heroui/badge"; // ✅ import Badge
import { Avatar } from "@heroui/avatar";
import { Chip } from "@heroui/chip";
import { RxDotFilled } from "react-icons/rx";
import { FaPeopleGroup } from "react-icons/fa6";

interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  profileImage?: string;
}

interface Pickup {
  _id: string;
  gig: string;
  user: string;
  notes: string;
  status: string;
  pickedAt: string;
}

interface GigPickupsProps {
  gigId: string;
}

interface Gig {
  _id: string;
  title: string;
  price: number;
  currency: string;
  description: string;
  address?: string;
  city?: string;
  zipcode?: string;
  createdAt: string;
  author?: string;
  // files: GigFile[];
  originalName: string;
  maxPickups: string;
  status: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

const GigPickups: React.FC<GigPickupsProps> = ({ gigId }) => {
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [alreadyPickedUp, setAlreadyPickedUp] = useState(false);
  const [pickupCount, setPickupCount] = useState(0); // ✅ new state for count

  // Check if current user already picked up this gig
  useEffect(() => {
    const checkPickup = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/gigs/${gigId}/pickup`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.pickup) {
            setAlreadyPickedUp(true);
          }
        }
      } catch (err) {
        console.error("Error checking pickup:", err);
      }
    };

    if (gigId) checkPickup();
  }, [gigId]);

  // Fetch all pickups for this gig
  useEffect(() => {
    const fetchPickups = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/gigs/${gigId}/pickups`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const text = await res.text();
          console.error("Error fetching pickups:", text);
          return;
        }

        const data = await res.json();
        setPickups(Array.isArray(data.pickups) ? data.pickups : []);
      } catch (err) {
        console.error("Error fetching pickups:", err);
      }
    };

    if (gigId) fetchPickups();
  }, [gigId]);

  // 📊 Fetch pickup count
  useEffect(() => {
    const fetchPickupCount = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/gigs/${gigId}/pickup/count`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setPickupCount(data.activeCount || 0);
        }
      } catch (err) {
        console.error("Error fetching pickup count:", err);
      }
    };

    if (gigId) fetchPickupCount();
  }, [gigId]);

  const pickupGig = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/gigs/${gigId}/pickup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ notes: "Picked via UI" }),
      });

      if (!res.ok) {
        let errorMessage = "Failed to pick up gig";
        try {
          const data = await res.json();
          if (data?.error) errorMessage = data.error;
        } catch {
          const text = await res.text();
          if (text) errorMessage = text;
        }

        addToast({
          title: "Already picked up ✅",
          description: errorMessage,
          timeout: 3000,
          color: "warning",
        });

        return;
      }

      const data = await res.json();
      addToast({
        title: "Gig picked up 🎉",
        description: `Pickup ${gigId} recorded.`,
        timeout: 3000,
        color: "success",
      });
      setAlreadyPickedUp(true);
      setPickupCount((prev) => prev + 1); // ✅ update badge immediately
    } catch (err) {
      addToast({
        title: "Pickup failed ❌",
        description: "Something went wrong while picking up the gig.",
        timeout: 3000,
        color: "danger",
      });
    }
  };

  return (
    <div>
      <Tooltip
        content={alreadyPickedUp ? "Already Picked-Up" : "Pick-up this Gig"}
        placement="bottom-start"
      >
        <Badge content={pickupCount} variant="solid" className="font-bold text-gray-700" color={alreadyPickedUp ? "default" : "default"}
          size="sm" placement="bottom-right">
          <Button
            onClick={pickupGig}
            variant="flat"
            size="sm" style={{borderWidth: 2}} 
           radius="sm" className="border bg-black border-gray-700"
            isIconOnly
            startContent={
              alreadyPickedUp ? <RiBox2Fill color="white" fontSize={20} /> : <FaGetPocket color="white" fontSize={20} />
            }
            color={alreadyPickedUp ? "warning" : "primary"}
          />
        </Badge>
      </Tooltip>
    </div>
  );
};

export const PickUpDataView: React.FC<GigPickupsProps> = ({ gigId }) => {
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [alreadyPickedUp, setAlreadyPickedUp] = useState(false);
  const [pickupCount, setPickupCount] = useState(0);
  const [gigs, setGigs] = useState<Gig[]>([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // ✅ Fetch all pickups for this gig

  const fetchPickups = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/gigs/${gigId}/pickups`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        console.error("Error fetching pickups");
        return;
      }

      const data = await res.json();
      setPickups(Array.isArray(data.pickups) ? data.pickups : []);
    } catch (err) {
      console.error("Error fetching pickups:", err);
    }
  };

  // 📊 Fetch pickup count
  const fetchPickupCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/gigs/${gigId}/pickup/count`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setPickupCount(data.activeCount || 0);
      }
    } catch (err) {
      console.error("Error fetching pickup count:", err);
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
  }

  const fetchGigs = async () => {
    try {
      const res = await fetch(`${API_BASE}/gigs`);
      const data = await res.json();
      setGigs(data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load gigs:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (gigId) fetchGigs();
    if (gigId) fetchProfile();
    if (gigId) fetchPickups();
    if (gigId) fetchPickupCount();
  }, [gigId]);

  return (
    <div>
      <div className="">
        <ul className={"list-style-type:circle"}>
          <li> </li>
        </ul>
        {gigs.map((gigie) => (<div key={gigie._id}>
          {gigie._id === gigId && (<>
            <p
              className="text-xs flex flex-row gap-1 items-center font-bold text-gray-700">
                <FaPeopleGroup fontSize={15} />
              max pickups {gigie.maxPickups}
            </p>
          </>)}
        </div>))}

        <div className="text-xs text-gray-700 mb-1">People who got this <span className="font-bold">Gig {pickupCount}</span></div>
       
      </div>

      <div>
        {Array.isArray(pickups) &&
          pickups.map((pic) => (
            <div className="flex flex-col gap-1" key={pic._id}>
              {users.map((usr) => (<div key={usr._id}>
                {usr._id === pic.user && (<>
                  <div className="flex flex-row items-center gap-2">
                    <img
                      className="h-4 w-4 rounded-full cursor-pointer"
                      color="primary"
                      onClick={() => {
                      }}
                      src={
                        usr?.profileImage
                          ? `${API_BASE.replace("/api", "")}${usr.profileImage}`
                          : "https://heroui.com/avatars/avatar-1.png"
                      }
                      style={{ backgroundSize: "cover" }}
                    />
                    <div className="flex flex-col items-left">
                      <p className="text-sm text-gray-700 font-bold">{usr.email}</p>
                      <span className="text-gray-700 font-bold"
                        style={{ fontSize: 10 }}>
                        {new Date(pic.pickedAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}/{new Date(pic.pickedAt).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </span>
                    </div>
                  </div>
                </>)}
              </div>))}
            </div>
          ))}
      </div>
    </div>
  );
};


export default GigPickups;
