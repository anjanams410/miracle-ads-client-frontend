// DRAFT legal texts (MA-1001..1004). Must be reviewed by a Sri Lankan lawyer before public launch.
// When approved, set NEXT_PUBLIC_LEGAL_REVIEWED=true to hide the draft banner.
import type { Lang } from "@/lib/i18n";

export type LegalDoc = { title: string; updated: string; sections: { h: string; p: string[] }[] };
type Bilingual = Record<Lang, LegalDoc>;

const OPERATOR_EN = "the operator of Miracle Ads ([legal entity name to be confirmed])";
const OPERATOR_SI = "Miracle Ads මෙහෙයවන ආයතනය ([නීතිමය ආයතනයේ නම තහවුරු කළ යුතුය])";
const UPDATED = "2026-12-08";

export const TERMS: Bilingual = {
  en: {
    title: "Terms of use", updated: UPDATED,
    sections: [
      { h: "1. Who we are", p: [`Miracle Ads is an online classifieds website for jobs, vehicles and property in Sri Lanka, run by ${OPERATOR_EN}. By creating an account or posting an ad you agree to these terms.`] },
      { h: "2. Your account", p: ["You must be at least 18 years old and register with your own Sri Lankan mobile number, which we verify by SMS.", "Keep your password secret. You are responsible for everything posted from your account."] },
      { h: "3. Posting ads", p: ["Every ad is checked by our staff before it is published, during office hours. We may edit the category, reject, or remove any ad without giving a reason.", "Your ad must describe a real item, job or property that you are allowed to offer, with real photos and an honest price.", "Foreign employment ads may only be posted by agencies licensed by the Sri Lanka Bureau of Foreign Employment (SLBFE) and must show a valid licence number.", "Do not post items or services on our Prohibited items list."] },
      { h: "4. Dealing with other users", p: ["Miracle Ads only shows ads. We are not a party to any sale, rental or job agreement between users and we do not hold money for anyone.", "Never pay in advance to someone you have not met. Inspect items and documents before paying. Report suspicious ads with the “Report” button."] },
      { h: "5. Paid promotions", p: ["Where offered, paid promotions (such as Top Ad) start after the payment is confirmed. Promotions are not refundable once started, except where the law requires it or the ad is removed by mistake on our side."] },
      { h: "6. Limits and blocking", p: ["To prevent spam we limit how many ads you can post per day. We may block accounts that break these terms, post scams, or misuse the site."] },
      { h: "7. Liability", p: ["We work to keep the site safe and available, but we do not guarantee that ads are accurate or that the site is always available. To the extent allowed by law, we are not liable for losses from dealings between users."] },
      { h: "8. Changes and law", p: ["We may update these terms and will show the date of the latest version on this page. These terms are governed by the laws of Sri Lanka."] },
    ],
  },
  si: {
    title: "භාවිත කොන්දේසි", updated: UPDATED,
    sections: [
      { h: "1. අප කවුද", p: [`Miracle Ads යනු ශ්‍රී ලංකාවේ රැකියා, වාහන සහ දේපළ සඳහා වන මාර්ගගත දැන්වීම් වෙබ් අඩවියකි. එය ${OPERATOR_SI} විසින් මෙහෙයවනු ලැබේ. ගිණුමක් සෑදීමෙන් හෝ දැන්වීමක් පළ කිරීමෙන් ඔබ මෙම කොන්දේසිවලට එකඟ වේ.`] },
      { h: "2. ඔබේ ගිණුම", p: ["ඔබ අවම වශයෙන් වයස අවුරුදු 18ක් විය යුතු අතර SMS මගින් තහවුරු කරන ඔබේම ශ්‍රී ලංකා ජංගම දුරකථන අංකයෙන් ලියාපදිංචි විය යුතුය.", "ඔබේ මුරපදය රහසිගතව තබා ගන්න. ඔබේ ගිණුමෙන් පළ කරන සියල්ලට ඔබ වගකිව යුතුය."] },
      { h: "3. දැන්වීම් පළ කිරීම", p: ["සෑම දැන්වීමක්ම පළ කිරීමට පෙර කාර්යාල වේලාව තුළ අපගේ කාර්ය මණ්ඩලය විසින් පරීක්ෂා කරනු ලැබේ. හේතුවක් නොදක්වා ඕනෑම දැන්වීමක් ප්‍රතික්ෂේප කිරීමට හෝ ඉවත් කිරීමට අපට හැකිය.", "ඔබේ දැන්වීම සැබෑ භාණ්ඩයක්, රැකියාවක් හෝ දේපළක් ගැන, සැබෑ ඡායාරූප සහ අවංක මිලක් සමඟ විය යුතුය.", "විදේශ රැකියා දැන්වීම් පළ කළ හැක්කේ ශ්‍රී ලංකා විදේශ සේවා නියුක්ති කාර්යාංශයේ (SLBFE) බලපත්‍රලාභී ආයතනවලට පමණක් වන අතර වලංගු බලපත්‍ර අංකය සඳහන් කළ යුතුය.", "තහනම් භාණ්ඩ ලැයිස්තුවේ ඇති භාණ්ඩ හෝ සේවා පළ නොකරන්න."] },
      { h: "4. වෙනත් පරිශීලකයින් සමඟ ගනුදෙනු", p: ["Miracle Ads දැන්වීම් පමණක් පෙන්වයි. පරිශීලකයින් අතර කිසිදු විකිණීමක, කුලියට දීමක හෝ රැකියා ගිවිසුමක අපි පාර්ශ්වයක් නොවන අතර කිසිවෙකුගේ මුදල් අප අතේ තබා නොගනිමු.", "ඔබ හමු නොවූ කෙනෙකුට කිසිවිටෙක කලින් මුදල් නොගෙවන්න. ගෙවීමට පෙර භාණ්ඩ සහ ලේඛන පරීක්ෂා කරන්න. සැක සහිත දැන්වීම් “වාර්තා කරන්න” බොත්තමෙන් දන්වන්න."] },
      { h: "5. ගෙවන ප්‍රවර්ධන", p: ["ලබා දෙන විට, ගෙවන ප්‍රවර්ධන (Top Ad වැනි) ගෙවීම තහවුරු කළ පසු ආරම්භ වේ. ආරම්භ වූ පසු ඒවා ආපසු ගෙවනු නොලැබේ. නීතිය අනුව අවශ්‍ය වූ විට හෝ අපගේ වරදකින් දැන්වීම ඉවත් වූ විට මෙය අදාළ නොවේ."] },
      { h: "6. සීමා සහ අවහිර කිරීම", p: ["Spam වැළැක්වීමට දිනකට පළ කළ හැකි දැන්වීම් ගණන සීමා කර ඇත. මෙම කොන්දේසි කඩ කරන, වංචා පළ කරන හෝ අඩවිය අනිසි ලෙස භාවිත කරන ගිණුම් අපි අවහිර කළ හැකිය."] },
      { h: "7. වගකීම", p: ["අඩවිය ආරක්ෂිතව සහ ලබා ගත හැකිව තබා ගැනීමට අපි උත්සාහ කරමු. එහෙත් දැන්වීම් නිවැරදි බවට හෝ අඩවිය සැමවිටම ක්‍රියාත්මක බවට සහතික නොවේ. නීතියෙන් ඉඩ දෙන තරමට, පරිශීලකයින් අතර ගනුදෙනුවලින් ඇති වන පාඩු සඳහා අපි වගකියනු නොලැබේ."] },
      { h: "8. වෙනස්කම් සහ නීතිය", p: ["අපි මෙම කොන්දේසි යාවත්කාලීන කළ හැකි අතර නවතම අනුවාදයේ දිනය මෙම පිටුවේ පෙන්වනු ඇත. මෙම කොන්දේසි ශ්‍රී ලංකා නීතියට යටත් වේ."] },
    ],
  },
};

