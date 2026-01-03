import { Button } from "@heroui/button";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown";
import { cn } from "@heroui/theme";
import { Tooltip } from "@heroui/tooltip";
import { RiMenuFoldFill } from "react-icons/ri";
import { FaAngleDoubleRight, FaRegSave, FaSave, FaShareAltSquare, FaTrashAlt } from "react-icons/fa";
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@heroui/modal";
import { useEffect, useState } from "react";
import { SlOptions } from "react-icons/sl";
import { Chip } from "@heroui/chip";
import { Input, Textarea } from "@heroui/input";
import { FaCoins, FaDeleteLeft, FaFile, FaLocationDot, FaPeopleGroup } from "react-icons/fa6";
import { Card, CardBody, CardFooter } from "@heroui/card";
import { Image } from "@heroui/image";


export const AddNoteIcon = (props: any) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 24 24"
      width="1em"
      {...props}
    >
      <path
        d="M7.37 22h9.25a4.87 4.87 0 0 0 4.87-4.87V8.37a4.87 4.87 0 0 0-4.87-4.87H7.37A4.87 4.87 0 0 0 2.5 8.37v8.75c0 2.7 2.18 4.88 4.87 4.88Z"
        fill="currentColor"
        opacity={0.4}
      />
      <path
        d="M8.29 6.29c-.42 0-.75-.34-.75-.75V2.75a.749.749 0 1 1 1.5 0v2.78c0 .42-.33.76-.75.76ZM15.71 6.29c-.42 0-.75-.34-.75-.75V2.75a.749.749 0 1 1 1.5 0v2.78c0 .42-.33.76-.75.76ZM12 14.75h-1.69V13c0-.41-.34-.75-.75-.75s-.75.34-.75.75v1.75H7c-.41 0-.75.34-.75.75s.34.75.75.75h1.81V18c0 .41.34.75.75.75s.75-.34.75-.75v-1.75H12c.41 0 .75-.34.75-.75s-.34-.75-.75-.75Z"
        fill="currentColor"
      />
    </svg>
  );
};

export const CopyDocumentIcon = (props: any) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 24 24"
      width="1em"
      {...props}
    >
      <path
        d="M15.5 13.15h-2.17c-1.78 0-3.23-1.44-3.23-3.23V7.75c0-.41-.33-.75-.75-.75H6.18C3.87 7 2 8.5 2 11.18v6.64C2 20.5 3.87 22 6.18 22h5.89c2.31 0 4.18-1.5 4.18-4.18V13.9c0-.42-.34-.75-.75-.75Z"
        fill="currentColor"
        opacity={0.4}
      />
      <path
        d="M17.82 2H11.93C9.67 2 7.84 3.44 7.76 6.01c.06 0 .11-.01.17-.01h5.89C16.13 6 18 7.5 18 10.18V16.83c0 .06-.01.11-.01.16 2.23-.07 4.01-1.55 4.01-4.16V6.18C22 3.5 20.13 2 17.82 2Z"
        fill="currentColor"
      />
      <path
        d="M11.98 7.15c-.31-.31-.84-.1-.84.33v2.62c0 1.1.93 2 2.07 2 .71.01 1.7.01 2.55.01.43 0 .65-.5.35-.8-1.09-1.09-3.03-3.04-4.13-4.16Z"
        fill="currentColor"
      />
    </svg>
  );
};

export const EditDocumentIcon = (props: any) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 24 24"
      width="1em"
      {...props}
    >
      <path
        d="M15.48 3H7.52C4.07 3 2 5.06 2 8.52v7.95C2 19.94 4.07 22 7.52 22h7.95c3.46 0 5.52-2.06 5.52-5.52V8.52C21 5.06 18.93 3 15.48 3Z"
        fill="currentColor"
        opacity={0.4}
      />
      <path
        d="M21.02 2.98c-1.79-1.8-3.54-1.84-5.38 0L14.51 4.1c-.1.1-.13.24-.09.37.7 2.45 2.66 4.41 5.11 5.11.03.01.08.01.11.01.1 0 .2-.04.27-.11l1.11-1.12c.91-.91 1.36-1.78 1.36-2.67 0-.9-.45-1.79-1.36-2.71ZM17.86 10.42c-.27-.13-.53-.26-.77-.41-.2-.12-.4-.25-.59-.39-.16-.1-.34-.25-.52-.4-.02-.01-.08-.06-.16-.14-.31-.25-.64-.59-.95-.96-.02-.02-.08-.08-.13-.17-.1-.11-.25-.3-.38-.51-.11-.14-.24-.34-.36-.55-.15-.25-.28-.5-.4-.76-.13-.28-.23-.54-.32-.79L7.9 10.72c-.35.35-.69 1.01-.76 1.5l-.43 2.98c-.09.63.08 1.22.47 1.61.33.33.78.5 1.28.5.11 0 .22-.01.33-.02l2.97-.42c.49-.07 1.15-.4 1.5-.76l5.38-5.38c-.25-.08-.5-.19-.78-.31Z"
        fill="currentColor"
      />
    </svg>
  );
};

