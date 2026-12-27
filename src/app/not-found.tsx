import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="site grid min-h-[100svh] place-items-center bg-paper px-6 text-center">
      <div>
        <LogoMark className="mx-auto size-24 [animation:spin-slow_14s_linear_infinite]" />
        <p className="mt-8 text-[clamp(96px,18vw,200px)] font-extrabold leading-none tracking-tighter text-heading">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-heading">This box is empty.</h1>
        <p className="mx-auto mt-4 max-w-md text-mute">The page you were looking for has moved, or never existed. Let&apos;s get you back to the show.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-coral px-6 font-bold text-on-accent hover:bg-[rgb(var(--g-b9f25a))]">Go home</Link>
          <Link href="/services" className="inline-flex min-h-12 items-center rounded-full px-6 font-bold text-heading ring-2 ring-inset ring-white/30 hover:ring-coral">See our services</Link>
        </div>
      </div>
    </main>
  );
}
