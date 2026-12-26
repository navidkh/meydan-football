// Leagues, clubs, squads. Clubs: season 2026-27 (calendar-year leagues: 2026).
// Team line: Name|Persian|rating|main colour|second colour|shorts|pattern
// Patterns: s solid, v vertical stripes, h hoops, f halves, b sash.
// Player ratings are estimates. Teams without a SQUADS entry get generated players.

import { EXTRA } from './squads-ir.js';
import { MORE, REAL, WC_GROUPS } from './world.js';
export { WC_GROUPS };

export const LEAGUES = [
  { id: 'pgpl', en: 'Persian Gulf Pro League', fa: 'لیگ برتر خلیج فارس', cc: 'IR', names: 'ir', teams: `
Persepolis|پرسپولیس|78|#d3122a|#ffffff|#d3122a|s
Esteghlal|استقلال|78|#0a45b5|#ffffff|#0a45b5|s
Tractor|تراکتور|79|#c8102e|#ffffff|#c8102e|b
Sepahan|سپاهان|78|#ffcb05|#111111|#111111|s
Foolad|فولاد|73|#e4002b|#ffd200|#e4002b|s
Gol Gohar|گل گهر|74|#123c8c|#ffffff|#123c8c|h
Chadormalou|چادرملو|73|#2a2f36|#e08a1e|#2a2f36|s
Malavan|ملوان|70|#ffffff|#1a4fa3|#1a4fa3|b
Zob Ahan|ذوب آهن|70|#0f8a4b|#ffffff|#ffffff|s
Aluminium|آلومینیوم|69|#c41e3a|#e9edf2|#22262c|f
Kheybar|خیبر|70|#0d7a3d|#101010|#101010|v
Esteghlal Khuzestan|استقلال خوزستان|69|#1767c9|#ffffff|#ffffff|v
Shams Azar|شمس آذر|69|#f07a13|#101010|#101010|s
Paykan|پیکان|69|#0b2e6f|#f2c21a|#0b2e6f|s
Fajr Sepasi|فجر سپاسی|68|#f2c21a|#b5121b|#b5121b|s
Nassaji|نساجی|69|#b5121b|#ffffff|#ffffff|v
Sanat Naft|صنعت نفت|68|#ffd100|#1b3f94|#1b3f94|s
Mes Shahr-e Babak|مس شهربابک|67|#c96a21|#ffffff|#ffffff|s` },
  { id: 'azd', en: 'Azadegan League', fa: 'لیگ آزادگان', cc: 'IR', names: 'ir', teams: `
Pars Jonoubi Jam|پارس جنوبی جم|66|#f5c518|#0b3d91|#0b3d91|s
Mes Soongoun|مس سونگون|65|#b8561b|#ffffff|#111111|s
Shenavarsazi Qeshm|شناورسازی قشم|64|#0aa3c2|#ffffff|#ffffff|s
Mes Rafsanjan|مس رفسنجان|67|#e0671b|#111111|#111111|s
Saipa|سایپا|65|#f28c1c|#ffffff|#1a1a1a|s
Naft Gachsaran|نفت گچساران|63|#ffd21f|#111111|#111111|v
Fard Alborz|فرد البرز|62|#1c7c54|#ffffff|#ffffff|s
Shahin Bandar Ameri|شاهین بندرعامری|61|#ffe04a|#111111|#111111|s
Naft Masjed Soleyman|نفت مسجدسلیمان|63|#f4c20d|#1e1e1e|#1e1e1e|h
Novin Ahvaz|نوین اهواز|60|#7b1fa2|#ffffff|#ffffff|s
Ario Eslamshahr|آریو اسلامشهر|62|#d81b60|#ffffff|#1a1a1a|s
Besat Kermanshah|بعثت کرمانشاه|61|#0f9d58|#ffffff|#0f9d58|b
Mes Kerman|مس کرمان|64|#e36b12|#ffffff|#e36b12|s
Naft Bandar Abbas|نفت بندرعباس|61|#0277bd|#ffeb3b|#0277bd|s
Niroye Zamini|نیروی زمینی|60|#33691e|#f5f5f5|#1b1b1b|s
Havadar|هوادار|62|#ad1457|#111111|#111111|v` },
  { id: 'spl', en: 'Saudi Pro League', fa: 'لیگ عربستان', cc: 'SA', names: 'ar', teams: `
Al-Hilal|الهلال|84|#1552b8|#ffffff|#1552b8|s
Al-Nassr|النصر|84|#ffd400|#12419b|#12419b|s
Al-Ahli|الاهلی|82|#0b7a3b|#ffffff|#ffffff|s
Al-Ittihad|الاتحاد|82|#ffcf00|#111111|#111111|v
Al-Qadsiah|القادسیه|80|#d2232a|#f5c400|#d2232a|s
Neom|نئوم|77|#0f2f4f|#36c5b0|#0f2f4f|s
Al-Ettifaq|الاتفاق|76|#0a7d44|#d5202b|#ffffff|s
Al-Shabab|الشباب|75|#ffffff|#1c1c1c|#1c1c1c|s
Al-Taawoun|التعاون|75|#f6c90e|#1d4e9e|#1d4e9e|s
Al-Diriyah|الدرعیه|74|#5b2b1f|#e6c89c|#5b2b1f|s
Al-Fateh|الفتح|73|#1a4fa3|#0b9444|#1a4fa3|v
Al-Khaleej|الخلیج|73|#0a8f4d|#f7d117|#0a8f4d|s
Al-Fayha|الفیحاء|72|#f58220|#1b3f94|#1b3f94|s
Al-Hazem|الحزم|72|#c8102e|#0b2f6b|#0b2f6b|v
Al-Kholood|الخلود|72|#0b8f4a|#ffffff|#0b8f4a|s
Al-Riyadh|الریاض|71|#d21f2b|#111111|#111111|h
Abha|ابها|70|#6cb6e4|#ffffff|#0b2f6b|s
Al-Faisaly|الفیصلی|70|#7a1230|#f3c13a|#7a1230|s` },
  { id: 'qsl', en: 'Qatar Stars League', fa: 'لیگ ستارگان قطر', cc: 'QA', names: 'ar', teams: `
Al Sadd|السد|79|#ffffff|#111111|#ffffff|s
Al Duhail|الدحیل|77|#c8102e|#ffffff|#c8102e|s
Al-Gharafa|الغرافه|75|#ffd200|#1a4fa3|#1a4fa3|s
Al-Rayyan|الریان|76|#c8102e|#111111|#111111|h
Al-Shamal|الشمال|73|#f3c13a|#0b8f4a|#0b8f4a|s
Al-Wakrah|الوکره|73|#1c4ea1|#ffffff|#1c4ea1|v
Al-Arabi|العربی|73|#d4202a|#ffffff|#d4202a|s
Al Ahli Doha|الاهلی دوحه|72|#0b7a3b|#ffffff|#ffffff|s
Qatar SC|قطر|71|#f6c90e|#111111|#111111|v
Al-Sailiya|السیلیه|69|#1d9bd1|#ffffff|#1d9bd1|s
Al Shahaniya|الشحانیه|68|#7a1230|#ffffff|#7a1230|s
Lusail|لوسیل|68|#6a1b3d|#d9b36c|#6a1b3d|s` },
  { id: 'uae', en: 'UAE Pro League', fa: 'لیگ امارات', cc: 'AE', names: 'ar', teams: `
Al Ain|العین|79|#6a2c91|#ffffff|#6a2c91|s
Shabab Al Ahli|شباب الاهلی|79|#d2122e|#ffffff|#d2122e|s
Al Wahda|الوحده|76|#8a1032|#ffffff|#ffffff|s
Sharjah|الشارقه|75|#ffffff|#c8102e|#ffffff|h
Al Wasl|الوصل|76|#ffd400|#111111|#111111|s
Al Jazira|الجزیره|75|#111111|#c8102e|#111111|v
Al Nasr Dubai|النصر دبی|74|#1251a3|#ffffff|#1251a3|s
Kalba|کلباء|71|#f3c13a|#111111|#111111|v
Ajman|عجمان|71|#f58220|#111111|#111111|s
Baniyas|بنی یاس|70|#6cb6e4|#ffffff|#6cb6e4|s
Khor Fakkan|خورفکان|70|#0b8f4a|#ffffff|#0b8f4a|v
United|یونایتد|70|#141e3c|#e33d6f|#141e3c|s
Al Dhafra|الظفره|68|#d2122e|#ffffff|#ffffff|b
Hatta|حتا|67|#8d6e63|#ffffff|#3e2723|s` },
  { id: 'j1', en: 'J1 League', fa: 'لیگ ژاپن', cc: 'JP', names: 'jp', teams: `
Kashima Antlers|کاشیما آنتلرز|79|#a5192e|#0b1f4b|#0b1f4b|s
Vissel Kobe|ویسل کوبه|79|#8e1734|#ffffff|#8e1734|s
FC Tokyo|توکیو|77|#1b3c8c|#c8102e|#1b3c8c|v
Kashiwa Reysol|کاشیوا ریسول|77|#ffe100|#111111|#111111|s
Machida Zelvia|ماچیدا زلویا|77|#143a7b|#ffffff|#143a7b|s
Kawasaki Frontale|کاوازاکی فرونتاله|77|#23a0dc|#111111|#111111|v
Sanfrecce Hiroshima|هیروشیما|78|#5a2d91|#ffffff|#5a2d91|s
Kyoto Sanga|کیوتو سانگا|76|#7b1e8f|#ffffff|#7b1e8f|v
Gamba Osaka|گامبا اوزاکا|75|#0a3c96|#111111|#111111|v
Urawa Reds|اوراوا ردز|75|#d5001c|#ffffff|#ffffff|s
Yokohama F. Marinos|یوکوهاما مارینوس|75|#1243a0|#ffffff|#ffffff|s
Cerezo Osaka|سرزو اوزاکا|74|#e3327e|#14213d|#14213d|s
Nagoya Grampus|ناگویا گرامپوس|74|#d7261e|#f39800|#d7261e|s
Shimizu S-Pulse|شیمیزو|73|#f39800|#0b2f6b|#ffffff|s
JEF United Chiba|جف یونایتد|72|#ffdf00|#0b8f4a|#0b8f4a|s
Tokyo Verdy|توکیو وردی|73|#0b9444|#ffffff|#ffffff|s
Fagiano Okayama|اوکایاما|72|#a0193b|#14213d|#a0193b|s
Avispa Fukuoka|آویسپا فوکوئوکا|72|#1b2f5b|#9aa5b1|#1b2f5b|s
V-Varen Nagasaki|ناگاساکی|72|#1c4ea1|#f39800|#1c4ea1|s
Mito HollyHock|میتو هالیهاک|70|#21409a|#ffffff|#21409a|s` },
  { id: 'kl1', en: 'K League 1', fa: 'لیگ کره جنوبی', cc: 'KR', names: 'kr', teams: `
Jeonbuk Hyundai Motors|جئونبوک|78|#0b8f4a|#f3e03b|#ffffff|s
Ulsan HD|اولسان|77|#1450a3|#f6c90e|#1450a3|v
FC Seoul|سئول|76|#c8102e|#111111|#111111|v
Pohang Steelers|پوهانگ استیلرز|76|#d2122e|#111111|#111111|h
Daejeon Hana Citizen|دائجون|76|#0a7d6c|#9c2743|#0a7d6c|s
Gangwon FC|گانگوون|74|#f26a21|#0b8f4a|#f26a21|s
Gimcheon Sangmu|گیمچئون|73|#b5121b|#14213d|#14213d|s
Gwangju FC|گوانگجو|73|#ffcb05|#7a1230|#ffcb05|s
Jeju SK|ججو|72|#ef7d00|#c8102e|#ef7d00|s
Incheon United|اینچئون|73|#1450a3|#111111|#111111|v
FC Anyang|آنیانگ|72|#5a2d91|#ffffff|#5a2d91|s
Bucheon FC 1995|بوچئون|70|#c8102e|#ffffff|#111111|s` },
  { id: 'uzb', en: 'Uzbekistan Super League', fa: 'لیگ ازبکستان', cc: 'UZ', names: 'uz', teams: `
Pakhtakor|پاختاکور|74|#ffd200|#1c4ea1|#1c4ea1|s
Neftchi Fergana|نفتچی|74|#0b8f4a|#ffffff|#ffffff|s
Nasaf|نساف|74|#ffd200|#0b8f4a|#0b8f4a|s
Navbahor|نوبهار|72|#1d9bd1|#ffffff|#1d9bd1|s
OKMK|المالیق|71|#111111|#f39800|#111111|v
Sogdiana|سغدیانا|70|#f5f5f5|#0b8f4a|#0b8f4a|s
Dinamo Samarqand|دینامو سمرقند|70|#1450a3|#ffffff|#ffffff|s
Bunyodkor|بنیادکار|69|#2196d3|#ffffff|#2196d3|v
Andijon|اندیجان|69|#1c4ea1|#c8102e|#1c4ea1|s
Surkhon|سرخان|68|#d2122e|#ffffff|#ffffff|s
Qizilqum|قزل قوم|68|#f6c90e|#111111|#111111|s
Khorazm|خوارزم|67|#23a0dc|#ffffff|#ffffff|s
Bukhara|بخارا|67|#12776b|#ffffff|#12776b|s
Kokand 1912|خوقند|67|#0b2f6b|#ffffff|#0b2f6b|s
Lokomotiv Tashkent|لوکوموتیو تاشکند|68|#c8102e|#0b8f4a|#c8102e|s
Mashal|مشعل|66|#ff7a1a|#1c4ea1|#1c4ea1|s` },
  { id: 'aus', en: 'A-League Men', fa: 'لیگ استرالیا', cc: 'AU', names: 'au', teams: `
Newcastle Jets|نیوکاسل جتس|74|#f2a900|#0b2f6b|#0b2f6b|s
Auckland FC|اوکلند|74|#0f5fd7|#111111|#111111|v
Melbourne City|ملبورن سیتی|74|#7ab8e8|#ffffff|#ffffff|s
Sydney FC|سیدنی|73|#8fc7ef|#0b1f4b|#0b1f4b|s
Melbourne Victory|ملبورن ویکتوری|73|#0b1f4b|#ffffff|#0b1f4b|s
Adelaide United|آدلاید یونایتد|72|#d2122e|#ffffff|#d2122e|s
Western Sydney Wanderers|وسترن سیدنی|71|#c8102e|#111111|#111111|h
Macarthur FC|مک آرتور|70|#111111|#c79a3b|#111111|s
Central Coast Mariners|سنترال کوست|70|#ffd200|#0b2f6b|#0b2f6b|s
Wellington Phoenix|ولینگتون فینیکس|70|#ffd200|#111111|#111111|v
Brisbane Roar|بریزبن رور|69|#f26a21|#111111|#111111|s
Perth Glory|پرت گلوری|68|#5a2d91|#f39800|#5a2d91|s` },
  { id: 'xtra', en: 'Other Asian clubs', fa: 'سایر باشگاه‌های آسیا', cc: 'AS', names: 'mix', hidden: true, teams: `
Al-Quwa Al-Jawiya|نیروی هوایی عراق|73|#1f5fbf|#ffffff|#1f5fbf|s
Buriram United|بوریرام یونایتد|75|#14285c|#c8102e|#14285c|s
Port FC|پورت|72|#f26a21|#14285c|#14285c|s
Ratchaburi|راتچابوری|71|#f39800|#0b8f4a|#0b8f4a|s
Shanghai Port|شانگهای پورت|75|#c8102e|#ffffff|#c8102e|s
Beijing Guoan|پکن گوان|74|#0b7a3b|#f6c90e|#0b7a3b|s
Johor Darul Tazim|جوهور|75|#c8102e|#14285c|#14285c|v
Cong An Ha Noi|کونگ آن هانوی|72|#d2122e|#f6c90e|#d2122e|s` },
  { id: 'nat', en: 'National teams', fa: 'تیم‌های ملی', cc: 'AS', names: 'mix', cupOnly: true, teams: `
Iran|ایران|81|#ffffff|#d2122e|#ffffff|s|ir
Japan|ژاپن|84|#14328c|#ffffff|#14328c|s|jp
South Korea|کره جنوبی|82|#d2122e|#111111|#111111|s|kr
Australia|استرالیا|79|#ffcd00|#0b7a3b|#0b7a3b|s|au
Saudi Arabia|عربستان|77|#0b7a3b|#ffffff|#0b7a3b|s|ar
Qatar|قطر|76|#7a1230|#ffffff|#7a1230|s|ar
Uzbekistan|ازبکستان|78|#2196d3|#ffffff|#ffffff|s|uz
Iraq|عراق|76|#0b8f4a|#ffffff|#0b8f4a|s|ar
UAE|امارات|75|#ffffff|#c8102e|#ffffff|s|ar
Jordan|اردن|76|#c8102e|#ffffff|#c8102e|s|ar
Oman|عمان|72|#c8102e|#0b7a3b|#c8102e|s|ar
Bahrain|بحرین|72|#d2122e|#ffffff|#d2122e|s|ar
China|چین|71|#d2122e|#f6c90e|#d2122e|s|kr
Palestine|فلسطین|70|#c8102e|#111111|#111111|s|ar
Syria|سوریه|70|#0b7a3b|#ffffff|#ffffff|s|ar
Kyrgyzstan|قرقیزستان|69|#d2122e|#f6c90e|#d2122e|s|uz
Tajikistan|تاجیکستان|69|#ffffff|#c8102e|#ffffff|s|uz
North Korea|کره شمالی|69|#c8102e|#ffffff|#c8102e|s|kr
Kuwait|کویت|68|#1f5fbf|#ffffff|#1f5fbf|s|ar
Lebanon|لبنان|68|#c8102e|#ffffff|#ffffff|s|ar
Thailand|تایلند|70|#1c3f94|#ffffff|#1c3f94|s|mix
Vietnam|ویتنام|69|#d2122e|#f6c90e|#d2122e|s|mix
Indonesia|اندونزی|71|#d2122e|#ffffff|#ffffff|s|mix
India|هند|65|#1f7fe0|#f39800|#1f7fe0|s|mix` },
];

