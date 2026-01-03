import { Button } from '@heroui/button'
import React from 'react'
import { BsShop } from 'react-icons/bs'
import { FaAddressBook } from 'react-icons/fa'
import { RiEBike2Fill } from 'react-icons/ri'
import { SiTask } from 'react-icons/si'
import { FaCartShopping } from "react-icons/fa6";
import { IoStorefront } from "react-icons/io5";

const SavedFromApps = () => {

  const MyItemsData = [
    {
      icon: <SiTask size={20} />,
      toolTip: "Gigs",
      onClick: () => { },
    },
    {
      icon: <FaAddressBook size={20} />,
      toolTip: "Bookings",
      onClick: () => { },
    },
    {
      icon: <IoStorefront size={20} />,
      toolTip: "Store",
      onClick: () => { },
    },
    {
      icon: <FaCartShopping size={20} />,
      toolTip: "Cart",
      onClick: () => { },
    },
    {
      icon: <RiEBike2Fill size={22} />,
      toolTip: "Drive",
      onClick: () => { },
    },
  ];

  return (
    <div>
      <div className='flex flex-wrap gap-2'>

        {MyItemsData.map((item, index) => {
          return (<div key={index}>
            <Button size='sm' radius='sm' variant="flat"
              startContent={item.icon}
              color={
                item.toolTip === "Gigs"
                  ? "primary"
                  : item.toolTip === "Bookings"
                    ? "warning"
                    : item.toolTip === "Store"
                      ? "secondary"
                      : item.toolTip === "Cart"
                        ? "success"
                        : item.toolTip === "Drive"
                          ? "danger"
                          : "danger"
              }
              className='px-2 border
              cursor-pointer bg-transparent border-none hover:bg-green-50' >
              <div className='flex flex-row items-center'>
                {item.toolTip}
              </div>
            </Button>
          </div>)
        })}

      </div>
    </div>
  )
}

export default SavedFromApps



