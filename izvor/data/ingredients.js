// Namirnice: vrednosti na 100 g (ili 100 ml). Približne vrednosti (USDA / deklaracije sa tržišta Srbije).
// [naziv, grupa, kcal, proteini, ugljeni hidrati, masti, osnovna jedinica, grama po komadu]
// grupa se koristi za spisak za kupovinu i ostavu.
const RAW = {
  // MESO I RIBA
  pileca_prsa:      ["Pileća prsa (file)", "meso", 120, 22.5, 0, 2.6, "g"],
  pileci_batak:     ["Pileći batak bez kostiju i kože", "meso", 121, 20, 0, 4.1, "g"],
  pileca_mlevena:   ["Mleveno pileće meso", "meso", 143, 17.4, 0, 8.1, "g"],
  junece_mleveno:   ["Mleveno juneće meso (posno)", "meso", 176, 20, 0, 10, "g"],
  mesano_mleveno:   ["Mešano mleveno meso", "meso", 220, 18, 0, 16, "g"],
  junetina_biftek:  ["Junetina za brzo pečenje (but/rozbif)", "meso", 150, 22, 0, 6.5, "g"],
  junetina_gulas:   ["Junetina za gulaš", "meso", 158, 21, 0, 8, "g"],
  svinjetina_but:   ["Svinjski but", "meso", 143, 21, 0, 6, "g"],
  svinjska_plecka:  ["Svinjska plećka", "meso", 200, 18, 0, 14, "g"],
  dimljena_rebra:   ["Dimljena svinjska rebra", "meso", 300, 18, 0, 25, "g"],
  slanina:          ["Slanina (pančeta)", "meso", 400, 14, 0, 38, "g"],
  pileca_sunka:     ["Pileća šunka (narezak)", "meso", 105, 18, 2, 3, "g"],
  kobasica:         ["Domaća kobasica", "meso", 300, 15, 1, 26, "g"],
  losos:            ["Losos (file)", "riba", 208, 20, 0, 13, "g"],
  tuna_konzerva:    ["Tunjevina u salamuri (ocedjena)", "riba", 116, 26, 0, 1, "g"],
  oslic:            ["Oslić (file)", "riba", 82, 18, 0, 0.7, "g"],

  // JAJA I MLEČNO
  jaje:             ["Jaje", "mlecno", 143, 12.6, 0.7, 9.5, "kom", 55],
  belance:          ["Belanca (tečna)", "mlecno", 52, 11, 0.7, 0.2, "ml"],
  mleko:            ["Mleko 1,5%", "mlecno", 46, 3.3, 4.8, 1.5, "ml"],
  grcki_jogurt:     ["Grčki jogurt 2%", "mlecno", 73, 10, 4, 2, "g"],
  jogurt:           ["Jogurt 2,8%", "mlecno", 61, 3.3, 4.5, 2.8, "g"],
  posni_sir:        ["Posni sir / cottage", "mlecno", 85, 12, 3, 2.5, "g"],
  krem_sir_light:   ["Krem sir (light)", "mlecno", 155, 7.4, 4, 11, "g"],
  kiselapavlaka:    ["Kisela pavlaka 12%", "mlecno", 140, 3, 4, 12, "g"],
  slatka_pavlaka:   ["Slatka pavlaka za kuvanje 20%", "mlecno", 200, 2.5, 3.5, 20, "ml"],
  kackavalj:        ["Kačkavalj / gauda (rendani)", "mlecno", 350, 25, 0, 27, "g"],
  kackavalj_light:  ["Kačkavalj light (rendani)", "mlecno", 270, 30, 1, 16, "g"],
  mocarela:         ["Mocarela light", "mlecno", 170, 18, 1, 10, "g"],
  parmezan:         ["Parmezan (rendani)", "mlecno", 392, 35.8, 3.2, 25.8, "g"],
  feta:             ["Feta / beli sir", "mlecno", 250, 17, 1, 20, "g"],
  kajmak:           ["Kajmak", "mlecno", 440, 4, 3, 45, "g"],
  puter:            ["Puter", "mlecno", 717, 0.9, 0.1, 81, "g"],

  // UGLJENI HIDRATI
  ovsene:           ["Ovsene pahuljice", "suvo", 379, 13, 67, 6.5, "g"],
  testenina:        ["Testenina (suva)", "suvo", 371, 13, 75, 1.5, "g"],
  pirinac:          ["Pirinač (suv)", "suvo", 360, 7, 79, 0.6, "g"],
  brasno:           ["Brašno T-400", "suvo", 364, 10, 76, 1, "g"],
  kukuruzne_pahuljice: ["Kornfleks (nezaslađen)", "suvo", 357, 7.5, 84, 0.4, "g"],
  prezle:           ["Prezle", "suvo", 395, 13, 72, 5, "g"],
  hleb:             ["Integralni hleb (kriška)", "pekara", 247, 13, 41, 3.4, "kom", 35],
  tortilja:         ["Tortilja integralna (25 cm)", "pekara", 300, 8, 48, 8, "kom", 60],
  pita_hleb:        ["Pita hleb (arapski)", "pekara", 275, 9, 55, 1.2, "kom", 60],
  lepinja:          ["Lepinja", "pekara", 270, 9, 53, 2, "kom", 100],
  kore:             ["Kore za pitu", "pekara", 300, 8, 58, 4, "g"],
  krompir:          ["Krompir", "povrce", 77, 2, 17, 0.1, "g"],
  batat:            ["Batat (slatki krompir)", "povrce", 86, 1.6, 20, 0.1, "g"],

  // MAHUNARKE I KONZERVE
  pasulj_suv:       ["Pasulj beli (suv)", "suvo", 333, 23, 60, 0.8, "g"],
  pasulj_crveni:    ["Crveni pasulj, konzerva (oceđen)", "konzerve", 110, 7, 19, 0.5, "g"],
  kukuruz:          ["Kukuruz šećerac, konzerva", "konzerve", 81, 2.9, 16, 1.2, "g"],
  pasirani_paradajz:["Pasirani paradajz / pelat", "konzerve", 32, 1.4, 6, 0.2, "g"],
  paradajz_pire:    ["Paradajz pire (koncentrat)", "konzerve", 82, 4.3, 19, 0.5, "g"],
  ajvar:            ["Ajvar", "konzerve", 90, 1.5, 9, 5, "g"],

  // POVRĆE
  paradajz:         ["Paradajz", "povrce", 18, 0.9, 3.9, 0.2, "kom", 120],
  crni_luk:         ["Crni luk", "povrce", 40, 1.1, 9.3, 0.1, "kom", 110],
  crveni_luk:       ["Crveni luk", "povrce", 40, 1.1, 9.3, 0.1, "kom", 110],
  beli_luk:         ["Beli luk (čen)", "povrce", 149, 6.4, 33, 0.5, "kom", 5],
  paprika:          ["Paprika babura", "povrce", 26, 1, 6, 0.3, "kom", 150],
  ljuta_papricica:  ["Ljuta papričica", "povrce", 40, 1.9, 9, 0.4, "kom", 15],
  tikvica:          ["Tikvica", "povrce", 17, 1.2, 3.1, 0.3, "kom", 250],
  sampinjoni:       ["Šampinjoni", "povrce", 22, 3.1, 3.3, 0.3, "g"],
  spanac:           ["Spanać (mladi)", "povrce", 23, 2.9, 3.6, 0.4, "g"],
  brokoli:          ["Brokoli", "povrce", 34, 2.8, 7, 0.4, "g"],
  krastavac:        ["Krastavac", "povrce", 15, 0.7, 3.6, 0.1, "kom", 300],
  zelena_salata:    ["Zelena salata", "povrce", 15, 1.4, 2.9, 0.2, "g"],
  sargarepa:        ["Šargarepa", "povrce", 41, 0.9, 10, 0.2, "kom", 80],
  kiseli_kupus:     ["Kiseli kupus (glavica)", "povrce", 19, 0.9, 4.3, 0.1, "g"],
  plavi_patlidzan:  ["Plavi patlidžan", "povrce", 25, 1, 6, 0.2, "kom", 300],
  grasak:           ["Grašak (zamrznuti)", "povrce", 81, 5.4, 14, 0.4, "g"],
  persun:           ["Peršun (svež)", "povrce", 36, 3, 6, 0.8, "g"],
  mladi_luk:        ["Mladi luk", "povrce", 32, 1.8, 7, 0.2, "kom", 15],
  avokado:          ["Avokado", "povrce", 160, 2, 8.5, 14.7, "kom", 150],
  limun:            ["Limun", "voce", 29, 1.1, 9, 0.3, "kom", 100],

  // VOĆE, ORAŠASTO, SLATKO
  banana:           ["Banana", "voce", 89, 1.1, 23, 0.3, "kom", 120],
  bobicasto_voce:   ["Bobičasto voće (smrznuto)", "voce", 50, 0.7, 12, 0.3, "g"],
  jagode:           ["Jagode (sveže ili smrznute)", "voce", 32, 0.7, 7.7, 0.3, "g"],
  jabuka:           ["Jabuka", "voce", 52, 0.3, 14, 0.2, "kom", 180],
  med:              ["Med", "ostalo", 304, 0.3, 82, 0, "g"],
  kikiriki_puter:   ["Kikiriki puter", "ostalo", 588, 25, 20, 50, "g"],
  lesnici:          ["Lešnici (seckani)", "ostalo", 628, 15, 17, 61, "g"],
  orasi:            ["Orasi", "ostalo", 654, 15, 14, 65, "g"],
  chia:             ["Čia semenke", "ostalo", 486, 17, 42, 31, "g"],
  kakao:            ["Kakao prah (nezaslađen)", "ostalo", 228, 20, 58, 14, "g"],
  crna_cokolada:    ["Crna čokolada / kapi", "ostalo", 550, 7, 46, 38, "g"],
  protein_prah:     ["Protein u prahu (whey)", "ostalo", 380, 75, 8, 5, "g"],
  zasladjivac:      ["Zaslađivač (eritritol/stevija)", "ostalo", 0, 0, 0, 0, "g"],
  prasak_za_pecivo: ["Prašak za pecivo", "zacini", 0, 0, 0, 0, "g"],
  vanila:           ["Vanilin šećer / ekstrakt", "zacini", 0, 0, 0, 0, "g"],
  zelatin_zele:     ["Žele bez šećera (kesica)", "ostalo", 0, 0, 0, 0, "kom", 10],

  // SOSOVI I MASNOĆE
  maslinovo_ulje:   ["Maslinovo ulje", "ostalo", 884, 0, 0, 100, "ml"],
  ulje:             ["Suncokretovo ulje", "ostalo", 884, 0, 0, 100, "ml"],
  majonez_light:    ["Majonez light", "ostalo", 300, 1, 8, 30, "g"],
  kecap:            ["Kečap", "ostalo", 112, 1.2, 26, 0.1, "g"],
  bbq_sos:          ["BBQ sos", "ostalo", 172, 0.8, 41, 0.6, "g"],
  ljuti_sos:        ["Ljuti sos (npr. sriracha)", "ostalo", 93, 1.9, 19, 0.9, "g"],
  soja_sos:         ["Soja sos", "ostalo", 53, 8, 5, 0.6, "ml"],
  senf:             ["Senf", "ostalo", 66, 4, 6, 3, "g"],
  pileca_supa:      ["Pileći temeljac (supa)", "ostalo", 5, 0.6, 0.3, 0.2, "ml"],
  bosiljak:         ["Bosiljak (svež)", "povrce", 23, 3.2, 2.7, 0.6, "g"],

  // ZAČINI (ne računaju se u kalorije, ostava ih prati kao ima/nema)
  so:               ["So", "zacini", 0, 0, 0, 0, "zacin"],
  biber:            ["Biber", "zacini", 0, 0, 0, 0, "zacin"],
  aleva_paprika:    ["Aleva paprika (slatka)", "zacini", 0, 0, 0, 0, "zacin"],
  dimljena_paprika: ["Dimljena paprika", "zacini", 0, 0, 0, 0, "zacin"],
  beli_luk_prah:    ["Beli luk u prahu", "zacini", 0, 0, 0, 0, "zacin"],
  luk_prah:         ["Crni luk u prahu", "zacini", 0, 0, 0, 0, "zacin"],
  kumin:            ["Kumin", "zacini", 0, 0, 0, 0, "zacin"],
  cili:             ["Čili u prahu / ljuta paprika", "zacini", 0, 0, 0, 0, "zacin"],
  origano:          ["Origano", "zacini", 0, 0, 0, 0, "zacin"],
  italijanski_zacin:["Italijanski začin", "zacini", 0, 0, 0, 0, "zacin"],
  vegeta:           ["Vegeta / supa u kocki", "zacini", 0, 0, 0, 0, "zacin"],
  cimet:            ["Cimet", "zacini", 0, 0, 0, 0, "zacin"],
  lovor:            ["Lovorov list", "zacini", 0, 0, 0, 0, "zacin"],
  mirodjija:        ["Mirođija (sveža ili suva)", "zacini", 0, 0, 0, 0, "zacin"],
  limun_biber:      ["Limun-biber začin", "zacini", 0, 0, 0, 0, "zacin"],
};

const GROUPS = {
  meso: "Meso", riba: "Riba", mlecno: "Jaja i mlečni proizvodi", suvo: "Testenina, pirinač, žitarice",
  pekara: "Pekara", povrce: "Povrće", voce: "Voće", konzerve: "Konzerve i tegle", ostalo: "Ostalo",
  zacini: "Začini",
};

const INGREDIENTS = {};
for (const [id, r] of Object.entries(RAW)) {
  INGREDIENTS[id] = { id, naziv: r[0], grupa: r[1], kcal: r[2], p: r[3], uh: r[4], m: r[5], jedinica: r[6], gKom: r[7] || null };
}

if (typeof module !== "undefined") module.exports = { INGREDIENTS, GROUPS };
