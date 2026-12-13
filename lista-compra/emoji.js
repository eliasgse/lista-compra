// Diccionario de productos: emoji, sección del súper y palabras clave.
// Una palabra encaja si el producto empieza por ella (vale para plurales: "tomate" → "tomates").
// Si termina en $, tiene que ser la palabra exacta ("pan$" no encaja con "panceta").
// Gana la palabra clave más larga que encaje.

export const CATS = ["Fruta y verdura", "Carne y pescado", "Lácteos y huevos", "Panadería y dulces",
  "Despensa", "Congelados", "Bebidas", "Limpieza e higiene", "Otros"];

const DICT = [
  ["🍞", 3, "pan$,panes$,pan de molde,pan integral,pan rallado,tostadas,biscotes"],
  ["🥖", 3, "baguette,barra de pan,barras de pan,barra$,barras$,chapata"],
  ["🥐", 3, "croissant,cruasan,napolitana"],
  ["🧁", 3, "magdalena,muffin,cupcake"],
  ["🍩", 3, "donut,dona$,donas$,rosquilla"],
  ["🍰", 3, "tarta,pastel,bizcocho"],
  ["🍪", 3, "galleta"],
  ["🥨", 3, "pretzel"],
  ["🥞", 3, "tortita,crep"],
  ["🧇", 3, "gofre"],
  ["🥣", 4, "cereales,cereal,muesli,granola,copos de avena"],
  ["🌾", 4, "avena,harina,salvado"],
  ["🥛", 2, "leche,nata,kefir,batido,bebida de avena,bebida de soja,bebida vegetal,bebida de almendra,yogur,natillas"],
  ["🧀", 2, "queso,mozzarella,parmesano,requeson,burrata"],
  ["🧈", 2, "mantequilla,margarina"],
  ["🥚", 2, "huevo"],
  ["🍳", 2, "tortilla$,tortilla de patatas"],
  ["🍅", 0, "tomate,tomate cherry"],
  ["🥫", 4, "tomate frito,tomate triturado,tomate natural triturado,lata$,latas$,conserva,salsa$,salsas$,ketchup,mayonesa,mostaza,caldo"],
  ["🥗", 0, "ensalada"],
  ["🥬", 0, "lechuga,canonigos,rucula,espinaca,acelga,col$,coles$,repollo,escarola,lombarda"],
  ["🧅", 0, "cebolla,cebolleta,puerro,chalota"],
  ["🧄", 0, "ajo$,ajos$"],
  ["🥔", 0, "patata"],
  ["🍟", 4, "patatas fritas,chips$"],
  ["🍠", 0, "boniato,batata"],
  ["🥕", 0, "zanahoria"],
  ["🌽", 0, "maiz,mazorca"],
  ["🫑", 0, "pimiento"],
  ["🌶️", 0, "guindilla,chile$,jalapeño,cayena"],
  ["🥒", 0, "pepino,calabacin,pepinillo"],
  ["🍆", 0, "berenjena"],
  ["🥦", 0, "brocoli,coliflor,romanesco"],
  ["🍄", 0, "champiñon,seta$,setas$,boletus"],
  ["🎃", 0, "calabaza"],
  ["🌿", 0, "perejil,cilantro,albahaca,hierbabuena,menta,romero,tomillo,eneldo,hierbas"],
  ["🫛", 0, "guisante,judias verdes,judia verde,tirabeque,edamame"],
  ["🫘", 4, "lenteja,garbanzo,alubia,judias$,frijol,legumbre,hummus"],
  ["🥜", 4, "cacahuete,pistacho"],
  ["🌰", 4, "nuez,nueces,almendra,avellana,castaña,frutos secos,anacardo"],
  ["🫒", 4, "aceituna,oliva,aceite"],
  ["🥑", 0, "aguacate,guacamole"],
  ["🍌", 0, "platano,banana"],
  ["🍎", 0, "manzana"],
  ["🍐", 0, "pera$,peras$"],
  ["🍊", 0, "naranja,mandarina,clementina"],
  ["🍋", 0, "limon,lima$,limas$"],
  ["🍓", 0, "fresa,freson,frambuesa"],
  ["🫐", 0, "arandano,mora$,moras$"],
  ["🍇", 0, "uva$,uvas$"],
  ["🍈", 0, "melon"],
  ["🍉", 0, "sandia"],
  ["🍍", 0, "piña"],
  ["🥭", 0, "mango"],
  ["🥝", 0, "kiwi"],
  ["🍒", 0, "cereza,picota"],
  ["🍑", 0, "melocoton,nectarina,paraguayo,albaricoque"],
  ["🥥", 0, "coco$,cocos$"],
  ["🫚", 0, "jengibre"],
  ["🍗", 1, "pollo,muslo,contramuslo,alitas,pechuga"],
  ["🦃", 1, "pavo"],
  ["🥩", 1, "carne,ternera,filete,entrecot,solomillo,lomo,cerdo,cordero,chuleta,costilla,secreto"],
  ["🍖", 1, "jamon,lacon,paleta,chorizo,embutido,fuet,salchichon,mortadela,sobrasada"],
  ["🥓", 1, "bacon,beicon,panceta,tocino"],
  ["🍔", 1, "hamburguesa"],
  ["🌭", 1, "salchicha,frankfurt,perrito"],
  ["🐟", 1, "pescado,merluza,bacalao,dorada,lubina,sardina,boqueron,anchoa,atun,bonito,salmon,rape$,lenguado,emperador,caballa,trucha"],
  ["🍣", 8, "sushi"],
  ["🦐", 1, "gamba,langostino,camaron"],
  ["🦑", 1, "calamar,sepia,chipiron"],
  ["🐙", 1, "pulpo"],
  ["🦀", 1, "cangrejo,buey de mar,surimi"],
  ["🦪", 1, "mejillon,almeja,ostra,berberecho"],
  ["🍚", 4, "arroz"],
  ["🍝", 4, "pasta$,espagueti,spaghetti,macarron,tallarin,fideo,lasaña,canelon,ravioli,tortellini"],
  ["🍜", 4, "ramen,noodles,fideos chinos"],
  ["🍕", 5, "pizza"],
  ["🌮", 4, "taco$,tacos$,tortillas de trigo,tortilla de trigo,fajita,nachos"],
  ["🫓", 4, "wrap,tortilla de maiz,tortillas de maiz"],
  ["🥙", 4, "kebab,pan de pita,pita$"],
  ["🥪", 3, "sandwich"],
  ["🥟", 5, "empanadilla,empanada,gyoza"],
  ["🧂", 4, "sal$,pimienta,especias,oregano,comino,pimenton,curry,canela,azucar,edulcorante"],
  ["🍯", 4, "miel"],
  ["🫙", 4, "mermelada,vinagre"],
  ["🍫", 3, "chocolate,cacao,nocilla,nutella,colacao"],
  ["🍬", 3, "caramelo,gominola,chuches"],
  ["🍦", 5, "helado"],
  ["🧊", 5, "hielo"],
  ["🍿", 4, "palomitas"],
  ["☕", 4, "cafe,capsulas"],
  ["🍵", 4, "te$,infusion,manzanilla,poleo"],
  ["💧", 6, "agua$,agua mineral,garrafa"],
  ["🥤", 6, "refresco,coca-cola,cocacola,coca cola,coca$,fanta,aquarius,tonica,gaseosa"],
  ["🧃", 6, "zumo,nectar"],
  ["🍺", 6, "cerveza,birra"],
  ["🍷", 6, "vino,tinto$,rioja"],
  ["🍾", 6, "cava$,champan,champagne"],
  ["🧻", 7, "papel higienico,papel de cocina,papel$,rollos,servilletas,pañuelos,toallitas"],
  ["🧼", 7, "jabon,gel de baño,gel$,lavamanos"],
  ["🧴", 7, "champu,acondicionador,crema,desodorante,suavizante,detergente,lejia,friegasuelos,lavavajillas,limpiador,amoniaco,colonia,protector solar"],
  ["🪥", 7, "cepillo de dientes,pasta de dientes,dentifrico,hilo dental,enjuague"],
  ["🧽", 7, "estropajo,esponja,bayeta"],
  ["🧹", 7, "escoba,recogedor,fregona,mocho"],
  ["🗑️", 7, "bolsas de basura,bolsa de basura"],
  ["🛍️", 8, "bolsa$,bolsas$"],
  ["🪒", 7, "cuchilla,maquinilla"],
  ["🔋", 8, "pilas$,pila$"],
  ["💡", 8, "bombilla"],
  ["🕯️", 8, "vela$,velas$"],
  ["💐", 8, "flores,ramo de flores"],
  ["🐶", 8, "pienso,comida de perro,comida perro"],
  ["🐱", 8, "comida de gato,comida gato,arena de gato,arena gato,arena para gato"],
  ["👶", 7, "pañal"],
  ["🩹", 7, "tiritas,esparadrapo"],
  ["💊", 8, "paracetamol,ibuprofeno,medicamento"],
];