export const DeleteDocumentIcon = (props: any) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 24 24"
      width="1em"
      {...props}
    >
      <path
        d="M21.07 5.23c-1.61-.16-3.22-.28-4.84-.37v-.01l-.22-1.3c-.15-.92-.37-2.3-2.71-2.3h-2.62c-2.33 0-2.55 1.32-2.71 2.29l-.21 1.28c-.93.06-1.86.12-2.79.21l-2.04.2c-.42.04-.72.41-.68.82.04.41.4.71.82.67l2.04-.2c5.24-.52 10.52-.32 15.82.21h.08c.38 0 .71-.29.75-.68a.766.766 0 0 0-.69-.82Z"
        fill="currentColor"
      />
      <path
        d="M19.23 8.14c-.24-.25-.57-.39-.91-.39H5.68c-.34 0-.68.14-.91.39-.23.25-.36.59-.34.94l.62 10.26c.11 1.52.25 3.42 3.74 3.42h6.42c3.49 0 3.63-1.89 3.74-3.42l.62-10.25c.02-.36-.11-.7-.34-.95Z"
        fill="currentColor"
        opacity={0.399}
      />
      <path
        clipRule="evenodd"
        d="M9.58 17a.75.75 0 0 1 .75-.75h3.33a.75.75 0 0 1 0 1.5h-3.33a.75.75 0 0 1-.75-.75ZM8.75 13a.75.75 0 0 1 .75-.75h5a.75.75 0 0 1 0 1.5h-5a.75.75 0 0 1-.75-.75Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
};

interface EditDropDownProps {
  gigId: string;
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
}

