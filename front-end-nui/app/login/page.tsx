"use client";
 
import "./blog.css";
import { LoginTextData } from "@/apptexts/TextAndLanguage"
import UpdateSignIn from "./update";

export default function LoginPage() {
  return (<>
      <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", textAlign: "left" }} className="mb-3">{LoginTextData.LoginButton}</h2>
      <UpdateSignIn />
  </>);
} 