// Minúsculas y sin tildes, pero conservando la ñ (para que "pañales" no sea "pan…").
export const norm = s => String(s ?? "").toLowerCase().replace(/ñ/g, "\u0001")
  .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "ñ").trim();

const ENTRIES = DICT.flatMap(([emoji, cat, kws]) => kws.split(",").map(k => {
  const whole = k.endsWith("$");
  return { kw: norm(whole ? k.slice(0, -1) : k), whole, emoji, cat };
}));

const isLetter = c => /[a-z0-9ñ]/.test(c || "");
function hit(n, kw, whole) {
  let i = -1;
  while ((i = n.indexOf(kw, i + 1)) > -1) {
    if (!isLetter(n[i - 1]) && (!whole || !isLetter(n[i + kw.length]))) return true;
  }
  return false;
}

export function lookup(name) {
  const n = norm(name);
  let best = null;
  for (const e of ENTRIES) if ((!best || e.kw.length > best.kw.length) && hit(n, e.kw, e.whole)) best = e;
  return best;
}
export const emojiFor = name => lookup(name)?.emoji || "";
export const guessCat = name => lookup(name)?.cat ?? 8;

// "2 kg patatas" → {qty:"2 kg", name:"patatas"} · "huevos x12" → {qty:"12", name:"huevos"}
export function parse(txt) {
  const t = String(txt).trim().replace(/\s+/g, " ");
  let m = t.match(/^(\d+(?:[.,]\d+)?\s*(?:kg|g|gr|l|litros?|ml|ud|uds|unidades|paquetes?|botes?|latas?|docenas?|bolsas?|botellas?|cajas?|bandejas?|x)?)\s+(.+)$/i);
  if (m) return { qty: m[1], name: m[2] };
  m = t.match(/^(.+?)\s+x\s?(\d+(?:[.,]\d+)?)$/i);
  if (m) return { qty: m[2], name: m[1] };
  return { qty: "", name: t };
}

export const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
export const keyOf = name => norm(name).replace(/[^a-z0-9ñ]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "x";

// Sugerencias de arranque, solo mientras todavía no hay historial propio.
export const DEFAULTS = ["Leche", "Pan", "Huevos", "Tomates", "Plátanos", "Pollo", "Yogures", "Café", "Agua", "Papel higiénico"];