// Sourced squads: "number POS English=Persian[*rating]"
const SQUADS = {
  'pgpl:Persepolis': `1 GK Payam Niazmand=پیام نیازمند*81;3 DF Abolfazl Jalali=ابوالفضل جلالی;4 DF Mohammadmehdi Zare=محمدمهدی زارع;5 DF Hossein Abarghouei=حسین ابرقویی;6 DF Hossein Kanaanizadegan=حسین کنعانی‌زادگان*79;7 MF Mohammad Omri=محمد عمری*78;8 MF Mehdi Tikdari=مهدی تیکدری;9 FW Ali Alipour=علی علیپور*81;10 MF Mohammadmehdi Mohebi=محمدمهدی محبی*78;11 FW Igor Sergeev=ایگور سرگیف*79;20 DF Majid Eidi=مجید عیدی;21 FW Pouria Shahrabadi=پوریا شهرآبادی;22 GK Amirreza Rafiei=امیررضا رفیعی;23 MF Thievy Bifouma=تیوی بیفوما*78;33 DF Dániel Gera=دانیل گرا;34 MF Amirhossein Mahmoudi=امیرحسین محمودی;45 MF Mohammadhossein Sadeghi=محمدحسین صادقی;58 DF Amirhossein Taheri=امیرحسین طاهری;66 MF Pouya Pourali=پویا پورعلی;70 MF Oston Urunov=اوستون اورونوف*81;77 MF Mohammad Khodabandelou=محمد خدابنده‌لو*78;80 MF Yasin Salmani=یاسین سلمانی*77;88 MF Marko Bakić=مارکو باکیچ*78;89 DF Danial Eiri=دانیال ایری*77;99 MF Pouria Latififar=پوریا لطیفی‌فر`,
  'pgpl:Esteghlal': `2 DF Saleh Hardani=صالح حردانی*79;4 MF Roozbeh Cheshmi=روزبه چشمی*79;5 DF Rustam Ashurmatov=رستم آشورماتوف*79;6 DF Saman Fallah=سامان فلاح;7 FW Jasir Asani=یاسر آسانی*82;8 MF Amirmohammad Razzaghinia=امیرمحمد رزاقی‌نیا*78;9 FW Mohammadreza Azadi=محمدرضا آزادی*77;10 FW Jaloliddin Masharipov=جلال‌الدین ماشاریپوف*80;11 FW Saeed Saharkhizan=سعید سحرخیزان*79;15 MF Abolfazl Zamani=ابوالفضل زمانی;18 DF Abolfazl Zoleykhaei=ابوالفضل زلیخایی;20 FW Alireza Koushki=علیرضا کوشکی*78;22 DF Saman Touranian=سامان تورانیان;26 MF Mehdi Ghayedi Heydari=مهدی قائدی حیدری;27 DF Hossein Goudarzi=حسین گودرزی;33 DF Aref Aghasi=عارف آقاسی*76;36 MF Alireza Mohebali=علیرضا محب‌علی;37 FW Ehsan Kheradpishe=احسان خردپیشه;40 GK Ahoora Nabizadeh=اهورا نبی‌زاده;44 DF Iliya Ebrahimi=ایلیا ابراهیمی;45 DF Hossein Gharloghi=حسین قارلقی;60 GK Seyed Arya Hosseinifard=سید آریا حسینی‌فرد;76 GK Habib Far Abbasi=حبیب فرعباسی*76;80 FW Mohammadhossein Eslami=محمدحسین اسلامی;87 MF Esmaeil Gholizadeh=اسماعیل قلی‌زاده;88 MF Mehran Ahmadi=مهران احمدی`,
  'pgpl:Tractor': `2 DF Mehdi Shiri=مهدی شیری;3 DF Shojae Khalilzadeh=شجاع خلیل‌زاده*80;4 DF Milad Zakipour=میلاد زکی‌پور;5 MF Odiljon Hamrobekov=عادل‌جان حمراه‌بیکوف*80;6 MF Mehdi Hosseini=مهدی حسینی;7 MF Tibor Halilović=تیبور هالیلوویچ*79;8 MF Igor Postonjski=ایگور پوستونیسکی*78;9 FW Mahdi Torabi=مهدی ترابی*81;10 MF Hadi Habibinejad=هادی حبیبی‌نژاد*77;11 DF Danial Esmaeilifar=دانیال اسماعیلی‌فر*79;17 MF Masoud Zaer Kazemayn=مسعود زائر کاظمین;18 DF Sadegh Moharrami=صادق محرمی*79;19 FW Tomislav Štrkalj=تومیسلاو اشترکالی*78;20 FW Mehdi Hashemnejad=مهدی هاشم‌نژاد*79;22 DF Mohammad Naderi=محمد نادری*78;23 GK Yasin Zare=یاسین زارع;33 DF Farshad Faraji=فرشاد فرجی;58 DF Mohammad Daneshgar=محمد دانشگر;70 FW Shahriyar Moghanlou=شهریار مغانلو*79;81 GK Parsa Jafari=پارسا جعفری;88 DF Saeid Karimazar=سعید کریم‌آذر;99 FW Amirhossein Hosseinzadeh=امیرحسین حسین‌زاده*82`,
  'pgpl:Sepahan': `1 GK Mohammad Reza Akhbari=محمدرضا اخباری*77;2 DF Hadi Mohammadi=هادی محمدی;6 MF Aref Haji Eydi=عارف حاجی‌عیدی;7 FW Mehdi Limouchi=مهدی لیموچی*78;8 MF Mohammad Karimi=محمد کریمی*79;9 FW Kaveh Rezaei=کاوه رضایی*78;10 MF Ricardo Alves=ریکاردو آلوز*81;14 DF Aria Yousefi=آریا یوسفی*79;17 MF Mohammad Askari=محمد عسکری;19 MF Omid Noorafkan=امید نورافکن*78;20 FW Majid Aliyari=مجید علیاری;21 GK Hossein Hosseini=سیدحسین حسینی*80;22 FW Enzo Crivelli=انزو کریولی*78;23 MF Iván Sánchez=ایوان سانچز*78;24 MF Ali Karimi=علی کریمی*77;28 DF Ehsan Hajsafi=احسان حاج‌صفی*79;30 DF Giorgi Gvelesiani=گئورگی گولسیانی*79;32 MF Mohammad Mehdi Mohebi=محمدمهدی محبی;55 DF Amin Hazbavi=امین حزباوی*78;58 DF Mohammad Daneshgar=محمد دانشگر*77;66 DF Vahdat Hanonov=وحدت هنانوف*77;70 FW Ali Khodadadi=علی خدادادی;79 MF Mohammad Mehdi Lotfi=محمدمهدی لطفی;88 MF Arash Rezavand=آرش رضاوند*77`,
  'nat:Iran': `1 GK Alireza Beiranvand=علیرضا بیرانوند*82;2 DF Saleh Hardani=صالح حردانی*79;3 DF Ehsan Hajsafi=احسان حاج‌صفی*79;4 DF Shojae Khalilzadeh=شجاع خلیل‌زاده*81;5 DF Milad Mohammadi=میلاد محمدی*80;6 MF Saeid Ezatolahi=سعید عزت‌اللهی*81;7 MF Alireza Jahanbakhsh=علیرضا جهانبخش*81;8 MF Mohammad Mohebi=محمد محبی*82;9 FW Mehdi Taremi=مهدی طارمی*87;10 FW Mehdi Ghayedi=مهدی قایدی*82;11 FW Ali Alipour=علی علیپور*80;12 GK Payam Niazmand=پیام نیازمند*81;13 DF Hossein Kanaanizadegan=حسین کنعانی‌زادگان*80;14 MF Saman Ghoddos=سامان قدوس*81;15 MF Roozbeh Cheshmi=روزبه چشمی*79;16 MF Mahdi Torabi=مهدی ترابی*81;17 DF Aria Yousefi=آریا یوسفی*79;18 MF Mohammad Ghorbani=محمد قربانی*79;19 DF Ali Nemati=علی نعمتی*78;20 FW Amirhossein Hosseinzadeh=امیرحسین حسین‌زاده*81;21 MF Amirmohammad Razzaghinia=امیرمحمد رزاقی‌نیا*78;22 GK Hossein Hosseini=سیدحسین حسینی*79;23 DF Ramin Rezaeian=رامین رضاییان*82;24 FW Dennis Eckert=دنیس اکرت*79;25 FW Shahriyar Moghanlou=شهریار مغانلو*79;26 DF Danial Eiri=دانیال ایری*77`,
};

