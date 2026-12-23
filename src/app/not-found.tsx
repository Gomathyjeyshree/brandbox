import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-paper px-6 text-center text-ink">
      <div>
        <LogoMark className="mx-auto size-24 [animation:spin-slow_14s_linear_infinite]" />
        <p className="mt-8 text-[clamp(96px,18vw,200px)] font-extrabold leading-none tracking-tighter text-navy">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-navy">This box is empty.</h1>
        <p className="mx-auto mt-4 max-w-md text-mute">The page you were looking for has moved, or never existed. Let&apos;s get you back to the show.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-coral px-6 font-bold text-white hover:bg-[#e94e34]">Go home</Link>
          <Link href="/work" className="inline-flex min-h-12 items-center rounded-full px-6 font-bold text-navy ring-2 ring-inset ring-navy/20 hover:ring-navy">See our work</Link>
        </div>
      </div>
    </main>
  );
}
