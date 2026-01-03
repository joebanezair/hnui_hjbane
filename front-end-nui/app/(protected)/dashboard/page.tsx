"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import NavigationBar from "../indoor_components/components/navigationBar";
import { Card } from "@heroui/card";
import UserCount from "./dashboardcomponents/Countingusers";
import PostForm from "./dashboardcomponents/PostForm";
import RetrieveGigCard, { RetrieveFilter } from "./dashboardcomponents/RetrieveGigCard";
import { Divider } from "@heroui/divider";
import "../dashboard/dashboardcomponents/blog.css"
import { LogOutButton, MyProfile } from "./exportableprofile/profile";
import ExportableNavigationLeft from "./exportableprofile/ExportableNavigationLeft";
import SavedFromApps from "./dashboardcomponents/myData/SavedFromApps";

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const response = await fetch(`${API_BASE}/auth/profile`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error("Failed to fetch profile");

        const data = await response.json();
        setProfile(data);
      } catch (error) {
        console.error("Profile fetch error:", error);
      }
    };

    fetchProfile();
  }, [API_BASE]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const BodyMain = (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>
          Welcome{profile?.firstName ? `, ${profile.firstName}` : ""}!
        </h1>
        <Button onClick={handleLogout} color="danger" radius="sm">
          Logout
        </Button>
      </div>

      <div style={{ marginTop: "1rem" }}>
        {profile ? (
          <div>
            <h3>Profile Info: {API_BASE}</h3>
            <pre>{JSON.stringify(profile, null, 2)}</pre>
          </div>
        ) : (
          <p>Loading profile... {API_BASE}</p>
        )}
      </div>
    </>
  );


  return (
    <>
      <NavigationBar />
      <div className="flex flex-row h-[calc(100vh-64px)] gap-0">
        {/* Left column */}
        <Card
          className="w-[18%] p-0 border-r border-gray-300    
          overflow-y-auto scrollbar-hide" //w-[28%] w-[18%]
          style={{ backgroundColor: "transparent", borderStyle: "solid" }}
          radius="none"
          shadow="none"
        >
          <div className="h-fit">
            {ExportableNavigationLeft()}
          </div>
          <div className="border-t p-2 border-gray-300">
            {UserCount()}
          </div>
          <div className="border-t p-2 border-gray-300">
            {/* {UserCount()} */}
          </div>
        </Card>

        {/* Middle column w-[100%] */}
        <div className="w-[100%] flex-1 flex flex-col py-0">
          {/* <div>
            {PostForm()}
          </div> */}
          <div className="border-b border-gray-300 mb-2" style={{ borderStyle: "dashed" }}>
            {RetrieveFilter()}
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-hide py-0 mb-t p-0 ">
            <div className="w-[80%] border border-gray-300 rounded-md mx-auto">
              <RetrieveGigCard />
            </div>
          </div>
        </div>

        {/* Right column w-[28%] */}
        <Card
          className="w-[18%] p-0 border-l border-gray-300"
          style={{ backgroundColor: "transparent", borderStyle: "solid" }}
          radius="none"
          shadow="none"
        >
          {/* {MyProfile()} */}
          <div className="p-3 border-b border-gray-300">
            {SavedFromApps()}
          </div>
          <div className="p-3 border-b border-gray-300">
            {LogOutButton()}
          </div>
        </Card>
      </div>
    </>
  );

}