// Star ratings (estimates). Everyone else is rated from the strength of the team.
const STARS = {}; `Kylian Mbappé 92,Erling Haaland 91,Lamine Yamal 92,Rodri 90,Vinícius Júnior 89,Jude Bellingham 90,Ousmane Dembélé 91,Vitinha 90,Pedri 90,Harry Kane 90,Michael Olise 89,Florian Wirtz 87,Jamal Musiala 88,Raphinha 88,Federico Valverde 88,Achraf Hakimi 89,Nuno Mendes 88,João Neves 87,Bukayo Saka 87,Declan Rice 88,William Saliba 88,Gabriel Magalhães 88,Virgil van Dijk 87,Alisson 88,Gianluigi Donnarumma 89,Thibaut Courtois 89,Mike Maignan 87,Unai Simón 86,David Raya 88,Joan García 86,Emiliano Martínez 86,Mohamed Salah 87,Lionel Messi 86,Cristiano Ronaldo 84,Son Heung-min 84,Heung-min Son 84,Kim Min-jae 85,Lee Kang-in 83,Lautaro Martínez 88,Julián Alvarez 88,Alexis Mac Allister 87,Enzo Fernández 86,Moisés Caicedo 88,Cole Palmer 86,Phil Foden 86,Bruno Fernandes 87,Rúben Dias 87,Bernardo Silva 85,Rafael Leão 85,Marquinhos 87,Désiré Doué 87,Bradley Barcola 85,Frenkie de Jong 87,Jules Koundé 86,Pau Cubarsí 86,Dani Olmo 85,Ferran Torres 84,Nico Williams 85,Mikel Oyarzabal 84,Martín Zubimendi 85,Kevin De Bruyne 84,Jérémy Doku 86,Romelu Lukaku 82,Luka Modrić 83,Joško Gvardiol 85,Martin Ødegaard 87,Alexander Sørloth 84,Alexander Isak 87,Viktor Gyökeres 86,Granit Xhaka 84,Manuel Akanji 84,Hakan Çalhanoğlu 85,Arda Güler 85,Kenan Yıldız 85,Sadio Mané 82,Nicolas Jackson 81,Omar Marmoush 84,Riyad Mahrez 81,Luis Díaz 87,James Rodríguez 78,Darwin Núñez 81,Ronald Araújo 83,Christian Pulisic 84,Alphonso Davies 84,Jonathan David 83,Santiago Giménez 80,Edson Álvarez 80,Takefusa Kubo 82,Kaoru Mitoma 83,Wataru Endō 80,Ritsu Dōan 82,Takumi Minamino 80,Brahim Díaz 84,Joshua Kimmich 88,Jonathan Tah 86,Antonio Rüdiger 85,Nico Schlotterbeck 85,Kai Havertz 85,Aurélien Tchouaméni 86,Dayot Upamecano 86,Rayan Cherki 86,Ryan Gravenberch 87,Cody Gakpo 85,Tijjani Reijnders 85,Denzel Dumfries 84,Micky van de Ven 85,Reece James 84,Marc Guéhi 85,Elliot Anderson 84,Matheus Cunha 85,Bruno Guimarães 87,Casemiro 83,Estêvão 84,Endrick 81,Neymar 80,Sadio Mané 82,Kalidou Koulibaly 82,Rúben Neves 82,Salem Al-Dawsari 81,Akram Afif 82,Abdukodir Khusanov 82,Eldor Shomurodov 80,Mousa Al-Taamari 80,Aymen Hussein 77,Franck Kessié 81`.split(',').forEach((x) => { const i = x.lastIndexOf(' '); STARS[x.slice(0, i)] = +x.slice(i + 1); });

