"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";
import { Button } from "@heroui/button";
import { FaArrowDown, FaArrowDown19, FaArrowUp, FaCalendar, FaCoins, FaComment, FaCommentDots, FaEye, FaEyeSlash, FaInfo, FaLocationDot, FaMessage, FaMoneyBill, FaPeopleGroup } from "react-icons/fa6";
import { LoginTextData } from "@/apptexts/TextAndLanguage";
import { MdDetails, MdLocalDining, MdTask, MdTouchApp } from "react-icons/md";
import { Chip } from "@heroui/chip";
import { Tooltip } from "@heroui/tooltip";
import { Divider } from "@heroui/divider";
import { FiDatabase, FiSave } from "react-icons/fi";
import { FcDislike, FcLike } from "react-icons/fc";
import { RxThickArrowDown, RxThickArrowUp } from "react-icons/rx";
import { IoBookmarksSharp, IoNotificationsCircleSharp, IoSave } from "react-icons/io5";
import { FaShoppingCart } from "react-icons/fa";
import { Image } from "@heroui/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "./blog.css";
import { Navigation, Pagination } from "swiper/modules";
import { Badge } from "@heroui/badge";
import { Avatar } from "@heroui/avatar";
import { AiFillEdit } from "react-icons/ai";
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@heroui/modal";
import EditDropDown from "./EditDropDown";
import { FaGetPocket } from "react-icons/fa";
import { HiBookmark } from "react-icons/hi2";
import { BiSolidWidget } from "react-icons/bi";
import { MdBookmarkAdded } from "react-icons/md";
import CommentAreaForm, { CommentDataCount } from "./CommentAreaForm";
import { addToast } from "@heroui/toast";
import GigPickups, { PickUpDataView } from "./PickUpGig";
import SaveGig from "./SaveGig";
import ReactionUI, { ReactionView } from "./ReactionUI";
import PostForm from "./PostForm";

// Task icon
import { SiTask } from "react-icons/si";
// Address book icon
import { FaAddressBook } from "react-icons/fa";
// Shop icon
import { BsShop } from "react-icons/bs";
// E-bike icon
import { RiEBike2Fill, RiHomeSmileFill, RiMapPinFill } from "react-icons/ri";
import { TbMessageCircleCode } from "react-icons/tb";
import { LuListTodo } from "react-icons/lu";
import { Input } from "@heroui/input";



interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  profileImage?: string;
}

interface GigFile {
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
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
  files: GigFile[];
  originalName: string;
  maxPickups: string;
  status: string;
  statusDefault: string;
}

interface Props {
  gig: Gig;
  API_BASE: string;
}

interface Profile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string; // new avatar field
}

type Pickup = {
  _id: string;
  gig: string;
  user: string;
  notes: string;
  status: string;
  pickedAt: string;
};