export const PRIVACY: Bilingual = {
  en: {
    title: "Privacy policy", updated: UPDATED,
    sections: [
      { h: "1. Controller", p: [`${OPERATOR_EN} is responsible for your personal data under the Personal Data Protection Act No. 9 of 2022 of Sri Lanka.`] },
      { h: "2. What we collect", p: ["Account: your name, mobile number and a securely hashed password.", "Ads: the text, photos, price, location and contact number you post.", "Technical: IP address and basic logs to protect the site against abuse (for example rate limits and fraud checks).", "Payments (if you buy a promotion): the package, amount, your bank reference and the payment slip you upload."] },
      { h: "3. Why we use it", p: ["To run your account and show your ads; to verify your number by SMS; to keep the site safe (moderation, spam and scam prevention); to process promotion payments and keep accounting records; and to meet legal obligations."] },
      { h: "4. Who can see it", p: ["Your name and the contact number in your ad are public, because buyers need to reach you. Your account phone number, payment slips and logs are seen only by authorised staff.", "We use service providers to send SMS (Text.lk) and to host the site. We do not sell your personal data."] },
      { h: "5. How long we keep it", p: ["Ads are removed 60 days after they expire or when you delete them. Payment records are kept as long as accounting law requires. Security logs are kept for a limited time."] },
      { h: "6. Your rights", p: ["You can view and edit your details on the Account page, and delete your account there, which removes your ads, photos and personal details. You can also contact us to access, correct or erase your data or to complain."] },
      { h: "7. Security", p: ["Passwords are hashed, staff use two-factor authentication, every staff action is logged, and the site runs over HTTPS."] },
    ],
  },
  si: {
    title: "රහස්‍යතා ප්‍රතිපත්තිය", updated: UPDATED,
    sections: [
      { h: "1. පාලකයා", p: [`2022 අංක 9 දරන ශ්‍රී ලංකා පුද්ගලික දත්ත ආරක්ෂණ පනත යටතේ ඔබේ පුද්ගලික දත්ත සඳහා ${OPERATOR_SI} වගකිව යුතුය.`] },
      { h: "2. අප එකතු කරන දේ", p: ["ගිණුම: ඔබේ නම, ජංගම දුරකථන අංකය සහ ආරක්ෂිතව hash කළ මුරපදය.", "දැන්වීම්: ඔබ පළ කරන පෙළ, ඡායාරූප, මිල, ස්ථානය සහ සම්බන්ධතා අංකය.", "තාක්ෂණික: අනිසි භාවිතයෙන් අඩවිය ආරක්ෂා කිරීමට IP ලිපිනය සහ මූලික ලොග්.", "ගෙවීම් (ඔබ ප්‍රවර්ධනයක් මිලදී ගන්නේ නම්): පැකේජය, මුදල, බැංකු යොමු අංකය සහ ඔබ උඩුගත කරන ගෙවීම් පත්‍රිකාව."] },
      { h: "3. භාවිත කරන්නේ ඇයි", p: ["ඔබේ ගිණුම පවත්වාගෙන යාමට සහ දැන්වීම් පෙන්වීමට; SMS මගින් අංකය තහවුරු කිරීමට; අඩවිය ආරක්ෂිතව තබා ගැනීමට; ප්‍රවර්ධන ගෙවීම් සැකසීමට සහ ගිණුම් වාර්තා තබා ගැනීමට; නීතිමය බැඳීම් සපුරාලීමට."] },
      { h: "4. එය දකින්නේ කවුද", p: ["ගැනුම්කරුවන්ට ඔබ හා සම්බන්ධ වීමට අවශ්‍ය නිසා ඔබේ නම සහ දැන්වීමේ සම්බන්ධතා අංකය ප්‍රසිද්ධයි. ගිණුමේ දුරකථන අංකය, ගෙවීම් පත්‍රිකා සහ ලොග් බලයලත් කාර්ය මණ්ඩලයට පමණක් පෙනේ.", "SMS යැවීමට (Text.lk) සහ අඩවිය hosting සඳහා සේවා සපයන්නන් භාවිත කරමු. ඔබේ පුද්ගලික දත්ත අපි විකුණන්නේ නැත."] },
      { h: "5. කොපමණ කාලයක් තබා ගන්නේද", p: ["දැන්වීම් කල් ඉකුත් වී දින 60කට පසු හෝ ඔබ මකා දැමූ විට ඉවත් කෙරේ. ගෙවීම් වාර්තා ගිණුම් නීතියට අවශ්‍ය කාලය තබා ගැනේ. ආරක්ෂක ලොග් සීමිත කාලයක් තබා ගැනේ."] },
      { h: "6. ඔබේ අයිතිවාසිකම්", p: ["ගිණුම් පිටුවේ ඔබේ තොරතුරු බැලීමට, සංස්කරණය කිරීමට සහ ගිණුම මකා දැමීමට හැකිය. ගිණුම මැකූ විට ඔබේ දැන්වීම්, ඡායාරූප සහ පුද්ගලික තොරතුරු ඉවත් කෙරේ. ඔබේ දත්ත බැලීමට, නිවැරදි කිරීමට, මකා දැමීමට හෝ පැමිණිලි කිරීමට අප අමතන්න."] },
      { h: "7. ආරක්ෂාව", p: ["මුරපද hash කර ඇත, කාර්ය මණ්ඩලය ද්වි-පියවර සත්‍යාපනය භාවිත කරයි, සෑම කාර්ය මණ්ඩල ක්‍රියාවක්ම ලොග් කෙරේ, අඩවිය HTTPS හරහා ක්‍රියා කරයි."] },
    ],
  },
};

