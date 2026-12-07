import de from "@/content/de.json";
import fr from "@/content/fr.json";
import it from "@/content/it.json";
import en from "@/content/en.json";
export * from "./routing";
import { blogPosts, type Locale, type PageId } from "./routing";
export const content = { de, fr, it, en };
export const sourceRefs = {
  tracking: {
    url: "https://www.kleintier-krematorium.ch/pin-sicherheits-system.html",
    label: "Kleintier-Krematorium Duggingen · DE",
  },
  canton: {
    url: "https://www.weu.be.ch/de/start/themen/veterinaerwesen/tierseuchen/umgang-mit-tierkadavern.html",
    label: "Kanton Bern · DE",
  },
  firstSteps: {
    url: "https://sts-psa.ch/de/ratgeber/tiernotfall/tier-gestorben-was-tun",
    label: "Schweizer Tierschutz STS · DE",
  },
  cremation: {
    url: "https://www.tierkrematorium-schweiz.ch/kremation/auftrag/",
    label: "Tierkrematorium Schafisheim · DE",
  },
  costs: {
    url: "https://www.kleintier-krematorium.ch/preise.html",
    label: "Kleintier-Krematorium Duggingen · DE",
  },
  urns: {
    url: "https://www.tierkrematorium-schweiz.ch/assets/Uploads/kremation/urnen/2024-06-25_Tierkrematorium-Schafisheim_Flyer-Urnen_2024.pdf",
    label: "Tierkrematorium Schafisheim · PDF · DE",
  },
  national: {
    url: "https://www.blv.admin.ch/de/tierische-nebenprodukte",
    label: "BLV / OSAV / USAV / FSVO · DE",
  },
  local: {
    url: "https://veterinaerdienst.lu.ch/lebensmittelsicherheit/bewilligungen/entsorgung_tierische_nebenprodukte",
    label: "Kanton Luzern · DE",
  },
  privacy: {
    url: "https://www.edoeb.admin.ch/de/datenschutzerklaerungen-im-internet",
    label: "EDÖB / PFPDT / IFPDT · DE",
  },
  transfers: {
    url: "https://www.edoeb.admin.ch/de/bekanntgabe-von-personendaten-ins-ausland",
    label: "EDÖB / PFPDT / IFPDT · DE",
  },
};
export function sourcesFor(id: PageId) {
  if (blogPosts.includes(id as (typeof blogPosts)[number]))
    return id === "blogIdentity"
      ? [sourceRefs.tracking, sourceRefs.cremation]
      : id === "blogQuote"
        ? [sourceRefs.costs, sourceRefs.cremation]
        : id === "blogMemory"
          ? [sourceRefs.firstSteps]
          : [sourceRefs.firstSteps, sourceRefs.cremation, sourceRefs.canton];
  return id === "firstSteps"
    ? [sourceRefs.firstSteps, sourceRefs.canton, sourceRefs.cremation]
    : id === "urns"
      ? [sourceRefs.urns]
      : id === "transport"
        ? [sourceRefs.national, sourceRefs.local]
        : id === "costs"
          ? [sourceRefs.costs]
          : ["overview", "dog", "cat", "types", "process", "faq"].includes(id)
            ? [sourceRefs.cremation, sourceRefs.costs]
            : id === "privacy"
              ? [sourceRefs.privacy, sourceRefs.transfers]
              : [];
}
export const whatsappMessages = {
  en: "Hello, I found you through swisspetcremation.ch.\nI would like information about pet cremation.\nReference: SPC-EN",
  de: "Guten Tag, ich habe Sie über swisspetcremation.ch gefunden.\nIch möchte mich über eine Tierkremation informieren.\nReferenz: SPC-DE",
  fr: "Bonjour, je vous ai trouvé sur swisspetcremation.ch.\nJe souhaite obtenir des informations sur la crémation animale.\nRéférence : SPC-FR",
  it: "Buongiorno, vi ho trovato su swisspetcremation.ch.\nVorrei informazioni sulla cremazione di un animale.\nRiferimento: SPC-IT",
};
export function whatsappUrl(number: string | undefined, l: Locale) {
  return number && /^\+[1-9]\d{7,14}$/.test(number)
    ? `https://wa.me/${number.slice(1)}?text=${encodeURIComponent(whatsappMessages[l])}`
    : null;
}
