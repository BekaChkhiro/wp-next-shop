"use client";

import Link from "next/link";
import { useUIStore } from "@/store/ui-store";
import { Drawer } from "@/components/ui/Drawer";

const menuItems = [
  { href: "/products", label: "პროდუქცია" },
  { href: "/category/new", label: "სიახლეები" },
  { href: "/category/sale", label: "ფასდაკლება" },
  { href: "/contact", label: "კონტაქტი" },
];

export function MobileMenu() {
  const { isMobileMenuOpen, closeMobileMenu } = useUIStore();

  return (
    <Drawer
      isOpen={isMobileMenuOpen}
      onClose={closeMobileMenu}
      position="left"
      title="მენიუ"
    >
      <nav className="flex flex-col gap-1">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={closeMobileMenu}
            className="rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </Drawer>
  );
}