export const PROHIBITED: Bilingual = {
  en: {
    title: "Prohibited items and ads", updated: UPDATED,
    sections: [
      { h: "Not allowed on Miracle Ads", p: [
        "Drugs, medicines that need a prescription, alcohol and tobacco.",
        "Weapons, ammunition, explosives and fireworks.",
        "Stolen goods, fake or counterfeit products, and items without legal ownership papers (for example vehicles without valid registration).",
        "Wild animals, protected plants, ivory and other items banned under the Fauna and Flora Protection Ordinance.",
        "Foreign jobs from agencies without a valid SLBFE licence, job ads that ask candidates to pay a fee, and visa or migration offers without licensing.",
        "Loans, money lending, “investment” and pyramid schemes, lotteries and gambling.",
        "Adult content, escort or dating services.",
        "Personal documents (NIC, passports, licences), data or accounts for sale.",
        "Ads with false information, a price that is not the real price, or photos that are not of the real item.",
      ] },
      { h: "What happens", p: ["Such ads are rejected or removed. Repeated or serious cases lead to the account being blocked and, where required, reported to the authorities."] },
    ],
  },
  si: {
    title: "තහනම් භාණ්ඩ සහ දැන්වීම්", updated: UPDATED,
    sections: [
      { h: "Miracle Ads හි අවසර නැති දේ", p: [
        "මත්ද්‍රව්‍ය, බෙහෙත් වට්ටෝරුවක් අවශ්‍ය ඖෂධ, මත්පැන් සහ දුම්කොළ.",
        "ආයුධ, උණ්ඩ, පුපුරණ ද්‍රව්‍ය සහ මල්වෙඩි.",
        "සොරකම් කළ භාණ්ඩ, ව්‍යාජ නිෂ්පාදන සහ නීත්‍යානුකූල අයිතිය නැති භාණ්ඩ (උදා: වලංගු ලියාපදිංචියක් නැති වාහන).",
        "වන සතුන්, ආරක්ෂිත ශාක, ඇත් දළ සහ වනසත්ත්ව හා වෘක්ෂලතා ආරක්ෂක ආඥාපනත යටතේ තහනම් දේ.",
        "වලංගු SLBFE බලපත්‍රයක් නැති ආයතනවල විදේශ රැකියා, අපේක්ෂකයින්ගෙන් ගාස්තු ඉල්ලන රැකියා දැන්වීම් සහ බලපත්‍ර නැති වීසා හෝ සංක්‍රමණ දීමනා.",
        "ණය, මුදල් පොලියට දීම, “ආයෝජන” සහ පිරමිඩ යෝජනා ක්‍රම, ලොතරැයි සහ සූදුව.",
        "වැඩිහිටි අන්තර්ගතය, escort හෝ dating සේවා.",
        "විකිණීමට ඇති පුද්ගලික ලේඛන (NIC, ගමන් බලපත්‍ර, බලපත්‍ර), දත්ත හෝ ගිණුම්.",
        "අසත්‍ය තොරතුරු, සැබෑ මිල නොවන මිලක්, හෝ සැබෑ භාණ්ඩයේ නොවන ඡායාරූප සහිත දැන්වීම්.",
      ] },
      { h: "සිදු වන්නේ කුමක්ද", p: ["එවැනි දැන්වීම් ප්‍රතික්ෂේප කරනු ලැබේ හෝ ඉවත් කෙරේ. නැවත නැවත හෝ බරපතළ අවස්ථාවලදී ගිණුම අවහිර කරනු ලබන අතර අවශ්‍ය නම් බලධාරීන්ට දැනුම් දෙනු ලැබේ."] },
    ],
  },
};
