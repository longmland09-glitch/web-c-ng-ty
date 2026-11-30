import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { dictionaries, htmlLang } from "@/lib/i18n";
import { company } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "@/app/globals.css";

export default function Document({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = dictionaries[locale];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${siteUrl}/#org`,
    url: `${siteUrl}/`,
    name: company.nameZh,
    alternateName: [company.nameEn, "芯淼國際", "Xinmiao"],
    foundingDate: String(company.founded),
    email: company.email,
    telephone: company.phone,
    faxNumber: company.fax,
    description: t.meta.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: "No. 95-6, Jiangshan Rd.",
      addressLocality: "Daliao Dist., Kaohsiung City",
      postalCode: "831",
      addressCountry: "TW",
    },
    logo: company.logo,
    image: `${siteUrl}/images/about-machines.webp`,
    areaServed: ["高雄市", "台灣", "TW"],
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" },
    ],
    knowsAbout: ["CNC 銑床加工", "線切割加工", "細孔放電加工", "成形放電加工", "磨床加工", "沖壓加工", "IC 載具", "SMT 載具", "迴焊治具", "真空吸盤", "真空吸嘴", "客製化自動化設備"],
  };
  return (
    <html lang={htmlLang[locale]}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