export default function EditDropDown({ gigId }: EditDropDownProps) {
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const iconClasses = "text-xl text-default-500 pointer-events-none shrink-0";
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [showAddressInput, setAddressInput] = useState(false);
  const [showPriceInput, setPriceInput] = useState(false);
  const [showFiles, setFiles] = useState(false);
  const [gig, setGig] = useState<Gig | null>(null);
  const [deletedFiles, setDeletedFiles] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [formOutput, setForm] = useState({
    title: "",
    description: "",
    price: "",
    currency: "",
    address: "",
    city: "",
    maxPickups:"",
    zipcode: "",
  });

  const [newFiles, setNewFiles] = useState<File[]>([]);
  const files = gig?.files ?? [];


  const fetchGigById = async (gigId: string) => {
    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/gigs/${gigId}`);
      const data = await res.json();

      console.log("FETCHED GIG:", data);

      const g = data.gig || data; // ✅ normalize shape

      setGig(g);

      setForm({
        title: g.title || "",
        description: g.description || "",
        price: g.price?.toString() || "",
        currency: g.currency || "",
        address: g.address || "",
        city: g.city || "",
        zipcode: g.zipcode || "",
        maxPickups: g.maxPickups || "",
      });

      setLoading(false);
    } catch (err) {
      console.error("Failed to load gig:", err);
      setLoading(false);
    }
  };

  const updateGig = async (gigId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const formData = new FormData();

      // ✅ Append text fields
      Object.entries(formOutput).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });

      // ✅ Append new files
      newFiles.forEach((file) => {
        formData.append("files", file);
      });

      // ✅ Append deleted files (as JSON string or multiple fields)
      deletedFiles.forEach((url) => {
        formData.append("deletedFiles", url);
      });

      const res = await fetch(`${API_BASE}/gigs/${gigId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to update gig");

      const updated = await res.json();
      setGig(updated.gig);
      setSuccess("Gig updated successfully");
      setDeletedFiles([]); // clear after successful update
    } catch (err: any) {
      setError(err.message);
    }
  };


  const {
    isOpen: isFilesOpen,
    onOpen: onFilesOpen,
    onOpenChange: onFilesOpenChange
  } = useDisclosure();

  const handleDeleteFile = (index: number) => {
    setGig(prev => {
      if (!prev) return prev;
      const fileToDelete = prev.files[index];
      setDeletedFiles(d => [...d, fileToDelete.url]); // or _id if you store it
      return { ...prev, files: prev.files.filter((_, i) => i !== index) };
    });
  };

  // ✅ Delete gig function
  const deleteGig = async (gigId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      if (!confirm("Are you sure you want to delete this gig? This action cannot be undone.")) {
        return; // user cancelled
      }

      const res = await fetch(`${API_BASE}/gigs/${gigId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete gig");

      const result = await res.json();
      setSuccess("Gig deleted successfully");

      // ✅ Optionally clear local state
      setGig(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (<>
    <Dropdown>
      <DropdownTrigger>
        <Chip style={{ cursor: "pointer" }} color="primary" radius="sm" variant="light" className="pl-1" size="sm"><SlOptions /></Chip>
      </DropdownTrigger>
      <DropdownMenu aria-label="Dropdown menu with icons" variant="faded">
        <DropdownItem
          key="new"
          startContent={<FaShareAltSquare className={iconClasses} />}
        >
          Share
        </DropdownItem>
        <DropdownItem
          key="copy"
          startContent={<CopyDocumentIcon className={iconClasses} />}
        >
          Copy link
        </DropdownItem>
        <DropdownItem
          key="edit"
          onClick={async () => {
            await fetchGigById(gigId);
            onOpen();
          }}
          startContent={<EditDocumentIcon className={iconClasses} />}
        >
          Edit file
        </DropdownItem>
        <DropdownItem
          key="delete"
          className="text-danger"
          color="danger"
          startContent={<DeleteDocumentIcon className={cn(iconClasses, "text-danger")} />}
          onClick={() => deleteGig(gigId)} // ✅ added
        >
          Delete gig
        </DropdownItem>

      </DropdownMenu>
    </Dropdown>
    {/* Modal */}
    <Modal isOpen={isOpen} hideCloseButton radius="none" onOpenChange={onOpenChange} size="lg" backdrop="blur">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader>Edit Gig: {gig?.title}</ModalHeader>
            <ModalBody>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateGig(gigId);
                    onClose();
                  }}
                  className="flex flex-col gap-4"
                >
                  <Input
                    label="Title"
                    labelPlacement="outside"
                    variant="flat"
                    radius="none"
                    value={formOutput.title}
                    onChange={(e) => setForm({ ...formOutput, title: e.target.value })}
                  />

                  <Textarea
                    label="Description"
                    labelPlacement="outside"
                    variant="flat"
                    radius="none"
                    value={formOutput.description}
                    onChange={(e) => setForm({ ...formOutput, description: e.target.value })}
                  />

                  <div className="flex flex-row gap-2">
                    <Button
                      type="button"
                      variant="flat"
                      startContent={<FaLocationDot />}
                      radius={"sm"}
                      size="sm"
                      color={showAddressInput ? "danger" : "default"}
                      className='w-fit border border-gray-700'
                      style={{borderBottomWidth: 2}}
                      onClick={() => setAddressInput(prev => !prev)}
                    >
                      {showAddressInput ? "Hide Address & Pick-ups" : "Edit Address & Pick-ups"}
                    </Button>
                    <Button
                      type="button"
                      variant="flat"
                      startContent={<FaCoins />}
                      radius={"sm"}
                      color={showPriceInput ? "danger" : "default"}
                      size="sm"
                      className='w-fit border border-gray-700'
                      style={{borderBottomWidth: 2}}
                      onClick={() => setPriceInput(prev => !prev)}
                    >
                      {showPriceInput ? "Hide Price" : "Edit Price"}
                    </Button>

                    <Button
                      type="button"
                      variant="flat"
                      startContent={<FaFile />}
                      radius="sm"
                      color={showFiles ? "danger" : "default"}
                      size="sm"
                      className='w-fit border border-gray-700'
                      style={{borderBottomWidth: 2}}
                      onPress={() => {
                        setFiles(prev => !prev); // ✅ toggle
                        onFilesOpen();           // ✅ open modal
                      }}
                    >
                      {showFiles ? "Hide Files" : "Edit Files"}
                    </Button>

                  </div>
                  {showAddressInput && (<>
                    <div className="flex flex-row gap-2">
                      <Input
                        label="City"
                        labelPlacement="outside"
                        variant="flat"
                        radius="none"
                        value={formOutput.city}
                        onChange={(e) => setForm({ ...formOutput, city: e.target.value })}
                      />

                      <Input
                        label="Zipcode"
                        labelPlacement="outside"
                        variant="flat"
                        radius="none"
                        value={formOutput.zipcode}
                        onChange={(e) => setForm({ ...formOutput, zipcode: e.target.value })}
                      />
                    </div>
                    <div>
                      <Input
                        label="Address"
                        labelPlacement="outside"
                        variant="flat"
                        radius="none"
                        value={formOutput.address}
                        onChange={(e) => setForm({ ...formOutput, address: e.target.value })}
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        min={0}
                        className="w-fit"
                        startContent={<FaPeopleGroup />}
                        placeholder="Max pickups"
                        value={formOutput.maxPickups}
                        radius={"none"}
                        required
                        onChange={(e) => setForm({...formOutput, maxPickups:e.target.value})}
                      />
                    </div>
                  </>)}

                  {showPriceInput && (<>
                    <div className="flex flex-row gap-2">
                      <Input
                        label="Price"
                        labelPlacement="outside"
                        variant="flat"
                        radius="none"
                        value={formOutput.price}
                        onChange={(e) => setForm({ ...formOutput, price: e.target.value })}
                      />

                      <Input
                        label="Currency"
                        labelPlacement="outside"
                        variant="flat"
                        radius="none"
                        value={formOutput.currency}
                        onChange={(e) => setForm({ ...formOutput, currency: e.target.value })}
                      />
                    </div>
                  </>)}
                  {showFiles && (<>
                    <Modal hideCloseButton isOpen={isFilesOpen} onOpenChange={onFilesOpenChange} radius="none" size="lg" backdrop="blur">
                      <ModalContent>
                        {(onClose) => (
                          <>
                            <ModalHeader>Manage Files</ModalHeader>

                            <ModalBody className="flex flex-col gap-4">

                              {/* Upload Input */}
                              <Input
                                label="Upload Files"
                                labelPlacement="outside"
                                type="file"
                                multiple
                                variant="flat"
                                radius="none"
                                onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
                              />

                              <div className="mt-2">
                                <h3 className="font-semibold">Existing Files</h3>
                                <div
                                  className="
                                    max-h-[50vh]
                                    overflow-y-scroll
                                    scrollbar-hide
                                    mt-2
                                    sm:max-h-none
                                  "
                                >
                                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                                    {files.map((f, i) => (
                                      <div key={i} className="relative flex flex-col items-center">
                                        <Card shadow="none" style={{borderBottomWidth: 3, borderLeftWidth: 2}} className="border border-gray-700" radius="sm">
                                          <CardBody className="overflow-visible p-0">
                                            <Image
                                              src={`${API_BASE.replace('/api', '')}${f.url}`}
                                              alt={f.originalName}
                                              className="w-full object-cover h-[120px]"
                                              radius="none"
                                              shadow="none"
                                              width="100%"
                                            />
                                          </CardBody>
                                          <CardFooter className="text-small border-t border-gray-700 justify-between">
                                            <b>file : {i}</b>
                                            <Chip variant="light" color="danger" className="pl-3"
                                              radius="none"
                                              startContent={<FaTrashAlt />} style={{ cursor: "pointer", borderBottomWidth: 1 }} onClick={() => {
                                                if (confirm(`Remove ${f.originalName}?`)) {
                                                  handleDeleteFile(i); // ✅ You implement this
                                                }
                                              }}>del?</Chip>
                                          </CardFooter>
                                        </Card>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>




                            </ModalBody>

                            <ModalFooter>
                              <Button
                                size="sm"
                                radius="sm"
                                variant="light" style={{borderBottomWidth: 2}}
                                className="border border-gray-700"
                                color="danger"
                                onPress={() => {
                                  setFiles(false);
                                  onClose;
                                }}
                              >
                                Close
                              </Button>

                              <Button
                                size="sm"
                                radius="sm" 
                                startContent={<FaSave />}
                                color="primary"
                                style={{borderBottomWidth: 2}}
                                className="border border-gray-700"
                                onPress={() => {
                                  // optional: trigger updateGig or upload logic
                                  setFiles(false);
                                  onClose();
                                }}
                              >
                                Save
                              </Button>
                            </ModalFooter>
                          </>
                        )}
                      </ModalContent>
                    </Modal>

                  </>)}

                  {success && <p className="text-green-600">{success}</p>}
                  {error && <p className="text-red-600">{error}</p>}

                  <ModalFooter>
                    <Button
                      size="sm"
                      radius="sm"
                      color="danger"
                      variant="light"
                      type="button" style={{borderBottomWidth: 2}}
                      className="border border-gray-700"
                      onPress={onClose}
                    >
                      Cancel
                    </Button>

                    <Button
                      size="sm"
                      radius="sm"
                      startContent={<FaSave />}
                      color="primary" style={{borderBottomWidth: 2}}
                      className="border border-gray-700"
                      type="submit"
                    >
                      Save
                    </Button>
                  </ModalFooter>
                </form>
              )}
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
    {/* Modal */}
  </>);
}
