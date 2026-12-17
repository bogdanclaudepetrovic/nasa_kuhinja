// Generiše app/data.js iz data/*.js
const fs=require("fs");
const {INGREDIENTS,GROUPS}=require("./data/ingredients.js");
const {RECIPES,KATEGORIJE}=require("./data/recipes.js");
const {PHOTOS}=require("./data/photos.js");
const {PRICES,ZACINI_PO_RECEPTU,CENE_DATUM}=require("./data/prices.js");
const R=RECIPES.map(r=>{let k=0,p=0,c=0,f=0;
 for(const [id,q] of r.sastojci){const i=INGREDIENTS[id];if(typeof q!=="number")continue;const g=i.jedinica==="kom"?q*i.gKom:q;k+=g*i.kcal/100;p+=g*i.p/100;c+=g*i.uh/100;f+=g*i.m/100;}
 const n=r.porcije,ph=PHOTOS[r.id]||{};
 return {id:r.id,kat:r.kategorija,naziv:r.naziv,opis:r.opis,vreme:r.vreme,porcije:n,kcal:Math.round(k/n),p:Math.round(p/n),uh:Math.round(c/n),m:Math.round(f/n),
  sastojci:r.sastojci,koraci:r.koraci,mp:r.mealPrep,izvor:r.izvor,foto:ph};});
const I={};for(const [id,i] of Object.entries(INGREDIENTS))I[id]={n:i.naziv,g:i.grupa,u:i.jedinica,gk:i.gKom};
fs.writeFileSync(__dirname+"/../data.js","window.DATA="+JSON.stringify({R,I,G:GROUPS,K:KATEGORIJE,P:PRICES,Z:ZACINI_PO_RECEPTU,CD:CENE_DATUM})+";\n");
console.log("data.js",fs.statSync(__dirname+"/../data.js").size);
