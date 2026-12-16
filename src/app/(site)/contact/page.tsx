"use client";

import React from "react";
import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SocialLinks } from "@/components/SocialLinks";
import { ContactForm } from "@/components/ContactForm";
import { telHref } from "@/lib/site-settings";

function InfoCard({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-alukas-border bg-brand-primary-dark p-5 flex items-start gap-3">
      <Icon className="w-5 h-5 text-brand-secondary shrink-0 mt-0.5" />
      <div className="min-w-0">
        <h2 className="text-sm font-heading-bold text-white mb-1">{title}</h2>
        <div className="text-xs text-alukas-muted leading-6">{children}</div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  const { contact, social } = useStore().site;
  const phones = [contact.phone, contact.mobile].filter(Boolean);

  return (
    <div className="pb-16 bg-brand-primary text-brand-text">
      <div className="bg-brand-primary-dark border-b border-alukas-border py-10 mb-10">
        <div className="pls-container">
          <h1 className="text-2xl sm:text-3xl font-heading-bold text-brand-secondary mb-2">
            تماس با گالری مهرآوا
          </h1>
          <p className="text-xs sm:text-sm text-brand-text">
            برای مشاوره خرید، استعلام وزن دقیق یا پیگیری سفارش‌ها با ما در ارتباط باشید.
          </p>
        </div>
      </div>

      <div className="pls-container grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          {contact.address && (
            <InfoCard icon={MapPin} title="آدرس گالری">
              <p>{contact.address}</p>
              {contact.mapUrl && (
                <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-1 text-brand-secondary hover:text-white">
                  مسیریابی روی نقشه
                </a>
              )}
            </InfoCard>
          )}
          {phones.length > 0 && (
            <InfoCard icon={Phone} title="تلفن پشتیبانی">
              {phones.map((p) => (
                <a key={p} href={telHref(p) || undefined} dir="ltr" className="block hover:text-brand-secondary text-right">
                  {p}
                </a>
              ))}
            </InfoCard>
          )}
          {contact.email && (
            <InfoCard icon={Mail} title="ایمیل">
              <a href={`mailto:${contact.email}`} className="hover:text-brand-secondary">
                {contact.email}
              </a>
            </InfoCard>
          )}
          {contact.workingHours && (
            <InfoCard icon={Clock} title="ساعت کاری">
              <p>{contact.workingHours}</p>
            </InfoCard>
          )}
          <SocialLinks social={social} className="pt-1" />
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
