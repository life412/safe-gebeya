"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Receipt, Wallet, User, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

interface BottomNavProps {
  mode?: "buyer" | "seller";
}

export default function BottomNav({ mode }: BottomNavProps) {
  const pathname = usePathname();
  const isBuyer = mode ? mode === "buyer" : pathname?.startsWith("/buyer");

  const navItems = isBuyer
    ? [
        { label: "Dashboard", href: "/buyer/dashboard", icon: LayoutGrid },
        { label: "Orders", href: "/buyer/orders", icon: Receipt },
        { label: "Protection", href: "/buyer/protection", icon: ShieldCheck },
        { label: "Profile", href: "/buyer/profile", icon: User },
      ]
    : [
        { label: "Dashboard", href: "/seller/dashboard", icon: LayoutGrid },
        { label: "Orders", href: "/seller/orders", icon: Receipt },
        { label: "Wallet", href: "/seller/wallet", icon: Wallet },
        { label: "Profile", href: "/seller/kyc", icon: User },
      ];

  return (
    <nav className="shrink-0 bg-white border-t border-slate-100 px-2 py-1 flex justify-around items-center">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href === "/buyer/orders" && pathname?.startsWith("/buyer/tracking")) ||
          (item.href === "/seller/orders" && pathname?.startsWith("/seller/orders"));
        return (
          <Link key={item.label} href={item.href}>
            <motion.div
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg transition-colors ${
                isActive
                  ? "text-[#0066FF] font-semibold"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <div className={`p-1 rounded-md transition-colors ${isActive ? "bg-blue-50 text-[#0066FF]" : ""}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] leading-tight">{item.label}</span>
            </motion.div>
          </Link>
        );
      })}
    </nav>
  );
}
