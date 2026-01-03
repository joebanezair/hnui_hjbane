import { Card, CardBody, CardFooter, CardHeader } from '@heroui/card';
import { Link } from '@heroui/link';

import { Divider } from '@heroui/divider';
import { Image } from '@heroui/image';
import { Chip } from '@heroui/chip';
import React, { useEffect, useState } from 'react'
import { siteConfig } from '@/config/site';
import { LoginTextData } from '@/apptexts/TextAndLanguage';
import { Button } from '@heroui/button';
import { SquareArrowUpRight } from 'lucide-react';
import { logoutWithRouter } from '../../indoor_components/components/logoutWithRouter';
import { IoIosLogOut } from "react-icons/io";
import { Tooltip } from '@heroui/tooltip';
import { Avatar } from '@heroui/avatar';
import { Badge } from '@heroui/badge';
import { TiExportOutline } from "react-icons/ti";
import { ThemeSwitch } from '@/components/theme-switch';
import MoonSwitchTheme from '@/components/switch';


interface Profile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string; // new avatar field
}


const MyProfile = () => {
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

  const AppText = LoginTextData;
  if (loading) return <p className="text-center mt-10">Loading profile...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">Error: {error}</p>;

  return (<>
    {profile ? (<>
      <Card aria-orientation="vertical" className="max-w-full" radius='none' shadow='none'>
        <CardHeader className="flex gap-3">
          <div>
            <Tooltip content={profile?.firstName + ' ' + profile?.lastName} placement="bottom">
              <Badge color="success" content="" placement="bottom-right" shape="circle">
                <Avatar
                  radius="full"
                  size="sm"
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
              </Badge>
            </Tooltip>

          </div>
          <div className="flex flex-col">
            <Tooltip placement="bottom" content={"View Profile"}>
              <h2 style={{}} className="hover-profile" color="primary">
                {profile?.firstName + " " + profile?.lastName}
              </h2>
            </Tooltip>
            <p style={{ fontSize: 12, fontWeight: "normal" }}>{profile?.email}</p>
          </div>
        </CardHeader>
        <Divider />
        <CardBody className='flex-row items-center justify-between flex'>
          <Button
            startContent={<TiExportOutline color='white' fontSize={18} />}
            onClick={logoutWithRouter} style={{ borderWidth: 2 }}
            className='w-fit px-2 border bg-black rounded-md hover:font-bold border-gray-700 hover:border-gray-500'
            radius='sm' variant="solid"
            size='sm' color="default">
            <span className='text-white pl-0'>{AppText.LogOut}</span>
          </Button>

          <MoonSwitchTheme />

        </CardBody>
      </Card>
      <Divider />
    </>) : (
      <>
        <Card className="max-w-full p-2" radius='none' shadow='none' style={{}}>
          <p>Loading profile... {API_BASE}</p>
        </Card>
        <Divider />
      </>
    )}
  </>)
}


const LogOutButton = () => {
  const AppText = LoginTextData;
  return (<>
    <Button
      startContent={<TiExportOutline color='white' fontSize={18} />}
      onClick={logoutWithRouter} style={{ borderWidth: 2 }}
      className='w-fit px-2 border bg-black rounded-md hover:font-bold border-gray-700 hover:border-gray-500'
      radius='sm' variant="solid"
      size='sm' color="default">
      <span className='text-white pl-0'>{AppText.LogOut}</span>
    </Button>
  </>)
}

export {
  MyProfile, LogOutButton
}