const RetrieveGigCard = () => {
  const API_BASE: string = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDescription, setDescription] = useState<string>("");//false
  const [showPickUp, setPickUp] = useState<string>("");//false

  // carousel
  const [activeIndex, setActiveIndex] = useState(0);
  const [showCarousel, setShowCarousel] = useState(false);

  const { isOpen, onClose, onOpen, onOpenChange } = useDisclosure(); //onClose not required
  const [activeIndexL, setActiveIndexL] = useState<number | null>(null);
  // carousel

  const [showComments, setCommentsView] = useState<string>("");//false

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

  const [users, setUsers] = useState<User[]>([]);
  // Profile

  const [profileData, setProfile] = useState({ firstName: "", lastName: "", profileId: "" })
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ firstName: "", lastName: "", profileId: "" });
  const [error, setError] = useState("");
  const radiusGroup = "sm";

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
      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        profileId: data._id || "",
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // not woking 


  // ✅ Fetch pickups when gigId changes

  // pickup gig

  useEffect(() => {
    fetchGigs();
    // fetchUsers();
    fetchProfile();
  }, []);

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
        setProfile({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          profileId: data._id || "",
        });

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [API_BASE]);

  if (loading)
    return (<>
      <Card className="w-full " radius={"none"}>
        <div className="p-3 flex flex-row items-center" style={{ placeContent: "center", justifyItems: "center" }}>
          <MdLocalDining className="mr-2" />
          <h1>{LoginTextData.LoadingGigs}</h1>
        </div>
      </Card>
    </>);

  const FilterItems = [
    { icon: <SiTask size={20} />, toolTip: "Gigs", path: "/dashboard" },
    { icon: <FaAddressBook size={20} />, toolTip: "Book", path: "/messages" },
    { icon: <BsShop size={20} />, toolTip: "Shop", path: "/map" },
    { icon: <RiEBike2Fill size={20} />, toolTip: "Ride", path: "/todo" },
  ];

  return (<>
    <div className="border-b flex gap-3 items-center flex-row border-gray-300 p-3">
      <div className="font-bold text-xs text-gray-700">Filter:</div>
      <div className="flex flex-row gap-1">
        {FilterItems.map((items, idx) => {
          return (<div key={idx}>
            <div className="p-1.5 cursor-pointer hover:bg-green-50 hover:text-blue-700 border border-gray-300 rounded-lg">
              {items.icon}
            </div>
          </div>)
        })}
      </div>
    </div>
    <div>
      <div className="flex flex-col gap-0 p-0" style={{ height: "max-screen" }}>
        {gigs.map((gig) => (<div key={gig._id}>
          <Card radius={"none"}

            style={{
              width: "100%", backgroundColor: "transparent",
              //  borderBottom:"1px solid #1b001825" 
              borderStyle: "solid"
            }}
            shadow="none" className="p-0 p-2 w-full border-b border-gray-300">
            <CardHeader className="flex flex-col items-start gap-1.5">
              <div className="flex justify-between w-full" style={{ fontSize: 12, fontWeight: "bold" }}>
                <div>
                  {users.map((usr) => (
                    <div key={usr._id} className="w-full">
                      {gig.author === usr._id ? (
                        <>
                          <div style={{ gap: 4.5 }} className="w-full flex flex-row mb-0">
                            <div>
                              <Tooltip content={usr?.firstName + " " + usr?.lastName} placement="bottom">
                                <Badge color="success" content="" placement="bottom-right" shape="circle">
                                  <Avatar
                                    radius="full"
                                    size="md"
                                    className="cursor-pointer"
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
                                </Badge>
                              </Tooltip>
                            </div>
                            <div className="ml-2 flex flex-col">
                              <Tooltip placement="bottom" content={"View Profile"}>
                                <h2 style={{ fontSize: 14 }} className="hover-profile" color="primary">
                                  {usr?.firstName + " " + usr?.lastName}
                                </h2>
                              </Tooltip>
                              <p style={{ fontWeight: "normal" }}>{usr?.email}</p>
                            </div>
                          </div>
                        </>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div>
                  {profileData.profileId === gig.author ? (<div>
                    <EditDropDown gigId={gig._id} />
                  </div>) : null}
                </div>

              </div>
              {gig.createdAt ? (
                <>
                  <div className="flex flex-wrap gap-1 items-top-center">
                    <div className="flex flex-wrap mt-0 py-2 text-xs text-gray-700 items-center pt-0 pb-0" style={{}}>
                      {/* <FaCalendar className="mr-1" /> */}
                      <p>
                        {new Date(gig.createdAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      <p className="ml-0">-at-{new Date(gig.createdAt).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      })}
                      </p>
                    </div>
                    <div>
                      <div style={{ textTransform: "capitalize", fontSize: 10 }} className="w-fit bg-blue-200 px-1 rounded-full">{gig.statusDefault}</div>
                    </div>
                  </div>
                </>
              ) : (
                "Unknown Date"
              )}
              {/* calendar */}
              <div className="responsive-row" style={{ justifyItems: "center", alignItems: "center" }}>
                <div className="px-0 py-0 flex flex-row items-center gap-2">
                  {gig.price && (<>
                    <Chip radius="sm" className="border bg-black border-gray-700" style={{ borderWidth: 2 }} color="success" variant="solid">
                      <h3 className="text-xs text-white font-bold flex flex-row" style={{ alignItems: "center", fontWeight: "bold" }}><FaCoins className="mr-2" />{gig.currency}-{gig.price}</h3>
                    </Chip>
                  </>)}
                  <h1 style={{ textTransform: "capitalize", fontWeight: "bold" }}>{gig.title}</h1>
                </div>
              </div>
              {/* calendar */}

              <div className="flex justify-between flex-wrap sm:flex-nowrap gap-1 items-center w-full" style={{ alignItems: "center", justifyItems: "center" }}>
                <div className="flex flex-row items-center gap-1" style={{ alignItems: "center", justifyItems: "center" }}>
                  <Tooltip
                    content={showDescription === gig._id ? "Hide Details" : "View Details"}
                    size="sm"
                    radius={radiusGroup}
                    placement="bottom"
                  >
                    <Button onClick={() => setDescription(showDescription === gig._id ? "" : gig._id)}
                      variant={showDescription === gig._id ? "bordered" : "bordered"} size="sm" style={{ borderBottomWidth: 1 }} radius="sm"
                      startContent={showDescription === gig._id ? <FaEyeSlash fontSize={20} /> : <FaEye fontSize={20} />}
                      className="text-xs font-bold border border-gray-700 text-gray-700"
                      color={showDescription === gig._id ? "default" : "default"}>
                      {showDescription === gig._id ? "Hide Details" : "Details"}
                    </Button>
                  </Tooltip>

                  <Tooltip
                    content={showPickUp === gig._id ? "Hide Pick-ups" : "View Pick-ups"}
                    size="sm"
                    radius={radiusGroup}
                    placement="bottom"
                  >
                    <Badge content={gig.maxPickups}
                      className="text-xs font-bold text-gray-700"
                      variant={showPickUp === gig._id ? "solid" : "solid"}
                      color={showPickUp === gig._id ? "danger" : "default"}
                      shape="circle" placement="top-right">
                      <Button
                        onClick={
                          () => setPickUp(showPickUp === gig._id ? "" : gig._id)
                        } style={{ borderBottomWidth: 1 }}
                        size="sm" radius="sm" isIconOnly color={showPickUp === gig._id ? "danger" : "default"}
                        startContent={<FaPeopleGroup fontSize={20} />} className="text-xs font-bold border border-gray-700 font-bold text-gray-700"
                        variant={showPickUp === gig._id ? "flat" : "bordered"} />
                    </Badge>
                  </Tooltip>
                </div>

                <div className="flex flex-row items-center gap-1" style={{ alignItems: "center", justifyItems: "center" }}>
                  <SaveGig gigId={gig._id} />
                  <GigPickups gigId={gig._id} />
                </div>
              </div>
              {showPickUp === gig._id && (<>
                <div>
                  <div>
                    <PickUpDataView gigId={gig._id} />
                  </div>
                </div>
              </>)}
            </CardHeader>
            {showDescription === gig._id && (<>
              <CardBody className="py-0 mb-0">
                <Card
                  shadow="none"
                  radius={radiusGroup}
                  className="py-0 w-full"
                  style={{ backgroundColor: "transparent" }}
                >
                  <div style={{ alignItems: "center" }} className="flex mb-2 justify-between flex-wrap sm:flex-nowrap gap-2 items-center w-full">
                    {(gig.address || gig.city || gig.zipcode) && (
                      <p className="text-xs text-gray-400 font-bold font-light whitespace-normal break-words sm:whitespace-nowrap">
                        {`${gig.city ?? ""} ${gig.address ?? ""} ${gig.zipcode ?? ""}`}
                      </p>
                    )}

                    {/* Example: right‑aligned action */}
                    {gig.files && gig.files.length > 0 && (<>
                      <div className="text-xs text-gray-400 font-bold">
                        Tap Image to Z‑O‑O‑M <MdTouchApp className="inline-block ml-1" size={13} />
                      </div>
                    </>)}
                  </div>
                </Card>
                <div>
                  <div className="p-0 my-2 mt-0">
                    {/* Big Image */}
                    <div>
                      <div className="p-0 my-2 mt-0">
                        {gig.files && gig.files.length > 0 && (<>
                          <Card shadow="none" radius="none" className="p-0">
                            <div className="flex flex-wrap gap-1 p-0">
                              {/* Main active image */}
                              <div className="min-w-full h-[250px] cursor-pointer overflow-hidden">
                                <img
                                  alt={gig.files[activeIndex].originalName}
                                  src={`${API_BASE.replace("/api", "")}${gig.files[activeIndex].url}`}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                  onClick={onOpen} // 👈 open modal with current activeIndex
                                />
                              </div>
                              {/* Thumbnails (max 3) */}
                            </div>
                            <div className="flex mt-2 w-fit flex-wrap gap-0">
                              {gig.files.map((file, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => setActiveIndex(idx)}
                                  className={`w-[50px] h-[50px] cursor-pointer overflow-hidden border 
                              ${activeIndex === idx ? "border-blue-500" : "border-none"}`}
                                >
                                  <img
                                    src={`${API_BASE.replace("/api", "")}${file.url}`}
                                    alt={file.originalName}
                                    loading="lazy" // 👈 lazy load
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ))}
                            </div>
                          </Card>
                        </>)}


                        {/* Avatar selector */}
                        <Card
                          shadow="none"
                          className="p-0 my-1 mt-2 w-full"
                          radius={"none"}
                          style={{ backgroundColor: "transparent" }}
                        >
                          {/* description */}
                          <div>
                            <div className="mt-0">
                              <p className="text-x font-bold mb-1">Title: <span style={{ textTransform: "capitalize" }} className="text-green-500">{gig.title}</span></p>
                              <p className="text-xs mb-1">{gig.description}</p>
                            </div>
                          </div>
                        </Card>
                      </div>
                      {/* Modal viewer */}
                      <Modal isOpen={isOpen} placement="center"
                        className="w-fit"
                        hideCloseButton radius={"none"} onOpenChange={onOpenChange} size="xl">
                        <ModalContent>
                          {(onClose) => (
                            <>
                              <ModalHeader style={{ fontSize: 12 }} className="font-light whitespace-normal break-words sm:whitespace-nowrap">
                                {gig.title}
                                {` ` + new Date(gig.createdAt).toLocaleDateString("en-US", {
                                  month: "long",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </ModalHeader>
                              <ModalBody className="flex justify-center items-center">
                                <Image radius={"none"}
                                  src={`${API_BASE.replace("/api", "")}${gig.files[activeIndex].url}`}
                                  alt={gig.files[activeIndex].originalName}
                                  className="max-h-[80vh] object-contain"
                                />
                              </ModalBody>
                              <ModalFooter>
                                <Button size="sm" radius="none" color="danger" variant="flat" onPress={onClose}>
                                  Close
                                </Button>
                              </ModalFooter>
                            </>
                          )}
                        </ModalContent>
                      </Modal>
                    </div>
                    {/*  */}
                  </div>
                </div>
              </CardBody>
            </>)}

            <CardFooter className="pt-1 flex-col gap-3 items-start">
              <div className="flex justify-between w-full items-center">
                <div>
                  <ReactionView gigId={gig._id} />
                </div>
                <div onClick={() => setCommentsView(showComments === gig._id ? "" : gig._id)}
                  className="flex p-0 border-b cursor-pointer hover:font-bold border-gray-300 flex-row gap-1 items-center"
                  style={{ fontSize: 12 }}>
                  <p >View Comments </p>
                  <span className="text-sm text-blue-500" style={{ fontSize: 12 }}><CommentDataCount gigId={`${gig._id}`} /></span>
                </div>
              </div>

              <div style={{ alignItems: "start", gap: 0 }} className="responsive-row">
                <div className="flex flex-row gap-1">
                  <div>
                    <ReactionUI gigId={gig._id} />
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <div >
                      <Badge
                        color={showComments === gig._id ? "default" : "default"}
                        content={<CommentDataCount gigId={`${gig._id}`} />} placement="bottom-right" shape="circle">
                        <Button radius="sm" size="sm"
                          color={showComments === gig._id ? "default" : "default"}
                          className="border border-gray-700" style={{ borderBottomWidth: 1 }}
                          onClick={() => setCommentsView(showComments === gig._id ? "" : gig._id)}
                          variant="bordered" startContent={<FaCommentDots fontSize={16} />}>
                          Comments
                        </Button>
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Button size="sm" className="border bg-black text-white border-gray-700" style={{ borderWidth: 2 }}>Chat Owner</Button>
                  </div>
                </div>
              </div>
            </CardFooter>

            {showComments === gig._id && (
              <div className="border-t mt-1.5 border-gray-700" style={{ borderStyle: "dashed", borderTopWidth: 1 }}>
                <div className="mt-0">
                  <CommentAreaForm gigId={gig._id} />
                </div>
              </div>
            )}
          </Card>
        </div>))}

      </div>
    </div>
  </>);
};

export const RetrieveFilter = () => {
  return (<>
    <div>
      <div className="p-1 border-b border-gray-300" style={{ borderStyle: "dashed" }}>
        <PostForm />
      </div>
    </div>
  </>)
}



export default RetrieveGigCard;

























