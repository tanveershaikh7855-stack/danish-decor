"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ExternalLink,
  Flower2,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Percent,
  Settings,
  ShoppingBag,
  Tags,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ToastProvider, useToast } from "@/components/admin/Toast";
import { createClient } from "@/lib/supabase/client";
import SetupNotice from "@/components/site/SetupNotice";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: ShoppingBag },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Gallery", href: "/admin/gallery", icon: ImageIcon },
  { label: "Services", href: "/admin/services", icon: Wrench },
  { label: "Offers", href: "/admin/offers", icon: Percent },
  { label: "Website Settings", href: "/admin/settings", icon: Settings },
  { label: "Business Info", href: "/admin/business", icon: Building2 },
];

export default function AdminShell({
  children,
  configured,
  userEmail,
}: {
  children: React.ReactNode;
  configured: boolean;
  userEmail?: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-cream">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userEmail={userEmail}
        />
        <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
          <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-line bg-cream/90 px-4 backdrop-blur md:px-8">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="btn btn-ghost btn-sm !p-2 rounded-xl lg:hidden"
            >
              <Menu size={19} />
            </button>
            <Link
              href="/"
              target="_blank"
              className="ml-auto hidden items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink sm:flex"
            >
              View website
              <ExternalLink size={14} />
            </Link>
            {!configured && (
              <span className="badge badge-warning">Setup required</span>
            )}
            <LogoutButton />
          </header>
          {!configured && (
            <div className="px-4 pt-4 md:px-8">
              <SetupNotice />
            </div>
          )}
          <main className="flex-1 p-4 md:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}

function Sidebar({
  open,
  onClose,
  userEmail,
}: {
  open: boolean;
  onClose: () => void;
  userEmail?: string;
}) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-white transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Link href="/admin" onClick={onClose} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Flower2 size={18} />
            </span>
            <span className="font-display text-lg font-semibold text-ink">
              Admin Panel
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="btn btn-ghost btn-sm !p-2 rounded-xl lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-ink-soft hover:bg-ink/5 hover:text-ink"
                )}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <Home size={17} />
            Public Website
          </Link>
        </nav>

        <div className="border-t border-line p-4">
          {userEmail && (
            <p className="mb-3 truncate px-1 text-xs text-ink-soft" title={userEmail}>
              Signed in as <span className="font-semibold text-ink">{userEmail}</span>
            </p>
          )}
          <LogoutButton full />
        </div>
      </aside>
    </>
  );
}

function LogoutButton({ full }: { full?: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  const handleLogout = useCallback(async () => {
    setPending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast("Could not log out. Please try again.", "error");
      setPending(false);
    }
  }, [router, toast]);

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className={cn(
        "btn btn-danger btn-sm",
        full && "w-full"
      )}
    >
      <LogOut size={15} />
      {pending ? "Logging out…" : "Logout"}
    </button>
  );
}