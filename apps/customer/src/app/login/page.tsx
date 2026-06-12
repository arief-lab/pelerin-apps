"use client";

import Link from "next/link";
import { useState } from "react";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";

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
          // @ts-expect-error Next.js typed routes may not pick up newly created pages yet
          href="/register"
        >
          Register your store
        </Link>
      </p>
    </>
  );
}