const POOL = {
  ir: [['Ali=علی','Reza=رضا','Amir=امیر','Hossein=حسین','Mohammad=محمد','Mehdi=مهدی','Saeed=سعید','Milad=میلاد','Omid=امید','Arman=آرمان','Farzad=فرزاد','Kian=کیان','Navid=نوید','Sina=سینا','Pouya=پویا','Behnam=بهنام','Arash=آرش','Meysam=میثم','Siavash=سیاوش','Yaser=یاسر'],
       ['Rahimi=رحیمی','Karimi=کریمی','Ahmadi=احمدی','Moradi=مرادی','Hashemi=هاشمی','Jafari=جعفری','Bagheri=باقری','Sadeghi=صادقی','Rostami=رستمی','Shiri=شیری','Najafi=نجفی','Kazemi=کاظمی','Soltani=سلطانی','Ebrahimi=ابراهیمی','Naderi=نادری','Tavakoli=توکلی','Akbari=اکبری','Heydari=حیدری','Ghasemi=قاسمی','Yazdani=یزدانی','Mousavi=موسوی','Salehi=صالحی','Zarei=زارعی','Bahrami=بهرامی','Nouri=نوری']],
  ar: [['Salem=سالم','Fahad=فهد','Khalid=خالد','Omar=عمر','Yousef=یوسف','Abdullah=عبدالله','Nasser=ناصر','Majed=ماجد','Hassan=حسن','Saud=سعود','Tariq=طارق','Rashid=راشد','Faisal=فیصل','Ziyad=زیاد','Bilal=بلال','Karim=کریم'],
       ['Al-Harbi=الحربی','Al-Qahtani=القحطانی','Al-Zahrani=الزهرانی','Al-Mutairi=المطیری','Al-Shehri=الشهری','Al-Balushi=البلوشی','Mansour=منصور','Darwish=درویش','Al-Hammadi=الحمادی','Al-Dosari=الدوسری','Haddad=حداد','Al-Otaibi=العتیبی','Al-Marri=المری','Saleh=صالح','Al-Kaabi=الکعبی','Jaber=جابر','Khalil=خلیل','Al-Amri=العمری','Nasr=نصر','Al-Enezi=العنزی']],
  jp: [['Haruto=هاروتو','Yuki=یوکی','Ren=رن','Sota=سوتا','Daiki=دایکی','Kaito=کایتو','Riku=ریکو','Takumi=تاکومی','Shun=شون','Kenta=کنتا','Ryo=ریو','Yuto=یوتو','Hiroki=هیروکی','Naoki=نائوکی','Sho=شو','Koki=کوکی'],
       ['Sato=ساتو','Suzuki=سوزوکی','Takahashi=تاکاهاشی','Tanaka=تاناکا','Watanabe=واتانابه','Ito=ایتو','Yamamoto=یاماموتو','Nakamura=ناکامورا','Kobayashi=کوبایاشی','Kato=کاتو','Yoshida=یوشیدا','Yamada=یامادا','Sasaki=ساساکی','Matsumoto=ماتسوموتو','Inoue=اینوئه','Kimura=کیمورا','Hayashi=هایاشی','Shimizu=شیمیزو','Mori=موری','Abe=آبه']],
  kr: [['Min-jun=مین جون','Seo-jun=سئو جون','Ji-ho=جی هو','Hyun-woo=هیون وو','Jun-ho=جون هو','Dong-hyun=دونگ هیون','Sung-min=سونگ مین','Tae-yang=ته یانگ','Woo-jin=وو جین','Ji-hoon=جی هون','Seung-ho=سونگ هو','Jae-won=جه وون','Young-jae=یونگ جه','Kyung-ho=کیونگ هو'],
       ['Kim=کیم','Lee=لی','Park=پارک','Choi=چوی','Jung=جونگ','Kang=کانگ','Cho=چو','Yoon=یون','Jang=جانگ','Lim=لیم','Han=هان','Oh=اوه','Seo=سئو','Shin=شین','Kwon=کوون','Hwang=هوانگ','Ahn=آن','Song=سونگ','Ryu=ریو','Hong=هونگ']],
  uz: [['Aziz=عزیز','Jasur=جاسور','Sardor=سردار','Otabek=اوتابک','Timur=تیمور','Bobur=بابور','Sherzod=شیرزاد','Rustam=رستم','Dilshod=دلشاد','Farrukh=فرخ','Akmal=اکمل','Islom=اسلام','Ulugbek=الغ‌بیک','Jamshid=جمشید'],
       ['Karimov=کریموف','Rashidov=رشیدوف','Yusupov=یوسفوف','Aliev=علی‌اف','Tursunov=تورسونوف','Ismoilov=اسماعیلوف','Saidov=سعیدوف','Nazarov=نظروف','Rakhimov=رحیموف','Umarov=عمروف','Qodirov=قادروف','Abdullaev=عبدالله‌یف','Mirzaev=میرزایف','Ergashev=ارگاشف','Khamidov=حمیدوف','Sharipov=شریپوف','Olimov=عالموف','Sobirov=صابروف','Normatov=نورمتوف','Juraev=جورایف']],
  au: [['Jack=جک','Liam=لیام','Josh=جاش','Ryan=رایان','Nathan=ناتان','Luke=لوک','Ben=بن','Tom=تام','Callum=کالوم','Mitchell=میچل','Lachlan=لاکلان','Riley=رایلی','Dylan=دیلن','Marco=مارکو'],
       ['Wilson=ویلسون','Taylor=تیلور','Campbell=کمپبل','Walker=واکر','Mitchell=میچل','Anderson=اندرسون','Harris=هریس','Kelly=کلی','Murphy=مورفی','Russo=روسو','Clarke=کلارک','Papas=پاپاس','Bennett=بنت','Collins=کالینز','Hughes=هیوز','Foster=فاستر','Grant=گرنت','Reid=رید','Young=یانگ','Webb=وب']],
};
const W = (s) => s.split(' ').map((n) => n + '=' + n);
Object.assign(POOL, {
  en: [W('Harry Jack Oliver George Charlie Thomas James Lewis Mason Tyler Connor Jamie Callum Owen'), W('Baker Turner Phillips Cooper Ward Bailey Marshall Palfrey Hudson Barlow Holmes Fletcher Pearce Dawson Lowe Hartley Osborne Whitfield Marsh Gibbs')],
  es: [W('Álvaro Sergio Pablo Javier Hugo Marcos Diego Adrián Iker Rubén Mario Carlos Jorge Óscar'), W('García Romero Navarro Molina Ortega Delgado Castro Rubio Marín Iglesias Medina Cortés Garrido Santos Lozano Cano Prieto Vega Fuentes Calvo')],
  it: [W('Marco Luca Matteo Andrea Lorenzo Davide Simone Federico Riccardo Alessio Nicolò Giacomo Filippo Pietro'), W('Rossi Ferrari Esposito Bianchi Romano Ricci Marino Greco Conti Gallo Costa Fontana Moretti Barbieri Lombardi Rinaldi Caruso Ferri Villa Serra')],
  de: [W('Lukas Leon Felix Jonas Maximilian Niklas Tim Julian Moritz Finn Philipp Jan Tobias Erik'), W('Schmidt Fischer Weber Wagner Becker Hoffmann Koch Richter Klein Wolf Neumann Schwarz Zimmermann Krüger Hartmann Lange Krause Lehmann Huber Vogel')],
  fr: [W('Lucas Hugo Enzo Théo Antoine Maxime Baptiste Yanis Mathis Clément Romain Kevin Ismaël Axel'), W('Martin Bernard Dubois Moreau Laurent Lefebvre Garnier Faure Rousseau Fontaine Chevalier Lambert Diallo Traoré Camara Keita Mercier Blanc Guerin Perrin')],
  nl: [W('Daan Sem Lars Thijs Bram Jesse Ruben Luuk Sven Tim Joris Niels Milan Stijn'), W('Jansen Bakker Visser Smit Meijer Mulder Bos Vos Peters Hendriks Dekker Brouwer Dijkstra Kok Willems Verhoeven Kuipers Postma Schouten Maas')],
  pt: [W('João Tiago Diogo Gonçalo Rafael Pedro André Miguel Bruno Ricardo Gustavo Lucas Thiago Matheus'), W('Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Sousa Fernandes Gomes Lopes Marques Almeida Ribeiro Pinto Carvalho Teixeira Moreira Correia')],
  tr: [W('Emre Mert Burak Kerem Yusuf Ozan Cenk Efe Berkay Umut Serkan Hakan Deniz Okan'), W('Yılmaz Kaya Demir Şahin Çelik Yıldırım Öztürk Aydın Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özdemir Polat Aksoy Güneş')],
  sv: [W('Erik Oscar Gustav Viktor Anton Axel Hugo Elias Linus Filip Simon Isak Jonas Albin'), W('Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Lindberg Lindström Berg Sandberg Holm Nyström Ekström Hedlund Björk Sjögren')],
  cn: [W('Wei Hao Jun Lei Ming Tao Bo Peng Jie Long Yu Chao Xin Kai'), W('Wang Li Zhang Liu Chen Yang Zhao Huang Zhou Wu Xu Sun Ma Zhu Hu Guo Lin He Gao Luo')],
  us: [W('Tyler Brandon Cameron Jordan Austin Logan Caleb Hunter Diego Miles Aidan Ethan Noah Mateo'), W('Johnson Brown Davis Miller Garcia Martinez Robinson Lewis Hall Allen Rivera Sanchez Morris Reed Cook Morgan Bell Howard Brooks Price')],
});
POOL.mix = [[...POOL.ar[0].slice(0, 6), ...POOL.uz[0].slice(0, 5), 'Arif=عارف', 'Dani=دانی', 'Bao=بائو', 'Minh=مین', 'Somchai=سومچای'],
  ['Santoso=سانتوسو', 'Nguyen=نگوین', 'Tran=تران', 'Wang=وانگ', 'Chen=چن', 'Zhang=ژانگ', 'Rahman=رحمان', 'Singh=سینگ', 'Hakim=حکیم', 'Suksan=سوکسان', 'Pham=فام', 'Ismail=اسماعیل', 'Li=لی', 'Malik=مالک', 'Wijaya=ویجایا', 'Chan=چان', 'Khan=خان', 'Le=له', 'Yusof=یوسف', 'Das=داس', 'Boon=بون', 'Liu=لیو', 'Aziz=عزیز', 'Hamid=حمید']];

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// Order of an 11 in the 4-3-3 base: GK, LB, CB, CB, RB, CM, CM, CM, LW, ST, RW
export const FORMATIONS = {
  '4-3-3': [[-1, 0], [-.62, -.72], [-.72, -.25], [-.72, .25], [-.62, .72], [-.2, -.38], [-.34, 0], [-.2, .38], [.42, -.68], [.55, 0], [.42, .68]],
  '4-4-2': [[-1, 0], [-.62, -.72], [-.72, -.25], [-.72, .25], [-.62, .72], [-.08, -.72], [-.26, -.24], [-.26, .24], [.48, -.2], [.55, .2], [-.08, .72]],
  '4-2-3-1': [[-1, 0], [-.62, -.72], [-.72, -.25], [-.72, .25], [-.62, .72], [-.36, -.24], [-.36, .24], [.12, 0], [.26, -.66], [.58, 0], [.26, .66]],
  '3-5-2': [[-1, 0], [-.7, -.45], [-.76, 0], [-.7, .45], [-.1, -.8], [-.22, -.32], [-.34, 0], [-.22, .32], [.46, -.22], [.55, .22], [-.1, .8]],
  '5-3-2': [[-1, 0], [-.6, -.8], [-.74, -.38], [-.78, 0], [-.74, .38], [-.6, .8], [-.2, -.38], [-.3, 0], [-.2, .38], [.45, -.2], [.5, .2]],
};
const NEED = { '4-3-3': 'GDDDDMMMFFF', '4-4-2': 'GDDDDMMMFFM', '4-2-3-1': 'GDDDDMMMFFF', '3-5-2': 'GDDDMMMMFFM', '5-3-2': 'GDDDDDMMMFF' };

