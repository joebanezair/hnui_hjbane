"use client"
import { LoginTextData, MainTarea } from '@/apptexts/TextAndLanguage'
import { Button } from '@heroui/button'
import { Card } from '@heroui/card'
import { Input, Textarea } from '@heroui/input'
import React, { useEffect, useRef, useState } from 'react'
import "./blog.css"
import { IoFileTrayFullSharp } from "react-icons/io5";
import { FaLocationDot, FaPerson } from "react-icons/fa6";
import { MdPublish } from "react-icons/md";
import { Modal, ModalBody, ModalHeader, ModalFooter, useDisclosure, ModalContent } from '@heroui/modal'
import { SiTask } from "react-icons/si";
import { RiDeleteBinFill } from "react-icons/ri";
import { FaPeopleGroup } from "react-icons/fa6";
import { addToast } from '@heroui/toast'
import { Divider } from '@heroui/divider'
import { Badge } from '@heroui/badge'
import { BsShop } from "react-icons/bs";
import { Tooltip } from '@heroui/tooltip'
import { RiEBike2Fill } from "react-icons/ri";
import { FaAddressBook } from "react-icons/fa";

const PostForm = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

  // Form state
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [maxPickups, setmaxPickups] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [description, setDescription] = useState(MainTarea.Lorem);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipcode, setZipcode] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [showFileInput, setShowFileInput] = useState(false);
  const [showAddressInput, setAddressInput] = useState(false);
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>([]);

  // File input ref to hard-reset the native input
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
      e.target.value = ""; // reset selection
    }
  };

  const handlePost = async (e?: React.FormEvent) => {
    e?.preventDefault();

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("currency", currency);
      formData.append("address", address);
      formData.append("city", city);
      formData.append("zipcode", zipcode);
      formData.append("maxPickups", maxPickups);

      files.forEach((file) => {
        formData.append("files", file);
      });

      // 🔒 Get token from localStorage (or context)
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE}/gigs`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,   // attach JWT
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to post gig");
      }

      const data = await response.json();
      console.log("Gig created:", data);

      addToast({
        title: "Gig posted successfully 🎉",
        description: "Your gig has been created.",
        timeout: 3000,
      });

      clearForm();
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    }
  };
  // 
  const clearForm = () => {
    setTitle('');
    setPrice('');
    setmaxPickups('');
    setCurrency('USD');
    setDescription('');
    setAddress('');
    setCity('');
    setZipcode('');
    setFiles([]);
    setShowFileInput(false);
    setAddressInput(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const radiusGroup = "none";


  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));

    // ✅ Prevents automatic re-upload
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };


  return (
    // border-b border-gray-none
    <Card className='p-2 m-0' radius='none' style={{ borderStyle: "solid" }} shadow='none'>
      <div className='flex flex-wrap gap-1'>
        <Button onPress={onOpen} startContent={<SiTask size={20} />}
          variant="solid"
          color='success' style={{ borderWidth: 1 }} className='text-xs font-bold border bg-transparent border-gray-700' size='sm'>
          <span style={{ }}>Create Gig</span>
        </Button>
         <Button onPress={onOpen} startContent={<FaAddressBook size={20} />}
          variant="solid"
          color='success' style={{ borderWidth: 1 }} className='text-xs font-bold border bg-transparent border-gray-700' size='sm'>
          <span style={{ }}>Book</span>
        </Button>
         <Button onPress={onOpen} startContent={<BsShop size={20} />}
          variant="solid"
          color='success' style={{ borderWidth: 1 }} className='text-xs font-bold border bg-transparent border-gray-700' size='sm'>
          <span style={{ }}>Sell</span>
        </Button>
         <Button onPress={onOpen} startContent={<RiEBike2Fill size={20} />}
          variant="solid"
          color='success' style={{ borderWidth: 1 }} className='text-xs font-bold border bg-transparent border-gray-700' size='sm'>
          <span style={{ }}>Drive</span>
        </Button>
      </div>

      {isOpen ? (<>
        <Modal isOpen={isOpen} size='xl' radius='none' className='p-0' onOpenChange={onOpenChange}>
          <ModalContent>
            {(onClose) => (
              <form onSubmit={handlePost}>
                <ModalHeader className="flex flex-col"><h2 className='px-1'>{LoginTextData.PostHustla}</h2></ModalHeader>

                <ModalBody>
                  <Card radius="none" shadow="none" className="flex w-full flex-col gap-2 p-1">
                    <div className="responsive-row gap-2">
                      <Input
                        className="w-fit"
                        label="Title"
                        labelPlacement="outside"
                        placeholder="Enter Task Title"
                        value={title}
                        radius={radiusGroup}
                        onChange={(e) => setTitle(e.target.value)}
                      />

                      <Input
                        type="number"
                        min={0}
                        className="w-fit"
                        label="Price"
                        labelPlacement="outside"
                        placeholder="Enter price"
                        value={price}
                        radius={radiusGroup}
                        onChange={(e) => setPrice(e.target.value)}
                      />
                    </div>

                    <Textarea
                      className="w-full"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      // label={MainTarea.Description}
                      labelPlacement="outside"
                      radius={radiusGroup}
                      placeholder={MainTarea.Description}
                    />

                    <div className='responsive-row'>
                      <Button
                        type="button"
                        variant="flat"
                        startContent={<IoFileTrayFullSharp />}
                        radius={radiusGroup}
                        className='w-fit'
                        onClick={() => setShowFileInput(prev => !prev)}
                      >
                        {showFileInput ? "Hide File Area" : "Add File"}
                      </Button>

                      <Button
                        type="button"
                        variant="flat"
                        startContent={<FaLocationDot />}
                        radius={radiusGroup}
                        className='w-fit'
                        onClick={() => setAddressInput(prev => !prev)}
                      >
                        {showAddressInput ? "Hide Address" : "Add Address"}
                      </Button>
                      <Input
                        type="number"
                        min={0}
                        className="w-fit"
                        startContent={<FaPeopleGroup />}
                        placeholder="Max pickups"
                        value={maxPickups}
                        radius={radiusGroup}
                        required
                        onChange={(e) => setmaxPickups(e.target.value)}
                      />
                    </div>

                    {showAddressInput && (
                      <>
                        <div className='responsive-row'>
                          <Input
                            className="w-fit"
                            label="City (Optional)"
                            labelPlacement="outside"
                            placeholder="Enter city"
                            value={city}
                            radius={radiusGroup}
                            onChange={(e) => setCity(e.target.value)}
                          />
                          <Input
                            className="w-full"
                            label="Address (optional)"
                            labelPlacement="outside"
                            placeholder="Enter address"
                            value={address}
                            radius={radiusGroup}
                            onChange={(e) => setAddress(e.target.value)}
                          />
                        </div>

                        <Input
                          type="number"
                          className="w-fit"
                          label="Zipcode (optional)"
                          labelPlacement="outside"
                          placeholder="Enter zipcode"
                          value={zipcode}
                          radius={radiusGroup}
                          onChange={(e) => setZipcode(e.target.value)}
                        />
                      </>
                    )}

                    {showFileInput && (
                      <>
                        <input
                          id="cover-upload"
                          type="file"
                          multiple
                          accept=".jpg,.jpeg,.png,.pdf"
                          className="sr-only"
                          onChange={handleFileChange}
                          ref={fileInputRef}
                        />

                        <div className="col-span-full">
                          <label className="block text-sm font-medium text-white mb-2">
                            Add Image :
                          </label>

                          <div
                            onClick={() => fileInputRef.current?.click()}
                            className="
                              mt-2 flex flex-col items-center justify-center
                              rounded-lg border border-dashed border-white/25
                              px-6 py-10 cursor-pointer transition
                              hover:border-indigo-400 hover:bg-white/5
                            ">
                            <svg
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden="true"
                              className="mx-auto size-12 text-gray-500"
                            >
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.97.97a.75.75 0 1 1-1.06 1.06l-5.16-5.159a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z"
                              />
                            </svg>

                            <div className="mt-4 text-sm text-gray-300">
                              <span className="font-semibold text-indigo-400 hover:text-indigo-300">
                                Click to upload
                              </span>{" "}
                              or drag and drop
                            </div>

                            <p className="text-xs text-gray-500 mt-1">
                              JPG, JPEG, PNG, PDF — up to 10MB
                            </p>
                          </div>
                        </div>

                        {files.length > 0 && (
                          <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {files.map((file, idx) => {
                              const isImage = file.type.startsWith("image/");

                              return (
                                <div
                                  key={idx}
                                  className="relative rounded-md border border-gray-600 p-1"
                                >
                                  {/* Thumbnail */}
                                  {isImage ? (
                                    <img
                                      src={URL.createObjectURL(file)}
                                      alt={file.name}
                                      className="w-full h-24 object-cover rounded"
                                    />
                                  ) : (
                                    <div className="w-full h-24 flex items-center justify-center bg-gray-800 rounded text-gray-300 text-xs">
                                      PDF File
                                    </div>
                                  )}

                                  {/* File name */}
                                  <p className="mt-1 text-xs text-gray-300 truncate">{file.name}</p>

                                  {/* Size */}
                                  <p className="text-[10px] text-gray-500">
                                    {Math.round(file.size / 1024)} KB
                                  </p>

                                  {/* Remove button */}
                                  <Button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removeFile(idx);
                                    }}
                                    isIconOnly
                                    size='sm'
                                    radius={radiusGroup}
                                    className="absolute top-1 right-1 text-[10px]"
                                  >
                                    ✕
                                  </Button>

                                </div>
                              );
                            })}
                          </div>
                        )}


                      </>
                    )}
                  </Card>
                </ModalBody>

                <ModalFooter className="gap-2">
                  <Button
                    type="button"
                    variant="flat"
                    color="danger"
                    radius={radiusGroup}
                    startContent={<RiDeleteBinFill fontSize={15} />}
                    onClick={clearForm}
                  >
                    Clear
                  </Button>

                  <Button
                    type="submit"
                    color="primary"
                    variant="flat"
                    radius={radiusGroup}
                    startContent={<MdPublish fontSize={15} />}
                  >
                    Post
                  </Button>
                </ModalFooter>
              </form>
            )}
          </ModalContent>
        </Modal>
      </>) : null}
    </Card>
  );
};

export default PostForm;






{/* <div className='flex flex-wrap gap-1'>
        <Button onPress={onOpen} startContent={<SiTask size={20} style={{ color: "white" }} />}
        // text-xs font-bold border border-green-600 
          variant="solid"
          color='success' style={{ borderWidth: 2 }} className='text-xs font-bold border border-gray-600' size='sm'>
          <span style={{ }}>Create Gig</span>
        </Button>
        <Button onPress={onOpen} startContent={<FaAddressBook size={20} style={{ color: "white" }} />}
          color="secondary" style={{ borderWidth: 2 }} className='text-xs  font-bold border border-violet-600' size='sm'>
          <span style={{ color: "white" }}>Book</span>
        </Button>
        <Button onPress={onOpen} startContent={<BsShop size={20} style={{ color: "white" }} />}
          color='primary' style={{ borderWidth: 2 }} className='text-xs font-bold border border-blue-600' size='sm'>
          <span style={{ color: "white" }}>Sell</span>
        </Button>
        <Tooltip content={<span className='text-gray-700'>Go-To</span>}>
          <Button onPress={onOpen} startContent={<RiEBike2Fill fontSize={20} style={{color:"white"}} />}
            color='warning' style={{ borderWidth: 2 }} className='text-xs font-bold border border-yellow-600' size="sm">
              <span className='text-white'>Drive</span>
          </Button>
        </Tooltip>
      </div> */}