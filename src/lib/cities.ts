import type { Label } from "./api";
import { pick, type Lang } from "./i18n";

/**
 * Main cities / towns per district, keyed by the district slug from the API (backend/app/catalog.py DISTRICTS).
 * The English name is what gets stored in `listing.city` (the API keeps city as free text, max 60 chars),
 * so existing ads and the backend `city` search filter keep working. The UI shows the label in the user's language.
 * People can still pick "Other" and type a town that is not in the list.
 */
type Raw = [en: string, si: string];

const RAW: Record<string, Raw[]> = {
  colombo: [
    ["Colombo", "කොළඹ"], ["Dehiwala-Mount Lavinia", "දෙහිවල-ගල්කිස්ස"], ["Moratuwa", "මොරටුව"],
    ["Sri Jayawardenepura Kotte", "ශ්‍රී ජයවර්ධනපුර කෝට්ටේ"], ["Nugegoda", "නුගේගොඩ"], ["Maharagama", "මහරගම"],
    ["Battaramulla", "බත්තරමුල්ල"], ["Kaduwela", "කඩුවෙල"], ["Homagama", "හෝමාගම"], ["Piliyandala", "පිළියන්දල"],
    ["Kesbewa", "කැස්බෑව"], ["Ratmalana", "රත්මලාන"], ["Kolonnawa", "කොලොන්නාව"], ["Padukka", "පාදුක්ක"],
    ["Avissawella", "අවිස්සාවේල්ල"],
  ],
  gampaha: [
    ["Gampaha", "ගම්පහ"], ["Negombo", "මීගමුව"], ["Ja-Ela", "ජා-ඇල"], ["Wattala", "වත්තල"], ["Kelaniya", "කැලණිය"],
    ["Kadawatha", "කඩවත"], ["Ragama", "රාගම"], ["Kiribathgoda", "කිරිබත්ගොඩ"], ["Kandana", "කඳාන"],
    ["Katunayake", "කටුනායක"], ["Minuwangoda", "මිනුවන්ගොඩ"], ["Veyangoda", "වේයන්ගොඩ"], ["Nittambuwa", "නිට්ටඹුව"],
    ["Ganemulla", "ගණේමුල්ල"], ["Divulapitiya", "දිවුලපිටිය"], ["Mirigama", "මීරිගම"],
  ],
  kalutara: [
    ["Kalutara", "කළුතර"], ["Panadura", "පානදුර"], ["Horana", "හොරණ"], ["Bandaragama", "බණ්ඩාරගම"],
    ["Wadduwa", "වාද්දුව"], ["Beruwala", "බේරුවල"], ["Aluthgama", "අළුත්ගම"], ["Matugama", "මතුගම"],
    ["Ingiriya", "ඉඟිරිය"], ["Agalawatta", "අගලවත්ත"],
  ],
  kandy: [
    ["Kandy", "මහනුවර"], ["Peradeniya", "පේරාදෙණිය"], ["Katugastota", "කටුගස්තොට"], ["Kundasale", "කුණ්ඩසාලේ"],
    ["Digana", "දිගන"], ["Gampola", "ගම්පොළ"], ["Nawalapitiya", "නාවලපිටිය"], ["Akurana", "අකුරණ"],
    ["Pilimathalawa", "පිළිමතලාව"], ["Kadugannawa", "කඩුගන්නාව"], ["Galagedara", "ගලගෙදර"], ["Wattegama", "වත්තේගම"],
  ],
  matale: [
    ["Matale", "මාතලේ"], ["Dambulla", "දඹුල්ල"], ["Galewela", "ගලෙවෙල"], ["Ukuwela", "උකුවෙල"],
    ["Rattota", "රත්තොට"], ["Naula", "නාඋල"], ["Sigiriya", "සීගිරිය"], ["Palapathwela", "පලාපත්වල"],
  ],
  "nuwara-eliya": [
    ["Nuwara Eliya", "නුවරඑළිය"], ["Hatton", "හැටන්"], ["Talawakele", "තලවාකැලේ"], ["Nanu Oya", "නානුඔය"],
    ["Ragala", "රාගල"], ["Walapane", "වලපනේ"], ["Maskeliya", "මස්කෙලිය"], ["Kotagala", "කොටගල"],
  ],
  galle: [
    ["Galle", "ගාල්ල"], ["Karapitiya", "කරාපිටිය"], ["Hikkaduwa", "හික්කඩුව"], ["Ambalangoda", "අම්බලන්ගොඩ"],
    ["Elpitiya", "ඇල්පිටිය"], ["Baddegama", "බද්දේගම"], ["Bentota", "බෙන්තොට"], ["Koggala", "කොග්ගල"],
    ["Ahangama", "අහංගම"], ["Udugama", "උඩුගම"],
  ],
  matara: [
    ["Matara", "මාතර"], ["Weligama", "වැලිගම"], ["Akuressa", "අකුරැස්ස"], ["Dikwella", "දික්වැල්ල"],
    ["Hakmana", "හක්මන"], ["Kamburupitiya", "කඹුරුපිටිය"], ["Deniyaya", "දෙනියාය"], ["Mirissa", "මිරිස්ස"],
  ],
  hambantota: [
    ["Hambantota", "හම්බන්තොට"], ["Tangalle", "තංගල්ල"], ["Tissamaharama", "තිස්සමහාරාමය"],
    ["Ambalantota", "අම්බලන්තොට"], ["Beliatta", "බෙලිඅත්ත"], ["Weeraketiya", "වීරකැටිය"], ["Middeniya", "මිද්දෙණිය"],
  ],
  jaffna: [
    ["Jaffna", "යාපනය"], ["Nallur", "නල්ලූර්"], ["Chavakachcheri", "චාවකච්චේරි"], ["Point Pedro", "පේදුරුතුඩුව"],
    ["Kopay", "කෝපායි"], ["Valvettithurai", "වල්වෙට්ටිතුරේ"], ["Karainagar", "කාරෙයිනගර්"],
  ],
  kilinochchi: [["Kilinochchi", "කිලිනොච්චි"], ["Paranthan", "පරන්තන්"], ["Pallai", "පල්ලෙයි"], ["Poonakary", "පූනකරි"]],
  mannar: [["Mannar", "මන්නාරම"], ["Murunkan", "මුරුංකන්"], ["Madhu", "මඩු"], ["Pesalai", "පේසාලේ"], ["Nanattan", "නානාට්ටාන්"]],
  vavuniya: [["Vavuniya", "වවුනියාව"], ["Cheddikulam", "චෙට්ටිකුලම්"], ["Nedunkeni", "නෙඩුන්කේනි"], ["Omanthai", "ඕමන්තේ"]],
  mullaitivu: [
    ["Mullaitivu", "මුලතිව්"], ["Puthukudiyiruppu", "පුදුකුඩුඉරිප්පු"], ["Oddusuddan", "ඔඩ්ඩුසුඩාන්"], ["Mallavi", "මල්ලාවි"],
  ],
  batticaloa: [
    ["Batticaloa", "මඩකලපුව"], ["Kattankudy", "කාත්තන්කුඩි"], ["Eravur", "ඒරාවූර්"], ["Valaichchenai", "වාලච්චේන"],
    ["Kaluwanchikudy", "කළුවාංචිකුඩි"], ["Chenkalady", "චෙංකලඩි"],
  ],
  ampara: [
    ["Ampara", "අම්පාර"], ["Kalmunai", "කල්මුණේ"], ["Akkaraipattu", "අක්කරෙයිපත්තුව"], ["Sammanthurai", "සම්මාන්තුරේ"],
    ["Pottuvil", "පොතුවිල්"], ["Uhana", "උහන"], ["Dehiattakandiya", "දෙහිඅත්තකණ්ඩිය"], ["Mahaoya", "මහඔය"],
  ],
  trincomalee: [
    ["Trincomalee", "ත්‍රිකුණාමලය"], ["Kinniya", "කින්නියා"], ["Kantale", "කන්තලේ"], ["Mutur", "මුතූර්"],
    ["Kuchchaveli", "කුච්චවේලි"], ["Nilaveli", "නිලාවේලි"],
  ],
  kurunegala: [
    ["Kurunegala", "කුරුණෑගල"], ["Kuliyapitiya", "කුලියාපිටිය"], ["Narammala", "නාරම්මල"], ["Pannala", "පන්නල"],
    ["Wariyapola", "වාරියපොල"], ["Mawathagama", "මාවතගම"], ["Polgahawela", "පොල්ගහවෙල"], ["Alawwa", "අලව්ව"],
    ["Giriulla", "ගිරිඋල්ල"], ["Ibbagamuwa", "ඉබ්බාගමුව"], ["Nikaweratiya", "නිකවැරටිය"], ["Maho", "මහව"],
  ],
  puttalam: [
    ["Puttalam", "පුත්තලම"], ["Chilaw", "හලාවත"], ["Wennappuwa", "වෙන්නප්පුව"], ["Marawila", "මාරවිල"],
    ["Nattandiya", "නාත්තණ්ඩිය"], ["Dankotuwa", "දංකොටුව"], ["Anamaduwa", "ආනමඩුව"], ["Kalpitiya", "කල්පිටිය"],
  ],
  anuradhapura: [
    ["Anuradhapura", "අනුරාධපුරය"], ["Kekirawa", "කැකිරාව"], ["Medawachchiya", "මැදවච්චිය"], ["Eppawala", "එප්පාවල"],
    ["Thambuttegama", "තඹුත්තේගම"], ["Mihintale", "මිහින්තලේ"], ["Galenbindunuwewa", "ගලෙන්බිඳුණුවැව"], ["Talawa", "තලාව"],
  ],
  polonnaruwa: [
    ["Polonnaruwa", "පොළොන්නරුව"], ["Kaduruwela", "කදුරුවෙල"], ["Hingurakgoda", "හිඟුරක්ගොඩ"],
    ["Medirigiriya", "මැදිරිගිරිය"], ["Aralaganwila", "අරලගංවිල"], ["Manampitiya", "මනම්පිටිය"],
  ],
  badulla: [
    ["Badulla", "බදුල්ල"], ["Bandarawela", "බණ්ඩාරවෙල"], ["Haputale", "හපුතලේ"], ["Welimada", "වැලිමඩ"],
    ["Mahiyanganaya", "මහියංගනය"], ["Ella", "ඇල්ල"], ["Passara", "පස්සර"], ["Diyatalawa", "දියතලාව"],
  ],
  monaragala: [
    ["Monaragala", "මොණරාගල"], ["Wellawaya", "වැල්ලවාය"], ["Bibile", "බිබිල"], ["Buttala", "බුත්තල"],
    ["Kataragama", "කතරගම"], ["Siyambalanduwa", "සියඹලාණ්ඩුව"],
  ],
  ratnapura: [
    ["Ratnapura", "රත්නපුර"], ["Embilipitiya", "ඇඹිලිපිටිය"], ["Balangoda", "බලන්ගොඩ"], ["Pelmadulla", "පැල්මඩුල්ල"],
    ["Eheliyagoda", "ඇහැලියගොඩ"], ["Kuruwita", "කුරුවිට"], ["Kahawatta", "කහවත්ත"], ["Kalawana", "කලවාන"],
  ],
  kegalle: [
    ["Kegalle", "කෑගල්ල"], ["Mawanella", "මාවනැල්ල"], ["Warakapola", "වරකාපොල"], ["Rambukkana", "රඹුක්කන"],
    ["Ruwanwella", "රුවන්වැල්ල"], ["Dehiowita", "දෙහිඕවිට"], ["Yatiyantota", "යටියන්තොට"], ["Galigamuwa", "ගලිගමුව"],
  ],
};

export type City = { value: string; label: Label };

const CITIES: Record<string, City[]> = Object.fromEntries(
  Object.entries(RAW).map(([d, list]) => [d, list.map(([en, si]) => ({ value: en, label: { en, si } }))]),
);

/** Cities of one district, sorted for the given language (the first entry, the district capital, stays on top). */
export function citiesFor(district: string, lang: Lang): City[] {
  const list = CITIES[district] || [];
  if (list.length < 2) return list;
  const [capital, ...rest] = list;
  const collator = new Intl.Collator(lang === "si" ? "si" : "en");
  return [capital, ...rest.sort((a, b) => collator.compare(pick(a.label, lang), pick(b.label, lang)))];
}

export function isKnownCity(district: string, city: string): boolean {
  return (CITIES[district] || []).some((c) => c.value.toLowerCase() === city.trim().toLowerCase());
}

/** Display name of a stored city: translated when it is one of ours, otherwise the text the poster typed. */
export function cityName(district: string, city: string | null | undefined, lang: Lang): string {
  if (!city) return "";
  const hit = (CITIES[district] || []).find((c) => c.value.toLowerCase() === city.trim().toLowerCase());
  return hit ? pick(hit.label, lang) : city;
}