function makePlayer(num, pos, en, fa, ovr, r) {
  const j = (d) => Math.max(35, Math.min(97, Math.round(ovr + d + (r() - .5) * 9)));
  const P = {
    G: { pace: -14, shot: -40, pass: -16, drib: -30, def: -30, phys: -2, gk: 2 },
    D: { pace: -3, shot: -18, pass: -6, drib: -10, def: 4, phys: 4, gk: -60 },
    M: { pace: -1, shot: -4, pass: 4, drib: 2, def: -5, phys: -1, gk: -60 },
    F: { pace: 5, shot: 5, pass: -4, drib: 4, def: -28, phys: 0, gk: -60 },
  }[pos];
  const p = { num, pos, en, fa, ovr };
  for (const k in P) p[k] = k === 'gk' && pos !== 'G' ? 12 : j(P[k]);
  p.h = 1.74 + r() * .14 + (pos === 'G' ? .06 : 0);
  p.look = Math.floor(r() * 1e6);
  return p;
}

for (const m of MORE) LEAGUES.push(m);
const REG = { pgpl: 'ir', azd: 'ir', xtra: 'as', nat: 'nt' };
const BORN = {}; for (const id in REAL) REAL[id] = REAL[id].split(',').map((x) => { const [a, y] = x.split('|'), n = a.replace(/^\d+\w /, ''); BORN[n] = y > '50' ? 1900 + +y : 2000 + +y; return a; }).join(',');
const TEAMS = {};
for (const L of LEAGUES) {
  L.reg ||= REG[L.id] || 'as';
  L.teams = L.teams.trim().split('\n').map((line) => {
    const [en, fa, rating, c1, c2, c3, pat, pool] = line.split('|');
    const t = { id: L.id + ':' + en, league: L.id, en, fa, rating: +rating, c1, c2, c3, pat, pool: pool || L.names };
    TEAMS[t.id] = t; return t.id;
  });
}
export const team = (id) => TEAMS[id];
const MY = { id: 'my', en: 'My Club', fa: 'باشگاه من', reg: 'as', hidden: true, teams: ['my:club'] };
export const league = (id) => (id === 'my' ? MY : LEAGUES.find((l) => l.id === id));
export const allTeams = () => Object.values(TEAMS).filter((t) => t.league !== 'my');

