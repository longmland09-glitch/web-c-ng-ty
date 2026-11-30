import type { Dict } from "@/lib/i18n";
import { company } from "@/lib/data";

/** Fixed quick-contact buttons on the right edge (phone, email, quote). */
export default function ContactRail({ t }: { t: Dict["ui"]["float"] }) {
  return (
    <nav className="contact-rail" aria-label={t.label}>
      <a href={`tel:${company.phone.replace(/[^+\d]/g, "")}`} className="rail-phone">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
        </svg>
        <span>{t.phone}</span>
      </a>
      <a href={`mailto:${company.email}`} className="rail-mail">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18v12H3zM3 7l9 6 9-6" />
        </svg>
        <span>{t.email}</span>
      </a>
      <a href="#rfq" className="rail-quote">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
        </svg>
        <span>{t.quote}</span>
      </a>
    </nav>
  );
}
