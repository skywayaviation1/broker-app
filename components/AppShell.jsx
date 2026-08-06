"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  Kanban,
  Users,
  Plane,
  FileText,
  Send,
  BriefcaseBusiness,
  CreditCard,
  Workflow,
  Settings,
  Radio,
} from "lucide-react";
import { tenant } from "@/lib/seed";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/pipeline", label: "Pipeline", icon: Kanban },
  { href: "/trips", label: "Trips", icon: Plane },
  { href: "/sourcing", label: "Sourcing", icon: Send },
  { href: "/quotes", label: "Quotes", icon: FileText },
  { href: "/proposals", label: "Proposals", icon: BriefcaseBusiness },
  { href: "/operations", label: "Operations", icon: Plane },
  { href: "/finance", label: "Finance", icon: CreditCard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/automation", label: "Automation", icon: Workflow },
];

export default function AppShell({ children, title, subtitle, actions }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,white_88%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-4 sm:px-6">
          <Link href="/inbox" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--ink)] text-white">
              <Radio className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <span className="leading-tight">
              <span className="font-display block text-[15px] font-semibold tracking-tight text-[var(--ink)]">
                BrokerSuite
              </span>
              <span className="block text-[11px] text-[var(--slate)]">{tenant.name}</span>
            </span>
          </Link>

          <nav className="scroll-thin hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto md:flex">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--sky-soft)] text-[var(--sky-deep)]"
                      : "text-[var(--ink-soft)] hover:bg-[var(--line-soft)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-2.5 py-1 text-[11px] text-[var(--slate)]">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--emerald)]" />
              AI intake live
            </span>
            <Link
              href="/settings"
              className="rounded-md p-2 text-[var(--slate)] hover:bg-[var(--line-soft)]"
              aria-label="Settings"
            >
              <Settings className="h-4 w-4" />
            </Link>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--sky)] text-[12px] font-semibold text-white">
              JM
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
        {(title || actions) && (
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              {title && (
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  {title}
                </h1>
              )}
              {subtitle && <p className="mt-0.5 text-sm text-[var(--slate)]">{subtitle}</p>}
            </div>
            {actions}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