let edits = {};
export function setEdits(e) { edits = e || {}; for (const t of allTeams()) delete t.squad; }
export const isReal = (id) => !!(SQUADS[id] || EXTRA[id] || REAL[id]);

let over = null; export const setOverride = (o) => { over = o; };
export function squad(id) {
  if (over && over[id]) return over[id];
  const t = TEAMS[id];
  if (t.squad) return t.squad;
  const r = rng(hash(id));
  let out;
  if (SQUADS[id]) {
    out = SQUADS[id].split(';').map((s) => {
      const m = s.match(/^(\d+) (\w\w) (.+?)=(.+?)(?:\*(\d+))?$/);
      const pos = { GK: 'G', DF: 'D', MF: 'M', FW: 'F' }[m[2]];
      return makePlayer(+m[1], pos, m[3], m[4], m[5] ? +m[5] : t.rating - 5 + Math.floor(r() * 3), r);
    });
  } else {
    const [f, l] = POOL[t.pool], used = new Set();
    const plan = 'GGDDDDDDDMMMMMMMFFFFF', nums = [1, 22, 2, 3, 4, 5, 13, 15, 24, 6, 8, 10, 14, 16, 18, 20, 7, 9, 11, 17, 19];
    out = [...plan].map((pos, i) => {
      let en, fa, k = 0;
      do {
        const a = f[Math.floor(r() * f.length)].split('='), b = l[Math.floor(r() * l.length)].split('=');
        en = t.pool === 'kr' ? b[0] + ' ' + a[0] : a[0] + ' ' + b[0]; fa = t.pool === 'kr' ? b[1] + ' ' + a[1] : a[1] + ' ' + b[1];
      } while (used.has(en) && k++ < 30);
      used.add(en);
      const first = [0, 2, 3, 4, 5, 9, 10, 11, 16, 17, 18].includes(i);
      return makePlayer(nums[i], pos, en, fa, t.rating + (first ? Math.round((r() - .35) * 5) : -4 - Math.floor(r() * 4)), r);
    });
  }
  if (REAL[id]) { // World Cup 2026 squads: complete for nations, partial for clubs
    const nat = t.league === 'nat' || t.league === 'wcn', real = REAL[id].split(',').map((s) => { const m = s.match(/^(\d+)([GDMF]) (.+)$/); return makePlayer(+m[1], m[2], m[3], m[3], STARS[m[3]] || t.rating - (nat ? 6 : 4) + Math.floor(r() * 5), r); });
    if (nat) for (const p of real) if (STARS[p.en]) { const o = STARS[p.en], q = makePlayer(p.num, p.pos, p.en, p.fa, o, r); Object.assign(p, q); }
    const need = { G: 2, D: 7, M: 7, F: 5 }, have = new Set((nat ? [] : EXTRA[id] || SQUADS[id] ? [] : real).map((p) => p.num));
    if (nat || !(EXTRA[id] || SQUADS[id])) { if (!nat) for (const p of out) if (real.filter((q) => q.pos === p.pos).length < need[p.pos]) { let n = p.num; while (have.has(n)) n++; have.add(n); const q = makePlayer(n, p.pos, p.en, p.fa, t.rating - 7 + Math.floor(r() * 3), r); q.gen = true; real.push(q); } out = real; }
  }
  if (EXTRA[id]) { // real names first, generated players fill the gaps
    const real = EXTRA[id].split(",").map((s, i) => { const m = s.match(/^(\d+)([GDMF]) (.+)$/); return makePlayer(+m[1] || 51 + i, m[2], m[3], m[3], t.rating - 3 + Math.floor(r() * 6), r); });
    const need = { G: 2, D: 7, M: 7, F: 5 }, nums = new Set(real.map((p) => p.num));
    for (const p of out) if (real.length < 40 && real.filter((q) => q.pos === p.pos).length < need[p.pos]) { let n = p.num; while (nums.has(n)) n++; p.num = n; nums.add(n); p.gen = true; real.push(p); }
    out = real;
  }
  const e = edits[id];
  if (e) for (const p of out) if (e[p.num]) { p.en = p.fa = e[p.num]; }
  return (t.squad = out);
}

