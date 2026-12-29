// Hand-checked Marathi and Hindi words for the menus, footer and main buttons.
// When a visitor picks मराठी or हिन्दी, these are shown instead of the machine translation
// (marked translate="no" so Google Translate leaves them alone). Everything else on the page
// is still translated by Google. Add a line here to hand-translate more text.
import { useLanguage } from './translate';

const WORDS = {
  'Home': ['मुख्यपृष्ठ', 'होम'],
  'About Us': ['आमच्याबद्दल', 'हमारे बारे में'],
  'Services': ['सेवा', 'सेवाएँ'],
  'All Services': ['सर्व सेवा', 'सभी सेवाएँ'],
  'Partnerships': ['भागीदारी', 'साझेदारी'],
  'Partner': ['भागीदार', 'पार्टनर'],
  'Co-Working Space Partnership': ['को-वर्किंग स्पेस भागीदारी', 'को-वर्किंग स्पेस साझेदारी'],
  'Referral Partnership': ['रेफरल भागीदारी', 'रेफ़रल साझेदारी'],
  'White-Label Partnership': ['व्हाइट-लेबल भागीदारी', 'व्हाइट-लेबल साझेदारी'],
  'Become a Partner': ['भागीदार व्हा', 'पार्टनर बनें'],
  'Partner Login': ['भागीदार लॉगिन', 'पार्टनर लॉगिन'],
  'Exclusive partner for your members': ['तुमच्या सदस्यांसाठी खास भागीदार', 'आपके सदस्यों के लिए विशेष पार्टनर'],
  'Refer clients & earn commission': ['ग्राहक सुचवा आणि कमिशन मिळवा', 'ग्राहक रेफ़र करें और कमीशन कमाएँ'],
  'Offer our services under your brand': ['आमच्या सेवा तुमच्या ब्रँडने द्या', 'हमारी सेवाएँ अपने ब्रांड से दें'],
  'Apply in 2 minutes': ['२ मिनिटांत अर्ज करा', '2 मिनट में आवेदन करें'],
  'Already a partner? Sign in': ['आधीच भागीदार आहात? लॉगिन करा', 'पहले से पार्टनर हैं? लॉगिन करें'],
  'Pricing': ['किंमत', 'कीमत'],
  'Pricing & Packages': ['किंमत आणि पॅकेजेस', 'कीमत और पैकेज'],
  'Contact': ['संपर्क', 'संपर्क'],
  'Contact Us': ['संपर्क करा', 'संपर्क करें'],
  'Articles': ['लेख', 'लेख'],
  'Articles & Guides': ['लेख आणि मार्गदर्शक', 'लेख और गाइड'],
  'Tools': ['साधने', 'टूल्स'],
  'Compliance Calendar': ['कंप्लायन्स कॅलेंडर', 'कंप्लायंस कैलेंडर'],
  'All due dates in one place': ['सर्व देय तारखा एकाच ठिकाणी', 'सभी नियत तिथियाँ एक जगह'],
  'GST Calendar': ['GST कॅलेंडर', 'GST कैलेंडर'],
  'Income Tax Calendar': ['आयकर कॅलेंडर', 'आयकर कैलेंडर'],
  'ITR, advance tax & TDS dates': ['ITR, अग्रिम कर आणि TDS तारखा', 'ITR, अग्रिम कर और TDS तिथियाँ'],
  'Company (ROC) Calendar': ['कंपनी (ROC) कॅलेंडर', 'कंपनी (ROC) कैलेंडर'],
  'Calculators': ['कॅल्क्युलेटर', 'कैलकुलेटर'],
  'Tax Calculators': ['कर कॅल्क्युलेटर', 'टैक्स कैलकुलेटर'],
  'GST, income tax, HRA & EMI': ['GST, आयकर, HRA आणि EMI', 'GST, आयकर, HRA और EMI'],
  'FAQ': ['प्रश्नोत्तरे', 'सामान्य प्रश्न'],
  'Answers to common questions': ['नेहमीच्या प्रश्नांची उत्तरे', 'आम प्रश्नों के उत्तर'],
  'Free Consultation': ['मोफत सल्ला', 'मुफ़्त सलाह'],
  'Login': ['लॉगिन', 'लॉगिन'],
  'Customer Login': ['ग्राहक लॉगिन', 'ग्राहक लॉगिन'],
  'Chat': ['चॅट', 'चैट'],
  'Popular Services': ['लोकप्रिय सेवा', 'लोकप्रिय सेवाएँ'],
  'Company': ['कंपनी', 'कंपनी'],
  'Get in Touch': ['संपर्कात रहा', 'संपर्क में रहें'],
  'Privacy Policy': ['गोपनीयता धोरण', 'गोपनीयता नीति'],
  'Terms & Conditions': ['नियम आणि अटी', 'नियम और शर्तें'],
  'Refund & Cancellation': ['परतावा आणि रद्द करणे', 'रिफ़ंड और रद्दीकरण'],
  'Simple packages. No hidden charges.': ['सोपी पॅकेजेस. कोणतेही छुपे शुल्क नाही.', 'आसान पैकेज. कोई छिपा शुल्क नहीं.'],
  'Every package includes': ['प्रत्येक पॅकेजमध्ये समाविष्ट', 'हर पैकेज में शामिल'],
  'Frequently asked questions': ['नेहमी विचारले जाणारे प्रश्न', 'अक्सर पूछे जाने वाले प्रश्न'],
  'Still have a question?': ['अजून काही प्रश्न आहे?', 'अभी भी कोई प्रश्न है?'],
};
const COLUMN = { mr: 0, hi: 1 };

/** Hand translation of `text` for the chosen language, or null if there is none. */
export function handText(text, lang) {
  const col = COLUMN[lang];
  return col === undefined ? null : WORDS[text]?.[col] ?? null;
}

/** <T>About Us</T>: shows the hand translation in Marathi/Hindi, otherwise the English text. */
export function T({ children }) {
  const lang = useLanguage();
  const text = typeof children === 'string' ? handText(children, lang) : null;
  return text ? <span translate="no" className="notranslate" lang={lang}>{text}</span> : children;
}
