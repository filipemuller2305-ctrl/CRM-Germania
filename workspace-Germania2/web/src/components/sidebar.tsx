"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  Columns3,
  Inbox,
  MessageSquareText,
  Settings,
  Sun,
  Users,
} from "lucide-react";

const items = [
  { href: "/", label: "Meu Dia", icon: Sun, exact: true },
  { href: "/leads", label: "Central de Leads", icon: Inbox },
  { href: "/pipeline", label: "Pipeline", icon: Columns3 },
  { href: "/conversas", label: "Conversas", icon: MessageSquareText },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/pessoas", label: "Pessoas", icon: Users },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();

  function active(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  return (
    <aside className="scg-sidebar">
      <div className="scg-brand">
        <span className="scg-brand-mark">
          <Image
            className="scg-brand-logo"
            src="/brand/germania-logo-oficial.jpg"
            alt="Logotipo da Germânia Seguros"
            width={34}
            height={34}
            priority
          />
        </span>
        <span className="scg-brand-copy"><strong>Germânia</strong><small>Sistema Comercial</small></span>
      </div>
      <nav className="scg-nav" aria-label="Navegação principal">
        {items.map((item) => {
          const Icon = item.icon;
          const selected = active(item.href, item.exact);
          return (
            <Link key={item.href} href={item.href} className={`scg-nav-item${selected ? " is-active" : ""}`} aria-current={selected ? "page" : undefined}>
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="scg-sidebar-spacer" />
      <nav className="scg-nav scg-settings-nav" aria-label="Configurações">
        <Link href="/configuracoes" className={`scg-nav-item${active("/configuracoes") ? " is-active" : ""}`}>
          <Settings size={18} />
          <span>Configurações</span>
        </Link>
      </nav>
    </aside>
  );
}
