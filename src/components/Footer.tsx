import type { Dict } from "@/lib/i18n";
import { company } from "@/lib/data";

export default function Footer({ t }: { t: Dict }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>
          <strong>{company.nameEn}</strong> <span lang="zh-Hant-TW">{company.nameZh}</span>
        </p>
        <p>
          <a className="footer-link" href="/cnc-machining-kaohsiung/" lang="zh-Hant-TW">
            高雄 CNC 精密加工指南
          </a>
          {" · "}
          <a className="footer-link" href="/articles/" lang="zh-Hant-TW">
            技術專欄
          </a>
        </p>
        <p>
          © {new Date().getFullYear()} {company.short}. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
