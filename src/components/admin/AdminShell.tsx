"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, LogOut, Menu, X, ExternalLink } from "lucide-react";
import { ADMIN_NAV } from "./nav";
import { BitsolBranding } from "@/components/branding/BitsolBranding";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BRANDING } from "@/lib/branding";
import { cn } from "@/lib/utils";
import type { Permission } from "@/lib/rbac";

export function AdminShell({
  user,
  permissions,
  children,
}: {
  user: { name: string; role: string };
  permissions: Permission[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const allowed = new Set(permissions);
  const groups = ADMIN_NAV.map((g) => ({
    ...g,
    items: g.items.filter((i) => allowed.has(i.permission)),
  })).filter((g) => g.items.length);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh bg-secondary/30">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex w-72 flex-col border-e bg-card transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b px-5">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Building2 className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-bold">{BRANDING.product.shortName}</span>
            <span className="truncate text-[11px] text-muted-foreground">Administration</span>
          </span>
          <button
            type="button"
            className="ms-auto rounded-lg p-1.5 hover:bg-secondary lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="scroll-slim flex-1 overflow-y-auto px-3 py-4">
          {groups.map((group) => (
            <div key={group.title} className="mb-5">
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
                          active
                            ? "bg-primary text-primary-foreground font-medium shadow-soft"
                            : "text-foreground hover:bg-secondary"
                        )}
                      >
                        <item.icon className="size-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <Badge className="mt-0.5 bg-primary/10 text-[10px] text-primary">
                {user.role.replace("_", " ")}
              </Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="flex-1">
              <Button variant="outline" size="sm" className="w-full gap-1.5">
                <ExternalLink className="size-3.5" /> Site
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={signOut}>
              <LogOut className="size-3.5" /> Sign out
            </Button>
          </div>
          <div className="mt-3">
            <BitsolBranding className="justify-center text-[10px]" />
          </div>
        </div>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/80 px-4 backdrop-blur lg:px-8">
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-secondary lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="size-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{BRANDING.product.office}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {BRANDING.product.subtitle}
            </p>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
