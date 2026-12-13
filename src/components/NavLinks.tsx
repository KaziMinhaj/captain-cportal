"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/roles", label: "Roles" },
  { href: "/admin/users", label: "Users" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <>
      {links.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Button
            key={href}
            variant={active ? "secondary" : "ghost"}
            className={active ? "font-semibold" : undefined}
            nativeButton={false}
            render={<Link href={href} aria-current={active ? "page" : undefined} />}
          >
            {label}
          </Button>
        );
      })}
    </>
  );
}
