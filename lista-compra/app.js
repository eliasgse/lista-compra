import { firebaseConfig } from "./config.js";
import { CATS, DEFAULTS, parse, guessCat, emojiFor, norm, keyOf, cap } from "./emoji.js";

const FB = "https://www.gstatic.com/firebasejs/13.4.0/";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} }
};
const catOf = d => { const c = +d.cat; return Number.isInteger(c) && c >= 0 && c < CATS.length ? c : CATS.length - 1 };

let fs, db, itemsCol, freqRef, unsub = [];
let items = new Map(), freq = {}, editId = null, catTouched = false, lastUndo = null, toastT = null, meta = { fromCache: true, hasPendingWrites: false };

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

$("cat").innerHTML = CATS.map((c, i) => `<option value="${i}">${esc(c)}</option>`).join("");
$("cat").value = String(CATS.length - 1);

// ---------- Lista activa (código en la URL o guardado en el móvil) ----------
const qs = new URLSearchParams(location.search);
if (qs.get("l") && /^[A-Za-z0-9_-]{16,64}$/.test(qs.get("l"))) {
  store.set("listId", qs.get("l"));
  history.replaceState(null, "", location.pathname);
}
let L = store.get("listId");
const linkFor = id => `${location.origin}${location.pathname}?l=${id}`;
const newId = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, b => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-"[b & 63]).join("") + Date.now().toString(36) };
const extractId = t => (String(t).match(/[?&]l=([A-Za-z0-9_-]{16,64})/) || String(t).trim().match(/^([A-Za-z0-9_-]{16,64})$/) || [])[1];

// ---------- Interfaz ----------
function setSync(cls, text) { $("sync").className = cls; $("sync").querySelector("span").textContent = text }
function updateSync() {
  if (!navigator.onLine) setSync("bad", "Sin conexión");
  else if (meta.hasPendingWrites) setSync("", "Guardando…");
  else if (meta.fromCache) setSync("", "Conectando");
  else setSync("ok", "Sincronizada");
}
addEventListener("online", updateSync);
addEventListener("offline", updateSync);

function toast(msg, undo) {
  lastUndo = undo || null;
  $("tmsg").textContent = msg;
  $("undo").hidden = !undo;
  $("toast").classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => { $("toast").classList.remove("on"); lastUndo = null }, 5000);
}
const fail = e => toast(e?.code === "permission-denied" ? "Sin permiso para esta lista. Revisa las reglas de Firestore." : "No se pudo guardar. Se reintentará al recuperar la conexión.");

