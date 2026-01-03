// "use client";

// import { useEffect, useState, useRef } from "react";
// import { Button } from "@heroui/button";
// import { Input } from "@heroui/input";
// import { Card, CardBody, CardFooter, CardHeader } from "@heroui/card";
// import { FaEdit } from "react-icons/fa";
// import { IoIosLogOut } from "react-icons/io";
// import { Avatar } from "@heroui/avatar";
// import NavigationBar from "../indoor_components/components/navigationBar";
// import { Chip } from "@heroui/chip";
// import { FaHandPointer } from "react-icons/fa";
// import {
//   Modal,
//   ModalContent,
//   ModalHeader,
//   ModalBody,
//   ModalFooter,
//   useDisclosure,
// } from "@heroui/modal";
// import { Image } from "@heroui/image";
// import { SiPointy } from "react-icons/si";
// import { FaTrash } from "react-icons/fa6";
// import { Tooltip } from "@heroui/tooltip";

// interface Profile {
//   _id: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   profileImage?: string; // new avatar field
// }

// export default function DashboardPage() { 
//   const [profile, setProfile] = useState<Profile | null>(null);
//   const [editing, setEditing] = useState(false);
//   const [formData, setFormData] = useState({ firstName: "", lastName: "" });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const fileInputRef = useRef<HTMLInputElement | null>(null);

//   const { isOpen, onOpen, onOpenChange } = useDisclosure();

//   const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
 


//   useEffect(() => {
//     const fetchProfile = async () => {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         setLoading(false);
//         return;
//       }

//       try {
//         const response = await fetch(`${API_BASE}/auth/profile`, {
//           method: "GET",
//           headers: { Authorization: `Bearer ${token}` },
//         });

//         if (!response.ok) throw new Error("Failed to fetch profile");

//         const data = await response.json();
//         setProfile(data);
//         setFormData({
//           firstName: data.firstName || "",
//           lastName: data.lastName || "",
//         });
//       } catch (err: any) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProfile();
     
//   }, [API_BASE]);
  

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     window.location.href = "/login";
//   };

//   const handleSave = async () => {
//     const token = localStorage.getItem("token");
//     if (!token) return;

//     try {
//       const response = await fetch(`${API_BASE}/auth/edit`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(formData),
//       });

//       if (!response.ok) throw new Error("Failed to update profile");

//       const updated = await response.json();
//       setProfile(updated);
//       setEditing(false);
//     } catch (err: any) {
//       setError(err.message);
//     }
//   };

//   const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const token = localStorage.getItem("token");
//     if (!token || !e.target.files?.[0]) return;

//     const formData = new FormData();
//     formData.append("profileImage", e.target.files[0]); // must match backend field in the user schema

//     try {
//       const response = await fetch(`${API_BASE}/auth/avatar`, {
//         method: "PUT",
//         headers: { Authorization: `Bearer ${token}` },
//         body: formData,
//       });

//       if (!response.ok) throw new Error("Failed to upload avatar");

//       const updated = await response.json();
//       setProfile(updated);
//     } catch (err: any) {
//       setError(err.message);
//     }
//   };

//   const handleAvatarDelete = async () => {
//     const token = localStorage.getItem("token");
//     if (!token) return;

//     try {
//       const response = await fetch(`${API_BASE}/auth/avatar`, {
//         method: "DELETE",
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       if (!response.ok) throw new Error("Failed to delete avatar");

//       const updated = await response.json();
//       setProfile(updated.user); // backend returns { message, user }
//     } catch (err: any) {
//       setError(err.message);
//     }
//   };

//   if (loading) return <p className="text-center mt-10">Loading profile...</p>;
//   if (error) return <p className="text-center mt-10 text-red-500">Error: {error}</p>;
//   document.title = profile?.firstName + " " + profile?.lastName;
//   return (
//     <div>
//       <NavigationBar />
//       <Card className="p-4 w-full sm:w-3/4 mx-auto my-2 rounded-sm" radius="none">
//         <div className="flex justify-between items-top-center">
//           <Card className="flex flex-row gap-5 p-5" radius="sm" shadow="sm">
//             {/* Avatar with hover overlay */}
//             <div>

