import { Instagram, MessageCircle, Send, type LucideIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/site-settings";

const NETWORKS: { key: keyof SiteSettings["social"]; label: string; icon: LucideIcon }[] = [
  { key: "instagram", label: "اینستاگرام", icon: Instagram },
  { key: "telegram", label: "تلگرام", icon: Send },
  { key: "whatsapp", label: "واتس‌اپ", icon: MessageCircle },
];

/** Round icon links for the networks that are set in the panel; renders nothing when none are. */
export function SocialLinks({ social, className = "" }: { social: SiteSettings["social"]; className?: string }) {
  const items = NETWORKS.filter((n) => social[n.key]);
  if (items.length === 0) return null;
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {items.map(({ key, label, icon: Icon }) => (
        <a
          key={key}
          href={social[key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-secondary/35 text-brand-secondary transition-colors hover:bg-brand-secondary hover:text-brand-primary"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
