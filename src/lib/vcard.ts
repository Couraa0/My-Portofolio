import { BIO_LINKS, BIO_PROFILE } from "@/data/bioLinks";

/**
 * Generates and downloads a standard vCard (.vcf) contact file for Rakha.
 */
export function downloadRakhaVCard(): void {
  const vcardLines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN:Muhammad Rakha Syamputra",
    "N:Syamputra;Muhammad Rakha;;;",
    "TITLE:IT Project Manager & Software Developer",
    "TEL;TYPE=CELL,VOICE:+6287871310560",
    `EMAIL;TYPE=INTERNET,WORK:${BIO_PROFILE.email}`,
    `URL:${BIO_PROFILE.portfolioUrl}`,
    `URL;TYPE=LinkedIn:${BIO_LINKS.linkedin.url}`,
    `NOTE:Official Link Hub: ${BIO_PROFILE.bioUrl}`,
    "END:VCARD",
  ];

  const blob = new Blob([vcardLines.join("\r\n")], {
    type: "text/vcard;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Muhammad_Rakha_Syamputra.vcf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
