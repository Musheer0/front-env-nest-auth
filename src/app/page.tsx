import Image from "next/image";
import FormCard from "../components/auth/shared/form-card";
import SignInForm from "@/components/auth/sign-in/sign-in-form";

export default function Home() {
  return (
    <div className="w-full h-screen flex items-center justify-center">
    <SignInForm/>
    </div>
  );
}