//               <div>
//                 <Tooltip content="Tap to edit profile" placement="bottom">
//                   <Avatar
//                     isBordered
//                     radius="md"
//                     size="lg"
//                     className="cursor-pointer"
//                     color="primary"
//                     onClick={() => {
//                       setEditing(true);
//                       onOpen();
//                     }}
//                     src={
//                       profile?.profileImage
//                         ? `${API_BASE.replace("/api", "")}${profile.profileImage}`
//                         : "https://heroui.com/avatars/avatar-1.png"
//                     }
//                     style={{ backgroundSize: "cover" }}
//                   />
//                 </Tooltip>
//               </div>
//             </div>
//             <div className="flex flex-col gap-0">
//               <p className="font-bold">{profile?.firstName} {profile?.lastName}</p>
//               <p>{profile?.email}</p>
//             </div>
//           </Card>

//           <div style={{ alignItems: "baseline", backgroundColor: "transparent" }}>
//             <Button
//               isIconOnly
//               startContent={<IoIosLogOut fontSize={18} />}
//               variant="flat"
//               onClick={handleLogout}
//               color="danger"
//               size="sm"
//               radius="sm"
//             />
//           </div>
//         </div>

//         {editing && (
//           <Card shadow="sm" className="w-fit my-2 p-3" radius="sm" style={{ backgroundColor: "transparent" }}>
//             <div className="flex flex-row gap-2">
//               <Input
//                 label="First Name"
//                 labelPlacement="outside"
//                 variant="bordered"
//                 value={formData.firstName}
//                 className="w-fit my-1"
//                 onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
//               />
//               <Input
//                 label="Last Name"
//                 labelPlacement="outside"
//                 variant="bordered"
//                 value={formData.lastName}
//                 className="w-fit my-1"
//                 onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
//               />
//             </div>
//             <div className="flex gap-2 pt-2">
//               <Button startContent={<FaEdit />} variant="flat" size="sm" radius="sm" color="primary" onClick={handleSave}>
//                 Save
//               </Button>
//               <Button variant="light" size="sm" onClick={() => setEditing(false)}>
//                 Cancel
//               </Button>
//             </div>
//           </Card>
//         )}

//         {editing && (<>
//           <Modal isOpen={isOpen} className="w-fit" placement="center" radius="none" onOpenChange={onOpenChange} size="md">
//             <ModalContent>
//               {(onClose) => (
//                 <>
//                   <div className="flex flex-col gap-2">
//                     <ModalHeader className="pb-0 pt-2 px-4 flex-col items-start">
//                     </ModalHeader>
//                     <ModalBody className="overflow-visible py-2">
//                       <Image
//                         src={
//                           profile?.profileImage
//                             ? `${API_BASE.replace("/api", "")}${profile.profileImage}`
//                             : "https://heroui.com/avatars/avatar-1.png"
//                         }
//                         alt="Profile image"
//                         radius="none"
//                         onClick={() => fileInputRef.current?.click()}
//                         className="
//                           w-[60vw] h-[60vw]   /* default for mobile */
//                           md:w-[40vw] md:h-[40vw] /* medium screens */
//                           lg:w-[30vw] lg:h-[30vw] /* large screens */
//                           object-cover cursor-pointer
//                         "
//                       />
//                       <div style={{ fontSize: 12, color: "GrayText" }} className="flex flex-row items-center"><FaHandPointer className="mr-2" />Tap image to replace::</div>
//                     </ModalBody>
//                     <Input
//                       type="file"
//                       size="sm"
//                       accept=".jpg,.jpeg,.png,.pdf"
//                       className="hidden w-fit"
//                       label="Choose Files"
//                       labelPlacement="outside"

//                       onChange={handleAvatarUpload}
//                       ref={fileInputRef}
//                     />
//                   </div>
//                   <ModalFooter>
//                     <Button startContent={<FaTrash />} variant="flat" radius="sm" color="danger" size="sm" onClick={handleAvatarDelete}>
//                       Delete Avatar
//                     </Button>
//                   </ModalFooter>
//                 </>
//               )}
//             </ModalContent>
//           </Modal>
//         </>)}
//       </Card>
//     </div>
//   );
// }
