"use client";
import { Logo } from "@/components/ui/Logo";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, Building2, ExternalLink, FileText, Home, Inbox, LayoutDashboard, LogOut, Menu, Phone, Search, Settings, Sparkles, Users, X, CalendarDays } from "lucide-react";
import { logout } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/home", label: "Home page", icon: Home },
  { href: "/admin/about", label: "About page", icon: FileText },
  { href: "/admin/services", label: "Services", icon: Sparkles },
  { href: "/admin/projects", label: "Projects", icon: BriefcaseBusiness },
  { href: "/admin/clients", label: "Clients", icon: Building2 },
  { href: "/admin/events", label: "Events calendar", icon: CalendarDays },
  { href: "/admin/contact", label: "Contact & social", icon: Phone },
  { href: "/admin/seo", label: "SEO", icon: Search },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: true },
  { href: "/admin/settings", label: "Account", icon: Settings },
];

export function AdminNav({ name, email, role, newEnquiries }: { name: string; email: string; role: "ADMIN" | "EDITOR"; newEnquiries: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const all = role === "ADMIN" ? [...links, { href: "/admin/users", label: "Users & roles", icon: Users }] : links;

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Logo className="h-8 w-auto" />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 hover:bg-paper">
          <Menu className="size-5" />
        </button>
      </div>
      {open && <div className="fixed inset-0 z-40 bg-charcoal/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-charcoal text-white transition-transform lg:sticky lg:top-0 lg:h-svh lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <Link href="/admin" onClick={() => setOpen(false)}>
            <Logo light title="BrandBox admin" className="h-9 w-auto" />
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3" aria-label="Admin">
          <ul className="grid gap-0.5">
            {all.map((l) => {
              const active = "exact" in l && l.exact ? path === l.href : path.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition", active ? "bg-lime text-charcoal" : "text-white/75 hover:bg-white/10 hover:text-white")}
                  >
                    <l.icon className="size-[18px]" aria-hidden />
                    <span className="flex-1">{l.label}</span>
                    {"badge" in l && l.badge && newEnquiries > 0 && (
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", active ? "bg-charcoal text-lime" : "bg-lime text-charcoal")}>{newEnquiries}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <a href="/" target="_blank" className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white">
            <ExternalLink className="size-[18px]" aria-hidden /> View website
          </a>
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="truncate text-xs text-white/60">
            {email} · {role === "ADMIN" ? "Admin" : "Editor"}
          </p>
          <form action={logout} className="mt-3">
            <button className="flex w-full items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
