"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Hides the public site chrome (header, footer, cart drawer, search overlay,
 * smooth-scroll, custom cursor, intro) on the admin routes. The admin portal
 * owns its own chrome and layout.
 */
export function ChromeGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(pathname?.startsWith("/admin") ?? false);
  }, [pathname]);

  if (isAdmin) return null;
  return <>{children}</>;
}