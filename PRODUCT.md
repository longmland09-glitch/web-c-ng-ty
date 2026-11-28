# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: engineers and purchasing staff at semiconductor plants in Taiwan (front-end fabs, IC packaging and test houses) who source precision fixtures and tooling: IC/SMT carriers, vacuum pick-up nozzles and plates, magazines, wire-cut parts and stamping dies. They evaluate a supplier before sending a drawing, usually on a desktop at work, often comparing several shops.

Other audiences are not confirmed for this site.

## Product Purpose

The website for 芯淼國際股份有限公司 (Xinmiao International Co., Ltd.), a precision machining and custom-equipment shop in Daliao, Kaohsiung, founded 2020.

The most important job of the site is to **prove capability**: make a semiconductor engineer trust Xinmiao's precision, machines and experience before contacting the shop. Quote requests (the RFQ upload) are the follow-on action, not the lead.

Success: a visiting engineer can quickly see what Xinmiao makes for their kind of line, on which machines, to what accuracy, and then sends a drawing.

## Positioning

A shop built around its own wire EDM floor (34 wire EDM machines, 27 CNC milling machines, 7 small-hole EDM drills, sinker EDM, grinding, a 110 t press and a Keyence VR-6000 profiler) that both machines semiconductor fixtures and designs custom automation (robot-arm washing and dry-ice cleaning cells, automatic measuring stations, PP trolleys) for the same customers.

## Operating Context

- Customers send CAD drawings (STEP, IGES, DXF, DWG, PDF) with material, quantity, tolerance and finish; an engineer reviews and replies with price and lead time.
- Parts are checked on a Keyence VR-6000 3D optical profiler before shipping.
- Contact: 07-7815377, fax 07-7818071, xm@xmit.com.tw, Mon–Fri 08:00–18:00, 831 高雄市大寮區江山路95之6號.

## Capabilities and Constraints

- Site languages: English, Traditional Chinese (Taiwan), Japanese, Vietnamese. **Open decision:** the default language is currently English, although the primary audience reads Traditional Chinese.
- Next.js 16 on Vercel. The RFQ form emails drawings via Resend only when `RESEND_API_KEY`, `RFQ_TO` and `RFQ_FROM` are set; otherwise it tells visitors to email. 4 MB upload limit.
- 22 secondary photos are still hot-linked from the old site xinmiao.com.tw.
- Machine makers named on equipment: Mitsubishi Electric (MV1200S, MV2400S, SV8P), Keyence (VR-6000), Goanwin (C1N-110), Dowell (DSG-3060AND), 晏陽 SY-CNC4050T, 歐群 River 350; milling models e-750A / e-750 and e-1800 (exact model name of the e-750 unconfirmed).

## Brand Commitments

- Company name in Chinese and English, the existing logo (served from xinmiao.com.tw).
- Stated commitments from the company: fastest delivery, best service, highest quality, most reasonable price.

## Evidence on Hand

- Real product photos in `public/images/` (IC/SMT carrier, vacuum plates and nozzle, magazine, slotted copper ring, robot washer, 3D measuring station) and machine photos.
- 3D models built from product photos and one drawing (Deflux base plate) in `src/components/`.
- **Pending from the user:** real achieved tolerances and surface roughness per product type. Fill `tolerance` / `finish` in `src/lib/data.ts` when received.
- **Absent, must not be fabricated:** ISO or other certificates, customer names or logos, testimonials, headcount, delivery-time figures.

## Product Principles

1. Precision is shown, not claimed: machines, models, travel, measurement and photos of real parts carry the argument; no invented numbers.
2. Speak the semiconductor engineer's language: part names, materials, tolerances and file formats they use daily.
3. Every page path ends at a drawing upload, but proof comes first.
4. Real assets over decoration: the shop's own parts and machines are the visual material.
