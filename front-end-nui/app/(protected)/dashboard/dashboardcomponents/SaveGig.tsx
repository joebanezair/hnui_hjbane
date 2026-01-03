"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import { addToast } from "@heroui/toast";
import { FaGetPocket } from "react-icons/fa";
import { RiBox2Fill } from "react-icons/ri";
import { MdBookmarkAdded } from "react-icons/md";
import { HiBookmark } from "react-icons/hi2";
import { Tooltip } from "@heroui/tooltip";
import { Badge } from "@heroui/badge";

interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  profileImage?: string;
}

interface SavedGig {
  _id: string;
  gigId: string;
  ownerId: string | User;
  savedAt: string;
}

interface SaveGigProps {
  gigId: string;
}


const SaveGig: React.FC<SaveGigProps> = ({ gigId }) => {
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const [savedGigs, setSavedGigs] = useState<SavedGig[]>([]);
  const [alreadySaved, setAlreadySaved] = useState(false);
  const [saveCount, setSaveCount] = useState(0); // ✅ new state for count

  // Check if current user already saved this gig
  useEffect(() => {
    const checkSaved = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/savegig/${gigId}/savegig`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setAlreadySaved(true);
          }
        }
      } catch (err) {
        console.error("Error checking saved gig:", err);
      }
    };

    if (gigId) checkSaved();
  }, [gigId]);

  // Fetch all saved gigs for this user & gig
  useEffect(() => {
    const fetchSavedGigs = async () => {
      try {
        const token = localStorage.getItem("token");
        //savegig yung nandon sa index.js tas savegig yung nandon sa savegig file
        const res = await fetch(`${API_BASE}/savegig/${gigId}/savegig`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const text = await res.text();
          console.error("Error fetching saved gigs:", text);
          return;
        }

        const data = await res.json();
        setSavedGigs(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching saved gigs:", err);
      }
    };

    if (gigId) fetchSavedGigs();
  }, [gigId]);

  // Fetch save count
  useEffect(() => {
    const fetchSaveCount = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/savegig/${gigId}/savegig/count`, {
          headers: { Authorization: `Bearer ${token}` }, // ✅ add token
        });
        if (res.ok) {
          const data = await res.json();
          setSaveCount(data.count || 0);
        }
      } catch (err) {
        console.error("Error fetching save count:", err);
      }
    };

    if (gigId) fetchSaveCount();
  }, [gigId]);

  const saveGig = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/savegig/${gigId}/savegig`, {   // ✅ correct path
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        let errorMessage = "Failed to save gig";
        try {
          const data = await res.json();
          if (data?.error) errorMessage = data.error;
        } catch {
          const text = await res.text();
          if (text) errorMessage = text;
        }

        // ⚠️ Show warning toast if gig already saved
        addToast({
          title: "Already saved ⚠️",
          description: errorMessage,
          timeout: 3000,
          color: "warning",
          variant: "solid",
        });

        return;
      }

      const data = await res.json();

      // 🎉 Success toast
      addToast({
        title: "Gig saved 🎉",
        description: `Gig ${gigId} saved successfully.`,
        timeout: 3000,
        color: "success",
        variant: "solid",
      });

      setAlreadySaved(true);
      setSaveCount((prev) => prev + 1);   // ✅ update badge immediately
    } catch (err) {
      // ❌ Error toast
      addToast({
        title: "Save failed ❌",
        description: "Something went wrong while saving the gig.",
        timeout: 3000,
        color: "danger",
        variant: "solid",
      });
    }
  };



  return (
    <div>
      <Tooltip content={alreadySaved ? "Already Saved" : "Save this Gig"} placement="bottom-start">
        <Badge content={saveCount} color={alreadySaved ? "default" : "default"}
         className="text-xs text-gray-700 font-bold" variant="solid" size="sm" placement="bottom-right">
          <Button
            onClick={saveGig}
            variant="flat"
            size="sm" style={{borderWidth: 2}} 
            radius="sm" className="border bg-black border-gray-700"
            isIconOnly
            startContent={alreadySaved ? <MdBookmarkAdded color="white" fontSize={20} /> : <HiBookmark color="white" fontSize={20} />}
            color={alreadySaved ? "success" : "primary"}
          />
        </Badge>
      </Tooltip>
    </div>
  );
};

export default SaveGig;
