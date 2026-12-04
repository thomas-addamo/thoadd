import { ImageResponse } from "next/og";
import { TA_PATH } from "@thoadd/ui/logo-paths";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Icona per la schermata Home di iPhone e Android: il mattone di terracotta con "ta".
// Senza angoli arrotondati: li aggiunge il sistema.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 64 64">
        <rect width="64" height="64" fill="#a84a28" />
        <circle cx="52.8" cy="11.2" r="4.7" fill="#b8862a" />
        <path fill="#f7f1e6" transform="translate(6.1 58.3) scale(0.0407)" d={TA_PATH} />
      </svg>
    ),
    size,
  );
}