function render() {
  const all = [...items.entries()].map(([id, d]) => ({ id, ...d }));
  const todo = all.filter(x => !x.done), done = all.filter(x => x.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  $("count").textContent = !itemsCol ? "Cargando…" : all.length ? (todo.length ? `${todo.length} por comprar` : "Todo comprado") + (done.length ? ` · ${done.length} en el carro` : "") : "Lista vacía";
  const row = x => {
    const em = emojiFor(x.name);
    return `<li class="${x.done ? "done" : ""}" data-id="${esc(x.id)}">
    <button class="tick" data-a="tick" aria-label="${x.done ? "Desmarcar" : "Comprado"}: ${esc(x.name)}"><span></span></button>
    <button class="name" data-a="edit" aria-label="Editar ${esc(x.name)}"><span class="em">${em}</span>${esc(x.name)}${x.qty ? `<span class="qty">${esc(x.qty)}</span>` : ""}</button>
    <button class="del" data-a="del" aria-label="Borrar ${esc(x.name)}">×</button></li>`;
  };
  let h = "";
  if (!all.length) h = `<div class="empty"><b>No falta nada</b>Escribe arriba o toca un producto de los de siempre.</div>`;
  else if (!todo.length) h = `<div class="empty"><b>¡Todo en el carro!</b>Vacía los comprados cuando acabéis.</div>`;
  CATS.forEach((c, i) => {
    const g = todo.filter(x => catOf(x) === i).sort((a, b) => (a.ts || 0) - (b.ts || 0));
    if (g.length) h += `<section class="sec"><h2>${esc(c)}</h2><ul>${g.map(row).join("")}</ul></section>`;
  });
  if (done.length) h += `<div class="bought"><h2>En el carro</h2><button class="btn" data-a="clear">Vaciar comprados</button></div><ul>${done.map(row).join("")}</ul>`;
  $("list").innerHTML = h;
  renderChips();
}

// Accesos rápidos: lo que más añadís (con historial); si aún hay poco, se rellena con básicos.
function renderChips() {
  const pending = new Set([...items.values()].filter(d => !d.done).map(d => keyOf(d.name)));
  const typed = norm(parse($("q").value).name);
  let list = Object.entries(freq).filter(([, v]) => v && v.name && v.n > 0)
    .sort((a, b) => (b[1].n - a[1].n) || ((b[1].last || 0) - (a[1].last || 0)))
    .map(([k, v]) => ({ k, name: v.name, n: v.n }));
  if (list.length < 6) for (const d of DEFAULTS) if (!list.some(x => x.k === keyOf(d))) list.push({ k: keyOf(d), name: d, n: 0 });
  list = list.filter(x => !pending.has(x.k) && (!typed || norm(x.name).includes(typed))).slice(0, 14);
  $("chips").innerHTML = list.map(x => `<button type="button" data-q="${esc(x.name)}">${emojiFor(x.name) || "+"} ${esc(x.name)}${x.n > 1 ? `<small>×${x.n}</small>` : ""}</button>`).join("");
}

function previewEmoji() {
  const name = parse($("q").value).name, em = name ? emojiFor(name) : "";
  $("qe").textContent = em || "🛒";
  $("qe").classList.toggle("on", !!em);
  if (!catTouched) $("cat").value = String(name ? guessCat(name) : CATS.length - 1);
  renderChips();
}

// ---------- Escrituras ----------
function bumpFreq(name, cat) {
  fs.setDoc(freqRef, { c: { [keyOf(name)]: { n: fs.increment(1), name, cat, last: Date.now() } } }, { merge: true }).catch(() => {});
}
function addItem(txt, catOverride) {
  if (!itemsCol) return;
  const p = parse(txt);
  if (!p.name) return;
  const name = cap(p.name), cat = catOverride ?? guessCat(name), k = keyOf(name);
  if (editId) {
    const id = editId; cancelEdit();
    fs.updateDoc(fs.doc(itemsCol, id), { name, qty: p.qty, cat }).catch(fail);
    return;
  }
  const same = [...items.entries()].find(([, d]) => keyOf(d.name) === k);
  if (same && !same[1].done && !p.qty) { flash(same[0]); toast(`«${same[1].name}» ya está en la lista`); return }
  if (same && same[1].done) {
    fs.updateDoc(fs.doc(itemsCol, same[0]), { done: false, doneAt: 0, qty: p.qty || same[1].qty || "", ts: Date.now() }).catch(fail);
  } else if (same) {
    fs.updateDoc(fs.doc(itemsCol, same[0]), { qty: p.qty }).catch(fail);
  } else {
    fs.setDoc(fs.doc(itemsCol), { name, qty: p.qty, cat, done: false, doneAt: 0, ts: Date.now() }).catch(fail);
  }
  bumpFreq(name, cat);
}
function flash(id) {
  const li = document.querySelector(`li[data-id="${CSS.escape(id)}"]`);
  if (li) { li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); li.scrollIntoView({ block: "center", behavior: "smooth" }) }
}
function cancelEdit() {
  editId = null; catTouched = false; $("q").value = ""; $("add").textContent = "Añadir"; $("editing").hidden = true; previewEmoji();
}

$("f").addEventListener("submit", e => {
  e.preventDefault();
  const v = $("q").value;
  if (!v.trim()) return;
  const cat = catTouched ? +$("cat").value : null;
  if (!editId) { $("q").value = ""; catTouched = false }
  addItem(v, cat);
  previewEmoji();
  $("q").focus();
});
$("q").addEventListener("input", previewEmoji);
$("cat").addEventListener("change", () => { catTouched = true });
$("cancelEdit").addEventListener("click", cancelEdit);
$("chips").addEventListener("click", e => {
  const b = e.target.closest("button[data-q]");
  if (!b) return;
  addItem(b.dataset.q, null);
  if ($("q").value && !editId) { $("q").value = ""; previewEmoji() }
});

$("list").addEventListener("click", e => {
  const b = e.target.closest("[data-a]");
  if (!b || !itemsCol) return;
  const a = b.dataset.a;
  if (a === "clear") {
    const gone = [...items.entries()].filter(([, d]) => d.done);
    gone.forEach(([id]) => fs.deleteDoc(fs.doc(itemsCol, id)).catch(fail));
    toast(`${gone.length} ${gone.length === 1 ? "producto quitado" : "productos quitados"}`, () => gone.forEach(([id, d]) => fs.setDoc(fs.doc(itemsCol, id), { ...d }).catch(fail)));
    return;
  }
  const id = b.closest("li").dataset.id, d = items.get(id);
  if (!d) return;
  if (a === "tick") {
    fs.updateDoc(fs.doc(itemsCol, id), d.done ? { done: false, doneAt: 0 } : { done: true, doneAt: Date.now() }).catch(fail);
  } else if (a === "del") {
    const copy = { ...d };
    fs.deleteDoc(fs.doc(itemsCol, id)).catch(fail);
    toast(`«${d.name}» borrado`, () => fs.setDoc(fs.doc(itemsCol, id), copy).catch(fail));
  } else if (a === "edit") {
    editId = id; catTouched = true;
    $("q").value = (d.qty ? d.qty + " " : "") + d.name;
    $("cat").value = String(catOf(d));
    $("add").textContent = "Guardar"; $("editing").hidden = false;
    previewEmoji(); $("q").focus(); scrollTo({ top: 0 });
  }
});
$("undo").addEventListener("click", () => { const u = lastUndo; lastUndo = null; $("toast").classList.remove("on"); if (u) u() });

