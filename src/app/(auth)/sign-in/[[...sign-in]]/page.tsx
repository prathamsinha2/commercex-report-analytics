import { SignIn } from "@clerk/nextjs";
import Image from "next/image";

export default function SignInPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0a0a12] overflow-hidden">
      {/* Animated gradient orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[oklch(0.635_0.24_30_/_8%)] blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-[oklch(0.62_0.19_250_/_6%)] blur-[100px] animate-pulse [animation-delay:1s]" />

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-bg opacity-60" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-10">
          <Image
            src="/logo-light.png"
            alt="commerceX"
            width={220}
            height={20}
            priority
            className="drop-shadow-[0_0_30px_oklch(0.635_0.24_30_/_25%)]"
          />
        </div>
        <div className="animate-fade-up">
          <SignIn />
        </div>
        <p className="mt-8 text-xs text-white/25 tracking-widest uppercase">
          Analytics Portal
        </p>
      </div>
    </div>
  );
}
