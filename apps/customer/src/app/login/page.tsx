"use client";

import SignInForm from "@pèlerin-apps/ui/components/sign-in-form";
import SignUpForm from "@pèlerin-apps/ui/components/sign-up-form";
import Link from "next/link";
import { useState } from "react";

export default function LoginPage() {
  const [showSignIn, setShowSignIn] = useState(false);

  return (
    <>
      {showSignIn ? (
        <SignInForm onSwitchToSignUp={() => setShowSignIn(false)} />
      ) : (
        <SignUpForm onSwitchToSignIn={() => setShowSignIn(true)} />
      )}
      <p className="mt-6 text-center text-muted-foreground text-sm">
        Opening a new store?{" "}
        <Link
          className="font-medium text-indigo-600 hover:text-indigo-800"
          href={"/register" as never}
        >
          Register your store
        </Link>
      </p>
    </>
  );
}