// ---------- Compartir ----------
$("menuBtn").addEventListener("click", () => { $("code").textContent = L; $("sheet").hidden = false });
$("closeSheet").addEventListener("click", () => { $("sheet").hidden = true });
$("sheet").addEventListener("click", e => { if (e.target.id === "sheet") $("sheet").hidden = true });
$("share").addEventListener("click", async () => {
  const url = linkFor(L);
  if (navigator.share) { try { await navigator.share({ title: "Lista de la Compra", text: "Nuestra lista de la compra:", url }); return } catch (e) { if (e.name === "AbortError") return } }
  copyLink();
});
async function copyLink() {
  try { await navigator.clipboard.writeText(linkFor(L)); toast("Enlace copiado") } catch { toast("No se pudo copiar: usa el código de arriba") }
}
$("copy").addEventListener("click", copyLink);
$("leave").addEventListener("click", () => {
  $("sheet").hidden = true;
  unsub.forEach(u => u()); unsub = [];
  items = new Map(); freq = {}; itemsCol = null;
  store.set("listId", null); L = null;
  showWelcome();
});
$("create").addEventListener("click", () => { L = newId(); store.set("listId", L); openList(); $("code").textContent = L; $("sheet").hidden = false });
$("join").addEventListener("click", () => {
  const id = extractId($("joinIn").value);
  if (!id) { toast("Ese enlace o código no es válido"); return }
  L = id; store.set("listId", L); $("joinIn").value = ""; openList();
});

function showWelcome() {
  $("welcome").hidden = false; $("f").hidden = true; $("menuBtn").hidden = true;
  $("list").innerHTML = ""; $("chips").innerHTML = ""; $("count").textContent = "Elige o crea una lista";
}

// ---------- Firebase ----------
let ready = false;
function openList() {
  $("welcome").hidden = true; $("f").hidden = false; $("menuBtn").hidden = false;
  render();
  if (!ready) return; // se abrirá al terminar de iniciar sesión
  itemsCol = fs.collection(db, "lists", L, "items");
  freqRef = fs.doc(db, "lists", L, "meta", "freq");
  $("add").disabled = false;
  const timer = setTimeout(() => { if (meta.fromCache) { setSync("bad", "Sin conexión"); if (!items.size) $("count").textContent = "Esperando conexión…" } }, 10000);
  unsub.push(fs.onSnapshot(itemsCol, { includeMetadataChanges: true }, snap => {
    items = new Map(snap.docs.map(d => [d.id, d.data()]));
    meta = snap.metadata;
    if (!meta.fromCache) clearTimeout(timer);
    updateSync(); render();
  }, err => { clearTimeout(timer); setSync("bad", "Error"); toast(err.code === "permission-denied" ? "Sin permiso: revisa las reglas de Firestore" : "No se pudo cargar la lista") }));
  unsub.push(fs.onSnapshot(freqRef, snap => { freq = snap.data()?.c || {}; renderChips() }, () => {}));
}

(async () => {
  if (!firebaseConfig?.apiKey) { $("setup").hidden = false; setSync("bad", "Sin configurar"); $("count").textContent = "Falta configurar"; return }
  if (L) openList(); else showWelcome();
  try {
    const [{ initializeApp }, auth, firestore] = await Promise.all([
      import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]);
    fs = firestore;
    const app = initializeApp(firebaseConfig);
    try { db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) }) }
    catch { db = fs.getFirestore(app) }
    const a = auth.getAuth(app);
    auth.onAuthStateChanged(a, user => {
      if (!user) { auth.signInAnonymously(a).catch(() => { setSync("bad", "Sin conexión"); $("count").textContent = "La primera vez necesitas conexión" }); return }
      if (ready) return;
      ready = true;
      if (L) openList(); else setSync("ok", "Conectada");
    });
  } catch (e) {
    setSync("bad", "Sin conexión");
    $("count").textContent = "La primera vez necesitas conexión";
  }
})();