let XI = {}; export const setXI = (x) => { XI = x; };
export const needOf = (f) => NEED[f];
export function lineup(id, form = '4-3-3') {
  const w = XI[id]; if (w && w.form === form) { const q = squad(id), l = w.nums.map((n) => q.find((p) => p.num === n)); if (l.every(Boolean) && new Set(l).size === 11) return l; }
  const s = [...squad(id)].sort((a, b) => b.ovr - a.ovr), take = [];
  const grab = (pos) => {
    let i = s.findIndex((p) => p.pos === pos);
    if (i < 0) i = s.findIndex((p) => p.pos !== 'G');
    if (i < 0) i = 0;
    return s.splice(i, 1)[0];
  };
  for (const c of NEED[form]) take.push(grab(c));
  return take;
}

// ACL Elite 2026-27 league-stage field
export const ACL = {
  west: ['spl:Al-Ahli', 'spl:Al-Nassr', 'spl:Al-Hilal', 'spl:Al-Qadsiah', 'spl:Al-Ittihad', 'uae:Al Ain', 'uae:Shabab Al Ahli', 'uae:Al Wasl', 'qsl:Al Sadd', 'qsl:Al-Gharafa', 'qsl:Al-Shamal', 'pgpl:Esteghlal', 'pgpl:Tractor', 'uzb:Neftchi Fergana', 'uzb:Pakhtakor', 'xtra:Al-Quwa Al-Jawiya'],
  east: ['j1:Kashima Antlers', 'j1:Vissel Kobe', 'j1:Kashiwa Reysol', 'j1:Kyoto Sanga', 'j1:Gamba Osaka', 'kl1:Daejeon Hana Citizen', 'kl1:Jeonbuk Hyundai Motors', 'kl1:Pohang Steelers', 'xtra:Buriram United', 'xtra:Port FC', 'xtra:Ratchaburi', 'xtra:Shanghai Port', 'xtra:Beijing Guoan', 'aus:Newcastle Jets', 'xtra:Johor Darul Tazim', 'xtra:Cong An Ha Noi'],
};

