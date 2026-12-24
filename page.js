{
const $ = i => document.getElementById(i);
// v: [azimut, balandlik burchagi, masofa]; cut 0 = korpus yopiq holda ko'rsatiladi; pr = yozuv ustuvorligi
const Q = [
  { z: 'Burun', id: 'sonar', n: 'Burun sonari', pr: 1, v: [48, 6, 62], t: 'Burunning pastki qismidagi asosiy gidroakustik antenna. Sutton uni SHARK RIB (MGK-540 Skat-3) dan kelib chiqqan deb taxmin qiladi. 955A dagi aniq turi ochiq manbalarda tasdiqlanmagan.' },
  { z: 'Burun', id: 'tubes', n: 'Torpeda apparatlari', pr: 2, v: [44, 16, 62], t: '533 mm kalibrli quvurlar burunning yuqori qismida, sonar ustida joylashgan. Rasmda 8 ta ko‘rsatilgan, lekin 2019-yil aprelidagi suratlarda 955A da 6 ta ekani ko‘ringan. Modelda 6 ta.' },
  { z: 'Burun', id: 'counter', n: 'Aldovchi vositalar', pr: 3, v: [38, 34, 62], t: 'Oltita alohida quvur dushman torpedasini chalg‘ituvchi harakatlanuvchi nishonlarni chiqaradi. Sutton bu tizimni REPS-324 Shlagbaum, vositalarni MG-104 Brosok va MG-114 Beryl deb ataydi.' },
  { z: 'Burun', id: 'torpedo', n: 'Torpeda bo‘limi', pr: 1, v: [18, 18, 58], t: 'Zaxira torpedalar javonlarda yotadi va shu yerdan apparatlarga uzatiladi. Torpedalar kemani boshqa kemalardan himoya qilish uchun kerak.' },
  { z: 'Burun', id: 'planes', n: 'Yig‘iladigan burun rullari', pr: 3, v: [24, 4, 64], cut: 0, t: 'Burundagi kichik gorizontal qanotlar chuqurlikni aniq ushlab turadi. Tez suzganda shovqin chiqarmasligi uchun korpus ichiga yig‘iladi.' },
  { z: 'O‘rta qism', id: 'sail', n: 'Minora (rubka)', pr: 1, v: [40, 16, 78], t: 'Machtalar va ko‘prik shu yerda. 955A da minoraning oldi tik, ostki qismi korpusga silliq qo‘shiladi. Sutton buni AQSh suv osti kemalariga o‘xshatadi. Old tomonda kema gerbi tushirilgan lavha bor.' },
  { z: 'O‘rta qism', id: 'masts', n: 'Machtalar', pr: 2, v: [26, 12, 46], t: 'Periskop, SNOOP HALF radari va RIM HAT qabul qilgichi, PERT SPRING sun’iy yo‘ldosh antennasi hamda havo oluvchi quvur. Kema suv yuzasiga yaqin turganda ko‘tariladi.' },
  { z: 'O‘rta qism', id: 'rafts', n: 'Qutqaruv sollari', pr: 3, v: [16, 30, 48], t: 'KSU-600N-4 qalqib chiquvchi sol konteynerlari. Minora ostida, har bortda uchtadan cho‘zinchoq qopqoq tagida turadi.' },
  { z: 'O‘rta qism', id: 'command', n: 'Boshqaruv va yashash palubalari', pr: 1, v: [12, 13, 72], t: 'Uch qavatda markaziy post, kayutalar, oshxona, yemakxona, tibbiyot xonasi, sauna va yotoqlar. Xonalar tartibi shartli, chunki aniq rejasi ochiq emas.' },
  { z: 'O‘rta qism', id: 'missile', n: 'Raketa bo‘limi', pr: 1, v: [30, 24, 96], t: '16 ta vertikal shaxta ikki qatorda, minora orqasida turadi. Har birida bitta Bulava raketasi bor. Avval 20 ta shaxta bo‘ladi deyilgan, lekin loyihada 16 tasi qolgan. Modelda raketalar oddiy kapsula shaklida.' },
  { z: 'O‘rta qism', id: 'flank', n: 'Yon sonar', pr: 2, v: [10, 2, 90], t: '955A ning ikki yonidagi yangi uzun antennalar. Uzun baza past chastotali tovushlarni uzoqdan eshitish va yo‘nalishini topishga yordam beradi.' },
  { z: 'Ichki hayot', id: 'post', n: 'Markaziy post', room: 1, pr: 2, v: [14, 6, 19], t: 'Kema shu yerdan boshqariladi. Ikki rulchi yo‘nalish va chuqurlikni ushlaydi, operatorlar pult ortida, bir ofitser periskopda, komandir o‘rtadagi kresloda.' },
  { z: 'Ichki hayot', id: 'radio', n: 'Aloqa va navigatsiya', room: 1, pr: 3, v: [6, 6, 12], t: 'Aloqachilar navbatchiligi. Suv ostida kema asosan eshitadi: uzun to‘lqinli xabarlarni qabul qiladi, o‘zi esa deyarli gapirmaydi.' },
  { z: 'Ichki hayot', id: 'med', n: 'Tibbiyot xonasi', room: 1, pr: 3, v: [8, 7, 11.5], t: 'Kema shifokori va kichik jarrohlik jihozlari. TV Zvezda Knyaz Vladimirdagi tibbiyot xonasini ko‘rsatgan.' },
  { z: 'Ichki hayot', id: 'cabin', n: 'Komandir kayutasi', room: 1, pr: 3, v: [-4, 6, 14], t: 'Yozuv stoli, kitob javoni, shkaf va bitta yotoq. Alohida xona kemada kamdan-kam imtiyoz.' },
  { z: 'Ichki hayot', id: 'mess', n: 'Yemakxona', room: 1, pr: 2, v: [10, 6, 17.5], t: 'Ekipaj navbat bilan ovqatlanadi, bo‘sh vaqtda shu yerda film ko‘radi va suhbatlashadi. Samovar, kitob javoni va televizor ham shu xonada.' },
  { z: 'Ichki hayot', id: 'galley', n: 'Oshxona', room: 1, pr: 3, v: [8, 6, 11.5], t: 'Bir necha smenaga ovqat shu yerda tayyorlanadi. Suv ostida qolish muddatini asosan oziq-ovqat zaxirasi belgilaydi: 90 kun.' },
  { z: 'Ichki hayot', id: 'crewcab', n: 'To‘rt kishilik kayutalar', room: 1, pr: 3, v: [4, 6, 16], t: 'Ofitser va michmanlar uchun ikki qavatli yotoqlar, stol, shkaf va yuvinish joyi.' },
  { z: 'Ichki hayot', id: 'berth', n: 'Dengizchilar yotoqlari', room: 1, pr: 2, v: [8, 6, 23], t: 'Uch qavatli yotoqlar. Smenalar almashib turgani uchun kimdir doim uxlayotgan bo‘ladi. Reportajga ko‘ra, yotoqlarda musiqa eshitish tizimi ham bor.' },
  { z: 'Ichki hayot', id: 'sauna', n: 'Sauna', room: 1, pr: 3, v: [10, 5, 10.5], t: 'Terak taxtasi bilan qoplangan. Bu Rossiya suv osti kemalariga xos qulaylik, Knyaz Vladimirda ham bor.' },
  { z: 'Ichki hayot', id: 'gym', n: 'Sport burchagi', room: 1, pr: 3, v: [8, 6, 12], t: 'Yugurish yo‘lakchasi, velotrenajyor va gantellar. Uch oy kam harakat qiladigan ekipaj uchun zarur. 955A dagi aniq jihozi tasdiqlanmagan.' },
  { z: 'Ichki hayot', id: 'store', n: 'Oziq-ovqat ombori', room: 1, pr: 3, v: [8, 6, 23], t: 'Uch oylik oziq-ovqat, yonida kir yuvish va dush xonasi.' },
  { z: 'Suv yuzasida', id: 'bridge', n: 'Ko‘prik', sea: 1, pr: 1, v: [52, 16, 19], t: 'Kema suv yuzasida yurganda navbatchi ofitser va kuzatuvchilar minora ustidagi ochiq ko‘prikda turadi. Orqada Rossiya HDFning Avliyo Andrey bayrog‘i.' },
  { z: 'Suv yuzasida', id: 'deck', n: 'Paluba jamoasi', sea: 1, pr: 1, v: [58, 11, 30], t: 'Portga kirish va chiqishda dengizchilar qutqaruv nimchasida palubaga chiqib, arqonlarni tashlaydi. To‘siq ustunlari va knextlar suv ostida yig‘ib qo‘yiladi.' },
  { z: 'Korpus', id: 'hull', n: 'Yengil korpus', pr: 2, v: [34, 18, 0], cut: 0, t: 'Suv oqimiga silliq shakl beruvchi tashqi qobiq. U bilan ichki korpus orasida balast sisternalari joylashadi. Sirti sonar tovushini yutuvchi rezina plitkalar bilan qoplangan. Oq chiziq va qiya chiziqli tasmalar haqiqiy kemadagi belgilardir.' },
  { z: 'Korpus', id: 'pressure', n: 'Mustahkam korpus', pr: 3, v: [30, 14, 110], t: 'Suv bosimini ko‘taradigan ichki silindr. Halqasimon qovurg‘alar uni ezilishdan saqlaydi, germetik to‘siqlar esa bo‘limlarga ajratadi.' },
  { z: 'Korpus', id: 'pod', n: 'Qutqaruv kamerasi', pr: 1, v: [22, 34, 60], ex: .55, t: 'Korpusdan ajralib, suv yuzasiga qalqib chiqadigan kapsula. Butun ekipajni sig‘dirishga mo‘ljallangan. Uni to‘liq ko‘rish uchun qatlamlar ajratiladi.' },
  { z: 'Quyruq', id: 'reactor', n: 'Reaktor bo‘limi', pr: 1, v: [12, 18, 62], t: 'Bitta OK-650V bosimli suv reaktori bug‘ hosil qilib, turbinani va kemaning elektr tarmog‘ini ta’minlaydi. Modeldagi shakllar umumiy, haqiqiy tuzilishni bildirmaydi.' },
  { z: 'Quyruq', id: 'turbine', n: 'Turbina bo‘limi', pr: 2, v: [-14, 18, 62], t: 'Bug‘ turbinasi aylanishni reduktor orqali o‘qqa uzatadi. Mexanizmlar amortizatorli platformada turadi, shunda tebranish korpusga va suvga kam o‘tadi.' },
  { z: 'Quyruq', id: 'intake', n: 'Sovitish suvi kirishi', pr: 3, v: [-6, 6, 66], cut: 0, t: 'Dengiz suvi shu teshikdan kirib, turbinadan chiqqan bug‘ni suvga aylantiradi. 955A da bu teshiklarning shakli va joyi 955 dan boshqacha.' },
  { z: 'Quyruq', id: 'exhaust', n: 'Sovitish suvi chiqishi', pr: 3, v: [-10, 6, 66], cut: 0, t: 'Isigan suv har yonda uchtadan tirqish orqali dengizga qaytadi.' },
  { z: 'Quyruq', id: 'rudder', n: 'To‘liq buriluvchi rul', pr: 1, v: [-30, 16, 62], t: 'Butun vertikal qanot buriladi, faqat orqa qismi emas. Rossiya suv osti kemalari uchun bu odatiy yechim emas. Past tezlikda burilishni osonlashtiradi.' },
  { z: 'Quyruq', id: 'endplate', n: 'Uchlik plastinalar', pr: 3, v: [-24, 8, 56], t: 'Gorizontal stabilizatorlar uchiga o‘rnatilgan vertikal plastinalar barqarorlikni oshiradi. Plastinadagi quvurdan orqada sudraladigan sonar kabeli chiqadi.' },
  { z: 'Quyruq', id: 'pumpjet', n: 'Suv oqimli harakatlantirgich', pr: 1, v: [-58, 14, 46], t: 'Parraklar halqa ichida aylanadi. Shu tufayli pufakchalar va shovqin ochiq vintga qaraganda kamroq. Borei Rossiyaning bunday tizimli birinchi atom suv osti kemasi hisoblanadi.' }
];
$('parts').innerHTML = [['Burun', 'O‘rta qism', 'Korpus', 'Suv yuzasida'], ['Ichki hayot', 'Quyruq']].map(c => `<div>${c.map(z => `<h3>${z}</h3>${Q.filter(q => q.z === z).map(q => `<button data-p="${q.id}"><b>${q.n}</b><span>${q.t}</span></button>`).join('')}`).join('')}</div>`).join('');

$('diff').innerHTML = [
  ['Korpus', 'Birinchi uchtasida qurilmay qolgan Akula va Oscar kemalarining tayyor seksiyalari ishlatilgan', 'To‘liq yangidan qurilgan'],
  ['Raketa bo‘limi usti', 'Shaxtalar ustida do‘nglik bor', 'Do‘nglik yo‘qolgan, burun chizig‘i ham silliqroq'],
  ['Vertikal rul', 'Odatdagi rul', 'To‘liq buriluvchi rul'],
  ['Stabilizator uchi', 'Plastinasiz', 'Vertikal plastina, bittasida sudraluvchi sonar'],
  ['Yon sonar', 'Boshqa turdagi antennalar', 'Yangi uzun yon antennalar'],
  ['Torpeda apparatlari', '8 ta', '6 ta (2019-yil suratlari bo‘yicha)'],
  ['Shovqin va aloqa', 'Eskiroq aloqa va kuzatuv vositalari', 'Shovqini kamroq, vositalari yangiroq (rasmiy bayonot)'],
  ['Raketalar', '16 ta Bulava', '16 ta Bulava']
].map(r => `<tr><th>${r[0]}</th><td data-l="955">${r[1]}</td><td data-l="955A">${r[2]}</td></tr>`).join('');

const Y0 = 1996, Y1 = 2028, pc = y => (y - Y0) / (Y1 - Y0) * 100;
$('fleet').innerHTML = `<div class="yr"><span></span><div>${[1996, 2001, 2006, 2011, 2016, 2021, 2026].map(y => `<i style="left:${pc(y)}%">${y}</i>`).join('')}</div></div>` + [
  ['Yuriy Dolgorukiy', '955, Shimoliy flot', 1996.84, 2008.12, 2013.03, '1996-yil 2-noyabr – 2013-yil 10-yanvar'],
  ['Aleksandr Nevskiy', '955, Tinch okeani floti', 2004.21, 2010.93, 2013.98, '2004-yil 19-mart – 2013-yil 23-dekabr'],
  ['Vladimir Monomax', '955, Tinch okeani floti', 2006.21, 2013, 2014.96, '2006-yil 19-mart – 2014-yil dekabr'],
  ['Knyaz Vladimir', '955A, Shimoliy flot', 2012.58, 2017.88, 2020.45, '2012-yil 30-iyul – 2020-yil 12-iyun'],
  ['Knyaz Oleg', '955A, Tinch okeani floti', 2014.57, 2020.54, 2021.97, '2014-yil 27-iyul – 2021-yil 21-dekabr'],
  ['Generalissimus Suvorov', '955A, Tinch okeani floti', 2014.98, 2022.03, 2022.99, '2014-yil 26-dekabr – 2022-yil 29-dekabr'],
  ['Imperator Aleksandr III', '955A, Tinch okeani floti', 2015.96, 2022.99, 2023.94, '2015-yil 18-dekabr – 2023-yil 11-dekabr'],
  ['Knyaz Pojarskiy', '955A, Shimoliy flot', 2016.98, 2024.09, 2025.56, '2016-yil 23-dekabr – 2025-yil 24-iyul'],
  ['Dmitriy Donskoy', '955A', 2021.64, 0, 0, '2021-yil 23-avgustda boshlangan'],
  ['Knyaz Potyomkin', '955A', 2021.64, 0, 0, '2021-yil 23-avgustda boshlangan']
].map(([n, p, a, b, c, d]) => `<div class="bt"><div><b>${n}</b><small>${p}</small><small>${d}</small></div><div class="tr">${b ? `<s class="a" style="left:${pc(a)}%;width:${pc(b) - pc(a)}%"></s><s class="b" style="left:${pc(b)}%;width:${pc(c) - pc(b)}%"></s>` : `<s class="c" style="left:${pc(a)}%;width:${pc(2026.98) - pc(a)}%"></s>`}</div></div>`).join('');

$('size').innerHTML = [['Typhoon', 'SSSR', 175, 48000], ['Borei-A', 'Rossiya', 170, 24000], ['Ohio', 'AQSh', 170, 18750], ['Vanguard', 'Buyuk Britaniya', 150, 15900], ['Triomphant', 'Fransiya', 138, 14335]]
  .map(([n, c, l, t]) => `<div class="${n === 'Borei-A' ? 'me' : ''}"><p><b style="color:var(--ink)">${n}</b>, ${c}, ${l} m</p><em><s style="width:${t / 48000 * 78}%"></s><b>${String(t).replace(/(\d{3})$/, ' $1')} t</b></em></div>`).join('');

$('hist').innerHTML = [['1996', 'Yuriy Dolgorukiy 935-loyiha sifatida, Bark raketasi uchun boshlanadi. Ishlab chiquvchi: Sankt-Peterburgdagi Rubin byurosi.'], ['1998', 'Bark uchta muvaffaqiyatsiz sinovdan keyin bekor qilinadi. Kema kichikroq Bulava uchun qayta loyihalanadi va 955 nomini oladi.'], ['2011', '28-iyunda Bulava birinchi marta Borei kemasining o‘zidan uchiriladi. Undan oldin sinovlar Typhoon sinfidagi Dmitriy Donskoydan o‘tkazilgan.'], ['2013', 'Yuriy Dolgorukiy flotga topshiriladi.'], ['2020', 'Birinchi 955A, Knyaz Vladimir, xizmatga kiradi.'], ['2024', 'Bulava 7-maydagi farmon bilan rasman qurollanishga qabul qilinadi.'], ['2025', 'Beshinchi 955A, Knyaz Pojarskiy, 24-iyulda flotga topshiriladi.']]
  .map(r => `<li><b>${r[0]}</b><span>${r[1]}</span></li>`).join('');

$('doubt').innerHTML = [
  ['Torpeda apparatlari soni', 'Model asosidagi rasmda 8 ta, lekin unda “Provisional” (dastlabki) deb yozilgan. Sutton 2019-yilda suratlarga qarab 6 ta deb tuzatgan.'],
  ['Bulava uchish masofasi', 'Rasmda 5 800 mil (taxminan 9 300 km). CSIS 8 300 km deydi, boshqa manbalarda 8 000 dan 9 500 km gacha.'],
  ['Tezlik va chuqurlik', 'Rus manbalarida 29 tugun, Suttonda 30 tugun. 400 va 480 metr chuqurlik rasman tasdiqlanmagan.'],
  ['Uzunlik', 'Ko‘p manbada ikkala variant ham 170 m. Sutton esa sun’iy yo‘ldosh suratlariga ko‘ra 955A biroz uzunroq deb yozgan.'],
  ['Knyaz Pojarskiy floti', 'SIPRI va Naval News Shimoliy flot deydi, Bulletin of the Atomic Scientists esa Tinch okeani floti.'],
  ['Keyingi ikki kema', 'Dmitriy Donskoy 2025-yilda suvga tushishi kerak edi, lekin kechikdi. 2026-yil dekabriga qadar suvga tushgani haqida tasdiq topilmadi.']
].map(r => `<div><h3>${r[0]}</h3><p>${r[1]}</p></div>`).join('');

$('src').innerHTML = [
  ['Borei-A yon profili, Wikimedia Commons (CC BY-SA)', 'https://commons.wikimedia.org/wiki/File:Borey-A_class_SSBN.svg'], ['Knyaz Vladimir suratlari, Wikimedia Commons', 'https://commons.wikimedia.org/wiki/Category:K-549_Knyaz_Vladimir_(submarine,_2017)'],
  ['MakeHuman, CC0 odam modeli', 'https://github.com/makehumancommunity/makehuman'], ['The War Zone: Knyaz Vladimir ichida', 'https://www.twz.com/32538/video-shows-thrusters-sauna-other-features-of-russias-newest-ballistic-missile-submarine'],
  ['H I Sutton, Covert Shores: Borei-A', 'https://www.hisutton.com/Borei-A.html'], ['Covert Shores: Borei-II uzaytirilgan', 'https://www.hisutton.com/BOREI-II_update.html'],
  ['Vikipediya (ru): 955 «Борей»', 'https://ru.wikipedia.org/wiki/Подводные_лодки_проекта_955_«Борей»'], ['Wikipedia (en): Borei-class submarine', 'https://en.wikipedia.org/wiki/Borei-class_submarine'],
  ['Bulletin: Russian nuclear weapons, 2026', 'https://thebulletin.org/premium/2026-05/russian-nuclear-weapons-2026/'], ['SIPRI Yearbook 2026, 8-bob', 'https://www.sipri.org/sites/default/files/YB26%2008%20World%20Nuclear%20Forces.pdf'],
  ['Naval News: beshinchi Borei-A', 'https://www.navalnews.com/naval-news/2025/07/with-putins-blessing-russia-commissions-fifth-borei-a-ssbn/'], ['TASS: Donskoy va Potyomkin', 'https://tass.com/defense/2104059'],
  ['Asia Times, 2026-yil dekabr', 'https://asiatimes.com/2026/12/russias-perm-nuke-sub-steams-toward-a-fraught-pacific-equation/'], ['GlobalSecurity: 955U', 'https://www.globalsecurity.org/wmd/world/russia/955u-borei.htm'],
  ['Army Recognition: 955A farqlari', 'https://www.armyrecognition.com/news/navy-news/2017/analysis-russia-s-project-955a-ssbn-design-improvements-over-project-955'], ['CSIS Missile Threat: Bulava', 'https://missilethreat.csis.org/missile/ss-n-32-bulava/'],
  ['TASS: Bulava qurollanishga qabul qilindi', 'https://tass.com/defense/1787839'], ['Aerocorner: eng katta suv osti kemalari', 'https://aerocorner.com/blog/largest-submarines-in-the-world/']
].map(r => `<li><a href="${encodeURI(decodeURI(r[1]))}">${r[0]}</a></li>`).join('');

// ================= 3D sahna =================
const stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const byId = Object.fromEntries(Q.map(q => [q.id, q]));
$('itext').textContent = byId.missile.t;
let R;
try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { $('wait').textContent = window.THREE ? 'Bu brauzerda WebGL yoqilmagan, shuning uchun 3D model ko‘rinmaydi.' : '3D kutubxona yuklanmadi. Sahifani yangilab ko‘ring.'; }
if (R) {
  const T = THREE, S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .6, 3200), V = (x, y, z) => new T.Vector3(x, y, z);
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .88;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  stage.prepend(R.domElement); R.domElement.setAttribute('role', 'img'); R.domElement.setAttribute('aria-label', 'Borei-A suv osti kemasining aylantiriladigan 3D modeli');
  { // suv osti yorug'ligi aksi
    const e = new T.Scene(); e.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.02,.09,.11),vec3(.25,.55,.55),smoothstep(-.6,.4,h));c=mix(c,vec3(1.6,1.75,1.7),smoothstep(.55,.95,h));gl_FragColor=vec4(c,1.);}' })));
    const g = new T.PMREMGenerator(R); S.environment = g.fromScene(e, .02).texture; g.dispose();
  }
  const hemi = new T.HemisphereLight(0xe6fbf6, 0x1a3a40, .55); S.add(hemi);
  const warm = new T.PointLight(0xffe2bd, 0, 16, 1.4); S.add(warm);
  const sun = new T.DirectionalLight(0xfff4e6, 2); sun.position.set(60, 110, 90); sun.castShadow = true; sun.shadow.mapSize.set(innerWidth < 800 ? 2048 : 4096, innerWidth < 800 ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -108, right: 108, top: 70, bottom: -50, near: 10, far: 330 }); sun.shadow.normalBias = .12; sun.shadow.bias = -.0004; S.add(sun);
  const B = buildBorei(T); S.add(B.root); const sea = buildSea(T, B); S.add(sea.group);
  const envU = S.environment; let envS = null;

  // suvdagi mayda zarralar
  const pn = 420, pp = new Float32Array(pn * 3); for (let i = 0; i < pn; i++) { pp[i * 3] = (Math.random() - .5) * 300; pp[i * 3 + 1] = (Math.random() - .5) * 130; pp[i * 3 + 2] = (Math.random() - .5) * 200; }
  const dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pp, 3)), new T.PointsMaterial({ color: 0xdff6f0, size: .5, transparent: true, opacity: .45, depthWrite: false })); S.add(dust);

  const O = new T.OrbitControls(cam, R.domElement);
  Object.assign(O, { enableDamping: true, dampingFactor: .08, enablePan: true, enableZoom: false, minDistance: 3.5, maxDistance: 620, maxPolarAngle: 2.5, autoRotateSpeed: .7 });
  R.domElement.style.touchAction = 'pan-y'; // telefon sahifani varaqlay olsin
  const st = { cut: calm ? 1 : 0, ex: 0, hatch: 0, mast: 1, room: 0 }, to = { cut: 1, ex: 0, hatch: 0, mast: 1, room: 0 }; let surf = false;
  let close = false, D0 = 300, W = 1, H = 1, fly = null, sel = null, tagsOn = true, dirty = true, live = true, touched = false;

  // ---- kamera
  const off = (g) => B.groups[g].position;
  const probe = []; for (const s of [...Array(24).keys()].map(i => 2 + i * 7).concat(167, 169.8)) for (let a = 0; a < 8; a++) probe.push([B.P(s, a * Math.PI / 4), 'outer']);
  for (const p of [[-82, 3.4, 3.4], [-82, 3.4, -3.4], [-82, -3.4, 0], [-76, 9.2, 0], [-75, -7.4, 0], [-80, 3, 8.6], [-80, -2.4, 8.6], [-73, -3, -8.6], [-82, 0, 8.6]]) probe.push([V(...p), 'stern']);
  for (const p of [[18, 12.6, 0], [30, 12.6, 0], [39, 12.6, 0], [33, 19.2, 0], [31, 18.2, 0], [25, 17.6, 0], [35, 18.4, 0]]) probe.push([V(...p), 'top']);
  for (const p of [[-24, 9, 0], [79, 0, 2], [74, -4, 2]]) probe.push([V(...p), p[0] < 0 ? 'pod' : 'bow']);
  for (let s = 26; s < 150; s += 12) for (const y of [-5.6, 5.6]) probe.push([V(s - 85, y, 0), 'core']);
  const tmp = V(0, 0, 0), tc = new T.PerspectiveCamera(26, 1, 2, 1600);
  const dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return V(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)); };
  function whole(az, el, ex) { // butun kemani ramkaga sig'dirish
    const t = V(0, 1 + 13 * ex, 0), d = dir(az, el); tc.aspect = W / H; tc.updateProjectionMatrix();
    const box = D => { tc.position.copy(t).addScaledVector(d, D); tc.lookAt(t); tc.updateMatrixWorld(); let a = 9, b = -9, c = 9, e = -9; const sh = { outer: [0, 21], top: [0, 33], pod: [0, 30], stern: [-14, 0], bow: [9, 0], core: [0, 0] }; for (const [p, g] of probe) { tmp.copy(p); tmp.x += sh[g][0] * ex; tmp.y += sh[g][1] * ex; tmp.project(tc); a = Math.min(a, tmp.x); b = Math.max(b, tmp.x); c = Math.min(c, tmp.y); e = Math.max(e, tmp.y); } return [a, b, c, e]; };
    let D = 300; const lim = W < 640 ? .95 : .93, limY = W < 640 ? .62 : .5;
    for (let k = 0; k < 7; k++) { let lo = 60, hi = 900; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, q = box(m); (Math.max((q[1] - q[0]) / 2 / lim, (q[3] - q[2]) / 2 / limY) > 1) ? lo = m : hi = m; } D = hi;
      const q = box(D), h = Math.tan(13 * Math.PI / 180) * D, right = V(1, 0, 0).applyQuaternion(tc.quaternion), up = V(0, 1, 0).applyQuaternion(tc.quaternion);
      t.addScaledVector(right, (q[0] + q[1]) / 2 * h * tc.aspect).addScaledVector(up, ((q[2] + q[3]) / 2 + .1) * h); }
    if (!ex) D0 = D;
    return { t, p: t.clone().addScaledVector(d, D) };
  }
  const go = (v, ms = 1300) => { fly = calm ? null : { a: cam.position.clone(), b: v.p, c: O.target.clone(), d: v.t, s: performance.now(), ms }; if (calm) { cam.position.copy(v.p); O.target.copy(v.t); } dirty = true; };
  const isWhole = { on: true, az: 34, el: 17 };
  const home = () => { isWhole.az = W < 640 ? 52 : 34; isWhole.el = W < 640 ? 17 : 13; };
  const VIEWS = [['Butun kema', null], ['Yondan', 0], ['Tepadan', 1], ['Burun', 2], ['Minora', 3], ['Quyruq', 4]];
  $('views').innerHTML = VIEWS.map((v, i) => `<button id="v-${i}">${v[0]}</button>`).join('');
  const near = (x, y, az, el, D, z = 0) => { const t = V(x, y, z), k = Math.max(1, 1.5 / (W / H)); return { t, p: t.clone().addScaledVector(dir(az, el), D * k) }; };
  VIEWS.forEach((v, i) => $('v-' + i).onclick = () => {
    touched = true; pick(null); to.room = 0; isWhole.on = i < 3; if (i === 0 || i === 2) setSurf(false);
    if (i === 0) { home(); to.ex = 0; sync(); } if (i === 1) { isWhole.az = 0; isWhole.el = 3; } if (i === 2) { isWhole.az = 0; isWhole.el = 78; }
    go(i < 3 ? whole(isWhole.az, isWhole.el, to.ex) : i === 3 ? near(66, 1, 46, 14, 95) : i === 4 ? near(29, 8, 34, 15, 95) : near(-72, 1, -34, 15, 85));
  });

  // ---- suv yuzasi / suv osti
  function setSurf(on) {
    if (on === surf) return; surf = on; sea.group.visible = B.surf.visible = on; dust.visible = !on; $('t-surf').setAttribute('aria-pressed', on); stage.classList.toggle('sea', on);
    if (on && !envS) { const g = new T.PMREMGenerator(R); envS = sea.env(g); g.dispose(); }
    S.environment = on ? envS : envU; hemi.color.set(on ? 0xdfeaf0 : 0xe6fbf6); hemi.groundColor.set(on ? 0x24444c : 0x1a3a40); O.maxPolarAngle = on ? 1.535 : 2.5; frame.sh = false; dirty = true;
    if (on) { to.cut = 0; to.ex = 0; to.hatch = 0; to.mast = 1; $('t-hatch').setAttribute('aria-pressed', false); $('t-mast').setAttribute('aria-pressed', true); sync(); }
  }
  const ROOMS = ['post', 'mess', 'galley', 'berth', 'crewcab', 'med', 'sauna', 'gym', 'bridge', 'deck'];
  $('rooms').innerHTML = ROOMS.map(i => `<button id="r-${i}">${byId[i].n}</button>`).join(''); ROOMS.forEach(i => $('r-' + i).onclick = () => pick(i, true));

  // ---- qism tanlash
  function pick(id, move) {
    sel = id; const q = byId[id];
    for (const k in B.parts) for (const m of B.parts[k].meshes) if (m.material.emissive && !m.userData.crew) { m.material.emissive.set(k === id && k !== 'hull' && k !== 'pressure' && !(byId[k] || {}).room && !(byId[k] || {}).sea ? 0xff5a3c : 0); m.material.emissiveIntensity = .15; }
    for (const b of $('tags').children) b.setAttribute('aria-pressed', b.dataset.p === id);
    if (q) {
      $('iname').textContent = q.n; $('itext').textContent = q.t;
      if (move) {
        touched = true; isWhole.on = false; setSurf(!!q.sea); to.cut = q.cut === 0 || q.sea ? 0 : 1; to.ex = q.ex || 0; to.room = q.room ? 1 : 0; if (q.room) warm.position.set(B.parts[id].at.x, B.parts[id].at.y + .75, 1.1); sync();
        if (id === 'masts') { to.mast = 1; $('t-mast').setAttribute('aria-pressed', true); }
        const at = B.parts[id].at;
        if (!q.v[2]) { isWhole.on = true; home(); go(whole(isWhole.az, isWhole.el, 0)); }
        else go(near(at.x, q.room ? at.y - .1 : q.sea ? at.y - .6 : at.y * .5 + (q.ex ? 24 * q.ex : 0) - (id === 'masts' ? -5 : 0), ...q.v, q.room ? -1.6 : 0));
      }
    }
    dirty = true;
  }
  document.querySelectorAll('#parts button').forEach(b => b.onclick = () => { pick(b.dataset.p, true); stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); });

  // ---- yozuvlar
  const SH = { missile: 'Raketa bo‘limi', command: 'Boshqaruv palubalari', planes: 'Burun rullari', pumpjet: 'Suv oqimli dvigatel', rudder: 'Buriluvchi rul', intake: 'Suv kirishi', exhaust: 'Suv chiqishi' };
  const L = Q.map(q => { const b = document.createElement('button'); b.dataset.p = q.id; b.textContent = SH[q.id] || q.n; b.onclick = () => pick(q.id, true); $('tags').append(b); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<line/><circle r="2.5"/>'; $('lines').append(g); return { q, b, g, w: 0, h: 0, lane: 0, x: null, y: null, a: B.parts[q.id] }; }).sort((a, b) => a.q.pr - b.q.pr);
  const measure = () => { for (const l of L) { l.b.style.display = ''; l.w = l.b.offsetWidth; l.h = l.b.offsetHeight; } };
  const bins = 48;
  function labels() {
    const top = new Array(bins).fill(1e4), bot = new Array(bins).fill(-1e4);
    for (const [p, g] of probe) { tmp.copy(p).add(off(g)).project(cam); const x = (tmp.x + 1) / 2 * W, y = (1 - tmp.y) / 2 * H, i = Math.floor(x / W * bins); if (tmp.z < 1) for (let k = i - 3; k <= i + 3; k++) if (k >= 0 && k < bins) { top[k] = Math.min(top[k], y); bot[k] = Math.max(bot[k], y); } }
    const small = W < 640, used = [], DC = cam.position.distanceTo(O.target), closed = st.cut < .5, sb = stage.getBoundingClientRect();
    if (!close) for (const e of $('head').children) { const r = e.getBoundingClientRect(); used.push([r.left - sb.left, 0, r.right - sb.left + 10, r.bottom - sb.top + 4]); }
    used.push([W - 72, 0, W, small ? 0 : 122]);
    for (const l of L) {
      const { q, a } = l; tmp.copy(a.at).add(off(a.group === 'top' && q.id === 'masts' ? 'top' : a.group)); if (q.id === 'masts') tmp.y -= 7 * (1 - st.mast);
      tmp.project(cam); const ax = (tmp.x + 1) / 2 * W, ay = (1 - tmp.y) / 2 * H;
      if (q.room ? DC > 62 && q.id !== sel : q.id === 'command' && DC <= 62) { l.b.style.visibility = l.g.style.visibility = 'hidden'; l.x = null; continue; }
      const inner = a.group === 'core' || a.group === 'bow', shell = q.cut === 0 && q.id !== 'planes';
      let ok = tagsOn && !!q.sea <= surf && !(surf && (q.id === 'flank' || q.id === 'planes' || q.id === 'intake' || q.id === 'exhaust' || q.id === 'tubes' || q.id === 'endplate' || q.id === 'pumpjet')) && tmp.z < 1 && ax > 6 && ax < W - 6 && ay > 6 && ay < H - 6 && (!small || q.id === sel) && !(inner && closed && st.ex < .3) && !(shell && q.id !== 'hull' && !closed && st.ex < .3) && (W > 1000 || DC < 62 || q.pr < 3 || q.id === sel);
      if (ok) {
        const cx = Math.min(W - l.w - 6, Math.max(6, ax - l.w / 2)), i0 = Math.max(0, Math.floor(cx / W * bins)), i1 = Math.min(bins - 1, Math.floor((cx + l.w) / W * bins)); let e = a.up ? 1e4 : -1e4;
        for (let i = i0; i <= i1; i++) e = a.up ? Math.min(e, top[i]) : Math.max(e, bot[i]);
        e = a.up ? Math.min(e, ay) - 16 - l.h : Math.max(e, ay) + 16; ok = false;
        const fit = k => { const y = a.up ? e - k * (l.h + 5) : e + k * (l.h + 5), r = [cx - 5, y - 2, cx + l.w + 5, y + l.h + 2]; if (y < 4 || y + l.h > H - 4 || used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1])) return false; used.push(r); l.lane = k; l.tx = cx; l.ty = y; return true; };
        for (let k = 0; k < 7 && !ok; k++) ok = fit(k);
      }
      l.b.style.visibility = l.g.style.visibility = ok ? '' : 'hidden';
      if (!ok) { l.x = null; continue; }
      if (l.x === null) { l.x = l.tx; l.y = l.ty; } else { l.x += (l.tx - l.x) * .3; l.y += (l.ty - l.y) * .25; if (Math.abs(l.ty - l.y) + Math.abs(l.tx - l.x) > .3) dirty = true; }
      l.b.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px)`;
      const [ln, c] = l.g.children, lx = Math.min(l.x + l.w - 6, Math.max(l.x + 6, ax)); ln.setAttribute('x1', ax); ln.setAttribute('y1', ay); ln.setAttribute('x2', lx); ln.setAttribute('y2', a.up ? l.y + l.h : l.y); c.setAttribute('cx', ax); c.setAttribute('cy', ay);
    }
  }

  // ---- boshqaruv
  const bar = i => i.style.setProperty('--v', i.value + '%');
  const sync = () => { $('cut').value = Math.round(to.cut * 100); $('ex').value = Math.round(to.ex * 100); bar($('cut')); bar($('ex')); };
  $('cut').oninput = e => { touched = true; if (+e.target.value) setSurf(false); to.cut = e.target.value / 100; bar(e.target); dirty = true; };
  $('ex').oninput = e => { touched = true; if (+e.target.value) setSurf(false); to.ex = e.target.value / 100; bar(e.target); if (isWhole.on) { const v = whole(isWhole.az, isWhole.el, to.ex); go(v, 350); } dirty = true; };
  const tog = (id, fn) => $(id).onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); fn(on); dirty = true; };
  tog('t-hatch', on => to.hatch = +on); tog('t-mast', on => to.mast = +on); tog('t-tags', on => tagsOn = on); tog('t-spin', on => { O.autoRotate = on; });
  $('t-surf').onclick = () => { touched = true; const on = !surf; pick(null); to.room = 0; setSurf(on); if (!on) { to.cut = 1; sync(); } isWhole.on = !on; if (on) go(whole(W < 640 ? 58 : 43, 6, 0)); else { home(); go(whole(isWhole.az, isWhole.el, 0)); } };
  const zoom = k => { fly = null; isWhole.on = false; const d = cam.position.clone().sub(O.target); d.setLength(Math.min(O.maxDistance, Math.max(O.minDistance, d.length() * k))); go({ t: O.target.clone(), p: O.target.clone().add(d) }, 260); };
  $('zin').onclick = () => zoom(.72); $('zout').onclick = () => zoom(1.38);
  O.addEventListener('start', () => { fly = null; isWhole.on = false; touched = true; O.enableZoom = true; });
  addEventListener('pointerdown', e => { if (!stage.contains(e.target)) O.enableZoom = false; });
  stage.addEventListener('mouseleave', () => O.enableZoom = false);

  const ray = new T.Raycaster(); let dn = null;
  R.domElement.addEventListener('pointerdown', e => dn = [e.clientX, e.clientY]);
  R.domElement.addEventListener('pointerup', e => {
    if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return;
    const r = R.domElement.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
    const h = ray.intersectObject(B.root, true).find(h => !B.isCut(h.object, h.object.worldToLocal(h.point.clone())));
    const id = h && h.object.userData.part; if (byId[id]) pick(id);
  });
  R.domElement.addEventListener('dblclick', e => { // ikki marta bosish: shu nuqtaga yaqinlashish
    const r = R.domElement.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
    const h = ray.intersectObject(B.root, true).find(h => h.object.visible && !B.isCut(h.object, h.object.worldToLocal(h.point.clone()))); if (!h) return;
    isWhole.on = false; touched = true; const d = cam.position.clone().sub(O.target).setLength(Math.max(7, h.distance * .34)); go({ t: h.point.clone(), p: h.point.clone().add(d) }, 800);
  });

  // ---- chizish
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; const first = W === 1; W = w; H = h; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); $('lines').setAttribute('viewBox', `0 0 ${w} ${h}`); measure(); if (first || isWhole.on) { if (first) home(); const v = whole(isWhole.az, isWhole.el, to.ex); cam.position.copy(v.p); O.target.copy(v.t); fly = null; } dirty = true; }
  const ro = new ResizeObserver(size); ro.observe(stage); size(); document.fonts && document.fonts.ready.then(() => { measure(); dirty = true; });
  const io = new IntersectionObserver(e => { live = e[0].isIntersecting; dirty = true; }); io.observe(stage);
  sync(); B.set(st.cut, 0); B.setHatch(0); B.setMast(1); pick('missile');
  let last = performance.now(), t0 = last;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!live) return;
    let ch = false;
    if (now - t0 > 700 || touched) for (const k in st) { const d = to[k] - st[k]; if (Math.abs(d) > .0005) { st[k] = calm ? to[k] : k === 'cut' && !touched ? Math.min(to.cut, st.cut + dt * .42) : Math.abs(d) < .003 ? to[k] : st[k] + d * Math.min(1, dt * 6); ch = true; } }
    if (ch) { B.set(st.cut, st.ex, st.room); warm.intensity = st.room * 1.5; sun.intensity = 2 - .75 * st.room; hemi.intensity = .55 + .1 * st.room; B.setHatch(st.hatch); B.setMast(st.mast); dirty = true; }
    if (ch || dirty) R.shadowMap.needsUpdate = ch || !frame.sh, frame.sh = true;
    if (fly) { const k = Math.min(1, (now - fly.s) / fly.ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; cam.position.lerpVectors(fly.a, fly.b, e); O.target.lerpVectors(fly.c, fly.d, e); if (k === 1) fly = null; dirty = true; }
    if (O.update()) dirty = true;
    if (!calm) { B.rotor.rotation.x += dt * 1.6; if (surf) { const tm = now / 1000; sea.update(tm); B.surf.userData.wave(tm); B.root.position.y = Math.sin(tm * .7) * .07; } else B.root.position.y = 0; const a = dust.geometry.attributes.position; for (let i = 0; i < pn; i++) { let x = a.getX(i) - dt * 1.6; if (x < -150) x += 300; a.setX(i, x); } a.needsUpdate = true; dirty = true; }
    if (dirty) { dirty = false; cam.updateMatrixWorld(); const c = cam.position.distanceTo(O.target) < D0 * .8; if (c !== close) { close = c; $('head').classList.toggle('off', c); } labels(); R.render(S, cam); $('wait').hidden = true; }
  }
  requestAnimationFrame(frame);
  // ekipaj geometriyasi model ko'ringandan keyin yuklanadi
  (async () => {
    const note = $('load'); try {
      const res = await fetch('crew-figures.json'), rd = res.body.getReader(), dec = new TextDecoder(), need = 5333652; let n = 0, txt = '';
      for (;;) { const { done, value } = await rd.read(); if (done) break; txt += dec.decode(value, { stream: true }); n += value.length; note.textContent = `Ekipaj yuklanmoqda: ${(n / 1e6).toFixed(1)} / ${(need / 1e6).toFixed(1)} MB`; }
      const { list, data } = JSON.parse(txt), parts = data.map(d => Uint8Array.from(atob(d), c => c.charCodeAt(0))), buf = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
      B.addCrew(list, buf.buffer); note.hidden = true; frame.sh = false; dirty = true;
    } catch (e) { note.textContent = 'Ekipaj yuklanmadi. Sahifani yangilab ko‘ring.'; }
  })();
}
}
