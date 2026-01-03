"use client";
import { Card } from "@heroui/card";
import { SignupTextData } from "@/apptexts/TextAndLanguage";
import UpdateSignUp from "./update";

export default function SignUPage() {
  const signTxt = SignupTextData;
  return(<>
     <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", textAlign: "left" }} className="mb-3">{signTxt.SignupButton}</h2>
     <UpdateSignUp />
  </>)
}
 