// UEFA Champions League 2026-27 league-phase field
export const UCL = ['esp:Real Madrid', 'fra:Paris Saint-Germain', 'ita:Como', 'esp:Barcelona', 'epl:Liverpool', 'esp:Real Betis', 'epl:Arsenal', 'epl:Manchester City', 'por:Sporting CP', 'ger:Borussia Dortmund', 'epl:Aston Villa', 'ita:Inter', 'xeu:Club Brugge', 'tur:Galatasaray', 'ger:Bayern Munich', 'tur:Fenerbahçe', 'ger:VfB Stuttgart', 'esp:Atlético Madrid', 'epl:Manchester United', 'xeu:Bodø/Glimt', 'xeu:LASK', 'por:Porto', 'ger:RB Leipzig', 'esp:Villarreal', 'ita:Roma', 'xeu:Shakhtar Donetsk', 'xeu:Viking', 'ita:Napoli', 'fra:Lille', 'ned:PSV Eindhoven', 'xeu:AEK Athens', 'ned:Feyenoord', 'xeu:Sabah', 'fra:Lens', 'xeu:Slavia Prague', 'xeu:Slovan Bratislava'];
export const ageOf = (p) => p.age ?? (p.age = BORN[p.en] ? 2026 - BORN[p.en] : p.gen ? 19 + (p.look % 13) : 21 + (p.look % 12));
export const valueOf = (p) => { const a = ageOf(p), k = a < 21 ? 1.5 : a < 25 ? 1.3 : a < 29 ? 1.05 : a < 32 ? .65 : .3; return Math.max(.05, Math.round(Math.pow(Math.max(1, p.ovr - 55) / 10, 3.6) * 1.55 * k * 100) / 100); }; // millions
export { makePlayer };

// PlayStyles: worked out from a player's strongest sides, so every squad has them
export const STYLES = { fin: ['Finesse', 'شوت کات‌دار'], pow: ['Power shot', 'شوت قدرتی'], inc: ['Incisive pass', 'پاس نافذ'], dead: ['Dead ball', 'ضربه ایستگاهی'], rap: ['Rapid', 'تندرو'], tec: ['Technical', 'تکنیکی'], int: ['Intercept', 'قطع توپ'], sld: ['Slide tackle', 'تکل کشویی'], air: ['Aerial', 'سرزن'], stop: ['Shot stopper', 'مهارکننده'], far: ['Far reach', 'شیرجه بلند'] };
export function stylesOf(p) {
  const n = p.ovr >= 87 ? 3 : p.ovr >= 80 ? 2 : p.ovr >= 71 ? 1 : 0; if (p.pos === 'G') return ['stop', 'far'].slice(0, Math.min(2, n));
  const b = (k) => ((p.look >> k) & 7) * .9, v = { fin: p.shot + p.drib * .1 - 8 + b(0), pow: p.shot + p.phys * .1 - 8 + b(2), inc: p.pass - 1 + b(4), dead: (p.pass + p.shot) / 2 - 1 + b(6), rap: p.pace - 1 + b(8), tec: p.drib - 1 + b(10), int: p.def - 1 + b(12), sld: p.def - 3 + b(14), air: p.phys + (p.h - 1.8) * 60 - 4 + b(5) };
  return Object.entries(v).sort((x, y) => y[1] - x[1]).slice(0, n).map((x) => x[0]);
}
let mine = null; // the club from My Club mode
export function setMine(c) { mine = c ? { id: 'my:club', league: 'my', en: c.name, fa: c.name, rating: c.rating, c1: c.c1, c2: c.c2, c3: c.c3, pat: c.pat, pool: c.pool } : null; if (mine) { TEAMS['my:club'] = mine; mine.squad = c.sq; } else delete TEAMS['my:club']; }
