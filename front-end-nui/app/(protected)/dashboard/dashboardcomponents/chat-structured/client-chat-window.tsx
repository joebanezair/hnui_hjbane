
import React from "react"
import { UseProfileData } from "./variables";

interface ChatWindowProps {
    receiverId: string;
    currentUser: string | undefined;
}

const ClientChatWindow: React.FC<ChatWindowProps> = ({ receiverId, currentUser })=>{
    const {} = UseProfileData();
    return (<>
        <div className="flex flex-col h-full border-none border-gray-300 rounded-none">
           <div className="flex bg-blue-50 rounded-lg flex-wrap border-b justify-between border-gray-300">

           </div>
        </div>
    </>)
}

export default ClientChatWindow;