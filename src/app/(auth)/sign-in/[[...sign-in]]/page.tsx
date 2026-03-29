import { SignIn } from "@clerk/nextjs";
import Image from "next/image";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090909]">
      <div className="mb-8">
        <Image
          src="/logo-light.png"
          alt="commerceX"
          width={200}
          height={18}
          priority
        />
      </div>
      <SignIn />
    </div>
  );
}
