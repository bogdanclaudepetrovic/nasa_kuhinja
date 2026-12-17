// Cene namirnica u dinarima, sa Cenoteke (cenoteka.rs), provereno 17.12.2026.
// [cena, po] gde je "po" = "kg", "l" ili "kom". Uzeta je uobičajena (srednja) cena više radnji, ne najniža akcijska.
// p = procena (proizvod nije nađen direktno na Cenoteki, cena izvedena ili okvirna).
const PRICES = {
  pileca_prsa: [750, "kg"], pileci_batak: [750, "kg", "p"], pileca_mlevena: [700, "kg", "p"],
  junece_mleveno: [1425, "kg"], mesano_mleveno: [750, "kg"], junetina_biftek: [1800, "kg"], junetina_gulas: [1490, "kg"],
  svinjetina_but: [660, "kg"], svinjska_plecka: [550, "kg"], dimljena_rebra: [850, "kg"], slanina: [1300, "kg"],
  pileca_sunka: [890, "kg"], kobasica: [700, "kg"], losos: [3000, "kg"], tuna_konzerva: [1240, "kg"], oslic: [1875, "kg"],
  jaje: [20, "kom"], belance: [600, "l", "p"], mleko: [150, "l"], grcki_jogurt: [400, "kg"], jogurt: [120, "kg"],
  posni_sir: [1340, "kg"], krem_sir_light: [1200, "kg"], kiselapavlaka: [320, "kg"], slatka_pavlaka: [520, "l"],
  kackavalj: [1200, "kg"], kackavalj_light: [1400, "kg", "p"], mocarela: [1680, "kg"], parmezan: [3600, "kg"],
  feta: [820, "kg"], kajmak: [1600, "kg"], puter: [1600, "kg"],
  ovsene: [430, "kg"], testenina: [350, "kg"], pirinac: [300, "kg"], brasno: [55, "kg"], kukuruzne_pahuljice: [500, "kg"],
  prezle: [300, "kg"], hleb: [430, "kg"], tortilja: [490, "kg"], pita_hleb: [280, "kg"], lepinja: [60, "kom", "p"], kore: [200, "kg"],
  krompir: [110, "kg"], batat: [160, "kg"],
  pasulj_suv: [320, "kg"], pasulj_crveni: [480, "kg", "p"], kukuruz: [450, "kg"], pasirani_paradajz: [150, "kg"],
  paradajz_pire: [600, "kg", "p"], ajvar: [660, "kg"],
  paradajz: [300, "kg"], crni_luk: [60, "kg"], crveni_luk: [75, "kg"], beli_luk: [450, "kg"], paprika: [250, "kg"],
  ljuta_papricica: [30, "kom"], tikvica: [300, "kg"], sampinjoni: [350, "kg"], spanac: [1090, "kg"], brokoli: [270, "kg"],
  krastavac: [150, "kg"], zelena_salata: [200, "kg", "p"], sargarepa: [90, "kg"], kiseli_kupus: [110, "kg"],
  plavi_patlidzan: [250, "kg"], grasak: [400, "kg"], persun: [1000, "kg", "p"], mladi_luk: [7, "kom", "p"],
  avokado: [140, "kom"], limun: [120, "kg"],
  banana: [200, "kg"], bobicasto_voce: [1280, "kg"], jagode: [810, "kg"], jabuka: [140, "kg"], med: [1400, "kg"],
  kikiriki_puter: [1135, "kg"], lesnici: [2500, "kg"], orasi: [1500, "kg"], chia: [1000, "kg"], kakao: [3000, "kg"],
  crna_cokolada: [1400, "kg"], protein_prah: [7300, "kg"], zasladjivac: [1140, "kg"], zelatin_zele: [80, "kom", "p"],
  maslinovo_ulje: [1300, "l"], ulje: [185, "l"], majonez_light: [380, "kg"], kecap: [440, "kg"], bbq_sos: [950, "kg"],
  prasak_za_pecivo: [2000, "kg", "p"], vanila: [3000, "kg", "p"],
  ljuti_sos: [2500, "kg"], soja_sos: [960, "l"], senf: [630, "kg"], pileca_supa: [40, "l", "p"], bosiljak: [5000, "kg", "p"],
};
const ZACINI_PO_RECEPTU = 20; // okvirno, za začine koje recept koristi
const CENE_DATUM = "17.12.2026.";
if (typeof module !== "undefined") module.exports = { PRICES, ZACINI_PO_RECEPTU, CENE_DATUM };
