import { Logo } from "@/components/ui/Logo";
import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-charcoal lg:block">
        <Image src="/portfolio/workday-unwind-stage.jpg" alt="" fill priority sizes="50vw" className="object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime">BrandBox CMS</p>
          <p className="mt-3 font-display text-4xl font-extrabold leading-tight">Manage your website, projects and enquiries in one place.</p>
        </div>
      </div>
      <div className="grid place-items-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Logo className="h-11 w-auto" />
          <h1 className="mt-10 text-3xl font-extrabold">Sign in</h1>
          <p className="mt-2 text-sm text-mute">Admin access only.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
