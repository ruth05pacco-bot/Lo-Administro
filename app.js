import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDqza2Apd352nEcsQOpVzcJe11LrxmauRQ",
  authDomain: "lo-administro.firebaseapp.com",
  projectId: "lo-administro",
  storageBucket: "lo-administro.firebasestorage.app",
  messagingSenderId: "497182758260",
  appId: "1:497182758260:web:412fc2747c16d5cc6a8821",
  measurementId: "G-LM8KMN21VM"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const $ = id => document.getElementById(id);
const money = n => 'S/ ' + Number(n || 0).toFixed(2);
let products = [], sales = [], expenses = [], loans = [], categories = [], movements = [], currentUser = null, demoMode = false, editingCategoryId = null, editingProductId = null;
const collections = ["products", "sales", "expenses", "loans", "categories", "movements"];

// PACORA: idioma independiente por usuario y disponible también en modo demostración.
const languageNames = {es:'Español', en:'English', pt:'Português', fr:'Français', it:'Italiano'};
const languageFlags = {es:'🇵🇪', en:'🇺🇸', pt:'🇧🇷', fr:'🇫🇷', it:'🇮🇹'};
const translations = {
 en:{'Inicio':'Home','Catálogo':'Catalog','Inventario':'Inventory','Ventas':'Sales','Gastos':'Expenses','Préstamos':'Loans','Calculadora':'Calculator','Configuración':'Settings','Tu negocio bajo control.':'Your business under control.','¡Hola, emprendedor!':'Hello, entrepreneur!','Aquí tienes el resumen de la actividad de tu negocio.':'Here is your business activity overview.','PANEL PRINCIPAL':'MAIN DASHBOARD','GESTIÓN DIARIA':'DAILY MANAGEMENT','Accesos rápidos':'Quick actions','Las tareas más habituales de tu negocio, a un solo toque.':'Your most common business tasks, one tap away.','Agregar producto':'Add product','Actualizar inventario':'Update inventory','Registrar venta':'Record sale','Guardar una operación':'Save a transaction','Registrar gasto':'Record expense','Controlar egresos':'Track expenses','Prestar producto':'Lend product','Controlar devoluciones':'Track returns','Últimos movimientos':'Recent activity','Un vistazo a las operaciones recientes.':'A look at recent transactions.','ACTIVIDAD':'ACTIVITY','Catálogo de categorías':'Category catalog','Agrupa tus productos para encontrarlos más rápido.':'Group products to find them faster.','PERSONALIZABLE':'CUSTOMIZABLE','Crear mi categoría':'Create my category','Nombre de la categoría':'Category name','Elige un icono':'Choose an icon','Inventario de productos':'Product inventory','Todo el control de tus productos en un solo lugar.':'All your product control in one place.','Productos':'Products','Unidades totales':'Total units','Stock bajo':'Low stock','Buscar por nombre o código':'Search by name or code','Filtrar por categoría':'Filter by category','Registrar una venta':'Record a sale','Selecciona un producto y registra la cantidad vendida.':'Select a product and enter the quantity sold.','Buscar y seleccionar producto':'Find and select a product','Cantidad':'Quantity','Precio unitario (S/)':'Unit price (S/)','Guardar venta':'Save sale','Registrar un gasto':'Record an expense','Anota los gastos para conocer el resultado real del negocio.':'Record expenses to understand your business results.','Descripción':'Description','Monto (S/)':'Amount (S/)','Guardar gasto':'Save expense','Control de préstamos':'Loan tracking','Registra quién recibe tus productos y cuándo debe devolverlos.':'Record who receives your products and when they must return them.','Persona que lo recibe':'Recipient','Fecha prevista de devolución':'Expected return date','Registrar préstamo':'Record loan','Registrar devolución':'Record return','Cantidad devuelta':'Returned quantity','Estado del producto':'Product condition','Bueno':'Good','Dañado':'Damaged','Guardar devolución':'Save return','Calculadora de precios':'Price calculator','Costo total por unidad (S/)':'Total cost per unit (S/)','Margen de ganancia deseado (%)':'Desired profit margin (%)','Calcular precio':'Calculate price','Configuración':'Settings','PERSONALIZA PACORA':'CUSTOMIZE PACORA','Idioma de la aplicación':'App language','Adapta la aplicación a tu idioma.':'Set the app to your language.','Tu elección se recordará automáticamente en este dispositivo o en tu cuenta.':'Your choice will be remembered on this device or in your account.','Salir':'Sign out','Modo demostración':'Demo mode','Explorar demostración':'Explore demo','Iniciar sesión con Google':'Sign in with Google','Bienvenido':'Welcome','Explora la aplicación primero. Si quieres guardar tus propios registros, inicia sesión con Google.':'Explore the app first. To save your own records, sign in with Google.','Tus registros estarán asociados a tu cuenta.':'Your records will be linked to your account.'},
 pt:{'Inicio':'Início','Catálogo':'Catálogo','Inventario':'Estoque','Ventas':'Vendas','Gastos':'Despesas','Préstamos':'Empréstimos','Calculadora':'Calculadora','Configuración':'Configurações','Tu negocio bajo control.':'Seu negócio sob controle.','¡Hola, emprendedor!':'Olá, empreendedor!','Aquí tienes el resumen de la actividad de tu negocio.':'Aqui está o resumo da atividade do seu negócio.','PANEL PRINCIPAL':'PAINEL PRINCIPAL','Accesos rápidos':'Acessos rápidos','Agregar producto':'Adicionar produto','Registrar venta':'Registrar venda','Registrar gasto':'Registrar despesa','Prestar producto':'Emprestar produto','Últimos movimientos':'Movimentações recentes','Catálogo de categorías':'Catálogo de categorias','Crear mi categoría':'Criar minha categoria','Nombre de la categoría':'Nome da categoria','Inventario de productos':'Estoque de produtos','Productos':'Produtos','Unidades totales':'Unidades totais','Stock bajo':'Estoque baixo','Registrar una venta':'Registrar uma venda','Selecciona un producto y registra la cantidad vendida.':'Selecione um produto e informe a quantidade vendida.','Guardar venta':'Salvar venda','Registrar un gasto':'Registrar uma despesa','Guardar gasto':'Salvar despesa','Control de préstamos':'Controle de empréstimos','Registrar préstamo':'Registrar empréstimo','Registrar devolución':'Registrar devolução','Guardar devolución':'Salvar devolução','Calculadora de precios':'Calculadora de preços','Calcular precio':'Calcular preço','Configuración':'Configurações','Idioma de la aplicación':'Idioma do aplicativo','Adapta la aplicación a tu idioma.':'Adapte o aplicativo ao seu idioma.','Salir':'Sair','Modo demostración':'Modo de demonstração','Bienvenido':'Bem-vindo','Explora la aplicación primero. Si quieres guardar tus propios registros, inicia sesión con Google.':'Explore o aplicativo primeiro. Para salvar seus registros, entre com o Google.','Tus registros estarán asociados a tu cuenta.':'Seus registros ficarão associados à sua conta.'},
 fr:{'Inicio':'Accueil','Catálogo':'Catalogue','Inventario':'Stock','Ventas':'Ventes','Gastos':'Dépenses','Préstamos':'Prêts','Calculadora':'Calculatrice','Configuración':'Paramètres','Tu negocio bajo control.':'Votre activité sous contrôle.','¡Hola, emprendedor!':'Bonjour, entrepreneur !','Accesos rápidos':'Accès rapides','Agregar producto':'Ajouter un produit','Registrar venta':'Enregistrer une vente','Registrar gasto':'Enregistrer une dépense','Últimos movimientos':'Activité récente','Catálogo de categorías':'Catalogue de catégories','Crear mi categoría':'Créer ma catégorie','Nombre de la categoría':'Nom de la catégorie','Inventario de productos':'Stock des produits','Productos':'Produits','Unidades totales':'Unités totales','Stock bajo':'Stock faible','Registrar una venta':'Enregistrer une vente','Guardar venta':'Enregistrer la vente','Registrar un gasto':'Enregistrer une dépense','Guardar gasto':'Enregistrer la dépense','Control de préstamos':'Suivi des prêts','Registrar préstamo':'Enregistrer un prêt','Registrar devolución':'Enregistrer un retour','Guardar devolución':'Enregistrer le retour','Calculadora de precios':'Calculateur de prix','Calcular precio':'Calculer le prix','Idioma de la aplicación':'Langue de l’application','Configuración':'Paramètres','Salir':'Déconnexion','Modo demostración':'Mode démo','Bienvenido':'Bienvenue','Explora la aplicación primero. Si quieres guardar tus propios registros, inicia sesión con Google.':'Découvrez d’abord l’application. Pour enregistrer vos données, connectez-vous avec Google.','Tus registros estarán asociados a tu cuenta.':'Vos données seront associées à votre compte.'},
 it:{'Inicio':'Home','Catálogo':'Catalogo','Inventario':'Magazzino','Ventas':'Vendite','Gastos':'Spese','Préstamos':'Prestiti','Calculadora':'Calcolatrice','Configuración':'Impostazioni','Tu negocio bajo control.':'La tua attività sotto controllo.','¡Hola, emprendedor!':'Ciao, imprenditore!','Accesos rápidos':'Accessi rapidi','Agregar producto':'Aggiungi prodotto','Registrar venta':'Registra vendita','Registrar gasto':'Registra spesa','Últimos movimientos':'Attività recenti','Catálogo de categorías':'Catalogo categorie','Crear mi categoría':'Crea la mia categoria','Nombre de la categoría':'Nome categoria','Inventario de productos':'Inventario prodotti','Productos':'Prodotti','Unidades totales':'Unità totali','Stock bajo':'Scorte basse','Registrar una venta':'Registra una vendita','Guardar venta':'Salva vendita','Registrar un gasto':'Registra una spesa','Guardar gasto':'Salva spesa','Control de préstamos':'Gestione prestiti','Registrar préstamo':'Registra prestito','Registrar devolución':'Registra restituzione','Guardar devolución':'Salva restituzione','Calculadora de precios':'Calcolatore prezzi','Calcular precio':'Calcola prezzo','Idioma de la aplicación':'Lingua dell’applicazione','Configuración':'Impostazioni','Salir':'Esci','Modo demostración':'Modalità demo','Bienvenido':'Benvenuto','Explora la aplicación primero. Si quieres guardar tus propios registros, inicia sesión con Google.':'Esplora prima l’app. Per salvare i tuoi dati, accedi con Google.','Tus registros estarán asociados a tu cuenta.':'I tuoi dati saranno associati al tuo account.'}
};
const originalTextNodes = new WeakMap();
function applyLanguage(lang) {
  const dict = translations[lang] || {};
  document.documentElement.lang = lang;
  document.title = 'PACORA';
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode(node){ return node.parentElement?.closest('script,style,option,select') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }});
  let node;
  while ((node = walker.nextNode())) {
    if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
    const original = originalTextNodes.get(node);
    let translated = original;
    for (const [from,to] of Object.entries(dict)) translated = translated.split(from).join(to);
    if (node.nodeValue !== translated) node.nodeValue = translated;
  }
  const select = $('languageSelect');
  if (select && select.value !== lang) select.value = lang;
  const status = $('languageSaveStatus');
  if (status) status.textContent = lang==='es' ? 'Tu elección se recordará automáticamente en este dispositivo o en tu cuenta.' : ({en:'Your choice will be remembered automatically on this device or in your account.',pt:'Sua escolha será lembrada automaticamente neste dispositivo ou na sua conta.',fr:'Votre choix sera mémorisé automatiquement sur cet appareil ou dans votre compte.',it:'La tua scelta verrà ricordata automaticamente su questo dispositivo o nel tuo account.'}[lang]);
}
let currentLanguage = localStorage.getItem('pacora-language') || 'es';
async function saveLanguagePreference(lang) {
  currentLanguage = languageNames[lang] ? lang : 'es';
  localStorage.setItem('pacora-language', currentLanguage);
  applyLanguage(currentLanguage);
  if (currentUser && !demoMode) {
    try { await setDoc(doc(db, 'users', currentUser.uid, 'settings', 'preferences'), {language: currentLanguage}, {merge:true}); }
    catch (error) { console.error('No se pudo guardar el idioma en la cuenta:', error); }
  }
}
$('languageSelect')?.addEventListener('change', e => saveLanguagePreference(e.target.value));
$('languageSelectTop')?.addEventListener('change', e => saveLanguagePreference(e.target.value));
async function loadLanguagePreference(user) {
  let lang = localStorage.getItem('pacora-language') || 'es';
  try {
    const snap = await getDoc(doc(db, 'users', user.uid, 'settings', 'preferences'));
    if (snap.exists() && languageNames[snap.data().language]) lang = snap.data().language;
  } catch (error) { console.warn('Se usará el idioma guardado en este dispositivo.', error); }
  currentLanguage = lang;
  localStorage.setItem('pacora-language', lang);
  applyLanguage(lang);
}

const defaultCategories = [
  {id:"cat-belleza", name:"Belleza y cosméticos", icon:"✨", isDefault:true},
  {id:"cat-ropa", name:"Ropa y accesorios", icon:"👕", isDefault:true},
  {id:"cat-alimentos", name:"Alimentos y bebidas", icon:"🍎", isDefault:true},
  {id:"cat-tecnologia", name:"Tecnología", icon:"📱", isDefault:true},
  {id:"cat-hogar", name:"Hogar", icon:"🏠", isDefault:true},
  {id:"cat-juguetes", name:"Juguetes", icon:"🧸", isDefault:true},
  {id:"cat-cuidado", name:"Salud y cuidado personal", icon:"🧴", isDefault:true},
  {id:"cat-otros", name:"Otros", icon:"📦", isDefault:true}
];
const message = (text, isError = true) => {
  $("authMessage").textContent = text;
  $("authMessage").classList.toggle("error", isError);
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function userCollection(name) {
  if (!currentUser) throw new Error("No hay una sesión activa.");
  return collection(db, "users", currentUser.uid, name);
}
async function loadCollection(name) {
  const snap = await getDocs(userCollection(name));
  return snap.docs.map(d => ({ ...d.data(), id: d.data().id ?? d.id }));
}
async function loadUserData() {
  const loaded = await Promise.all(collections.map(loadCollection));
  [products, sales, expenses, loans, categories, movements] = loaded;
  if (!categories.length) {
    categories = defaultCategories.map(c => ({...c}));
    await saveCollection("categories", categories);
  }
  let changedLegacyProducts = false;
  products.forEach(p => {
    if (!p.categoryId) {
      p.categoryId = "cat-otros";
      changedLegacyProducts = true;
    }
  });
  if (changedLegacyProducts) await saveCollection("products", products);
  render();
}
async function saveCollection(name, items) {
  await Promise.all(items.map(item => {
    const id = String(item.id);
    return setDoc(doc(db, "users", currentUser.uid, name, id), item);
  }));
}
async function persist() {
  if (demoMode && !currentUser) {
    render();
    return;
  }
  if (!currentUser) return;
  try {
    await Promise.all(collections.map(name => saveCollection(name, {
      products, sales, expenses, loans, categories, movements
    }[name])));
    render();
  } catch (error) {
    console.error(error);
    alert("No se pudieron guardar los cambios. Revisa tu conexión e inténtalo de nuevo. Tus datos en pantalla no se han borrado.");
  }
}
let currentAppTab = 'inicio';
function switchTab(n, options = {}) {
  const target = document.getElementById(n);
  if (!target || !target.classList.contains('view')) return;
  currentAppTab = n;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === n));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === n));
  // Mantener el historial del navegador para que Atrás/Adelante recorran las secciones.
  if (!options.fromHistory && history.state?.pacoraTab !== n) {
    history.pushState({ ...(history.state || {}), pacoraTab: n }, '', `#${n}`);
  }
}
if (!history.state?.pacoraTab) {
  history.replaceState({ ...(history.state || {}), pacoraTab: 'inicio' }, '', location.pathname + location.search + '#inicio');
}
window.addEventListener('popstate', event => {
  const tab = event.state?.pacoraTab;
  if (tab) switchTab(tab, { fromHistory: true });
});
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.go)));

function loanStatus(l) {
  if (l.returned >= l.qty) return 'Devuelto completamente';
  if (new Date(l.due + 'T23:59:59') < new Date()) return 'Vencido';
  if (l.returned > 0) return 'Devuelto parcialmente';
  return 'Pendiente';
}
function render() {
  const st = sales.reduce((a,s) => a + s.price * s.qty, 0);
  const cost = sales.reduce((a,s) => a + s.cost * s.qty, 0);
  const ex = expenses.reduce((a,e) => a + e.amount, 0);
  $('salesTotal').textContent = money(st);
  $('expensesTotal').textContent = money(ex);
  $('profitTotal').textContent = money(st - cost - ex);
  $('salesCount').textContent = sales.length + ' ventas';
  const q = ($('productSearch')?.value || '').trim().toLowerCase();
  const selectedCategory = $('categoryFilter')?.value || '';
  const categoryName = id => categories.find(c => String(c.id) === String(id))?.name || 'Sin categoría';
  const filtered = products.filter(p =>
    (p.name.toLowerCase().includes(q) || String(p.code).includes(q)) &&
    (!selectedCategory || String(p.categoryId || "cat-otros") === selectedCategory)
  );
  const totalUnits = products.reduce((sum,p)=>sum+(Number(p.stock)||0),0);
  const lowStock = products.filter(p=>(Number(p.stock)||0)<=3).length;
  if ($('inventoryProductCount')) $('inventoryProductCount').textContent = products.length;
  if ($('inventoryUnitCount')) $('inventoryUnitCount').textContent = totalUnits;
  if ($('inventoryLowCount')) $('inventoryLowCount').textContent = lowStock;
  $('productList').innerHTML = filtered.length ? filtered.map(p =>
    `<article class="item product-item" data-product-details="${esc(p.id)}" tabindex="0" role="button" aria-label="Ver detalles de ${esc(p.name)}"><div class="product-thumb">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.display='none';this.nextElementSibling.hidden=false"><span hidden>${esc(categories.find(c=>String(c.id)===String(p.categoryId))?.icon||'📦')}</span>` : `<span>${esc(categories.find(c=>String(c.id)===String(p.categoryId))?.icon||'📦')}</span>`}</div><div class="product-info"><strong>${esc(p.name)}</strong><small>${esc(categoryName(p.categoryId))} · Código: ${esc(p.code||'—')}</small><small class="product-stock-label">Stock: ${p.stock} · Costo ${money(p.cost)} · Venta ${money(p.price)}</small></div><span class="amount">${money(p.price-p.cost)} / ud.</span><button type="button" class="product-detail-button" data-product-details="${esc(p.id)}">Ver detalles</button><details class="product-menu"><summary aria-label="Más opciones" title="Más opciones">⋮</summary><div class="product-menu-options"><button type="button" data-product-edit="${esc(p.id)}">✎ Editar</button><button type="button" class="danger" data-product-delete="${esc(p.id)}">▢ Eliminar</button></div></details></article>`
  ).join('') : '<div class="empty">No se encontraron productos en esta categoría.</div>';
  const productCategory = $('productCategory');
  if (productCategory) {
    const previous = productCategory.value;
    productCategory.innerHTML = '<option value="">Selecciona una categoría</option>' + categories.map(c =>
      `<option value="${esc(c.id)}">${esc(c.icon || "📦")} ${esc(c.name)}</option>`
    ).join('');
    if (categories.some(c => String(c.id) === previous)) productCategory.value = previous;
  }
  const categoryFilter = $('categoryFilter');
  if (categoryFilter) {
    const previous = categoryFilter.value;
    categoryFilter.innerHTML = '<option value="">Todas las categorías</option>' + categories.map(c =>
      `<option value="${esc(c.id)}">${esc(c.name)}</option>`
    ).join('');
    if (categories.some(c => String(c.id) === previous)) categoryFilter.value = previous;
  }
  const categoryGrid = $('categoryGrid');
  if (categoryGrid) {
    categoryGrid.innerHTML = categories.map(c => {
      const count = products.filter(p => String(p.categoryId || "cat-otros") === String(c.id)).length;
      return `<div class="category-card"><button type="button" class="category-main" data-category-go="${esc(c.id)}"><span class="category-emoji">${esc(c.icon || "📦")}</span><span class="category-name">${esc(c.name)}</span><small>${count} ${count === 1 ? "producto" : "productos"}</small></button><div class="category-actions"><button type="button" class="category-action" data-category-edit="${esc(c.id)}">✎ Editar</button>${c.isDefault ? '' : `<button type="button" class="category-action danger" data-category-delete="${esc(c.id)}">Eliminar</button>`}</div></div>`;
    }).join('') || '<div class="empty">Todavía no hay categorías.</div>';
  }
  const opts = products.map(p => `<option value="${p.id}">${esc(p.name)} · Código ${esc(p.code)} · Stock ${p.stock}</option>`).join('');
  $('saleProduct').innerHTML = '<option value="">Selecciona un producto</option>' + opts;
  $('loanProduct').innerHTML = '<option value="">Selecciona un producto</option>' + opts;
  $('saleList').innerHTML = sales.slice().reverse().map(s =>
    `<div class="item"><div><strong>${esc(s.name)}</strong><small>Código ${esc(s.code)} · ${s.qty} × ${money(s.price)} · ${esc(s.date)}</small></div><span class="amount">${money(s.qty*s.price)}</span></div>`
  ).join('') || '<div class="empty">Aún no registras ventas.</div>';
  $('expenseList').innerHTML = expenses.slice().reverse().map(e =>
    `<div class="item"><div><strong>${esc(e.name)}</strong><small>${esc(e.date)}</small></div><span class="amount">${money(e.amount)}</span></div>`
  ).join('') || '<div class="empty">Aún no registras gastos.</div>';
  $('loanList').innerHTML = loans.slice().reverse().map(l => {
    const status = loanStatus(l), cls = status === 'Vencido' ? 'overdue' : status === 'Devuelto completamente' ? 'done' : '';
    return `<div class="item"><div><strong>${esc(l.product)} · ${esc(l.person)}</strong><small>Código ${esc(l.code)} · Prestado: ${l.qty} · Devuelto: ${l.returned} · Pendiente: ${l.qty-l.returned}<br>Devolución prevista: ${esc(l.due)}</small><span class="status ${cls}">${status}</span></div></div>`;
  }).join('') || '<div class="empty">Todavía no hay préstamos registrados.</div>';
  const open = loans.filter(l => l.returned < l.qty);
  $('returnLoan').innerHTML = '<option value="">Selecciona un préstamo pendiente</option>' + open.map(l =>
    `<option value="${l.id}">${esc(l.product)} · ${esc(l.person)} · faltan ${l.qty-l.returned}</option>`
  ).join('');
  const recent = [
    ...sales.map(s => ({label:'Venta: '+s.name, amount:s.qty*s.price, date:s.date})),
    ...expenses.map(e => ({label:'Gasto: '+e.name, amount:e.amount, date:e.date})),
    ...loans.map(l => ({label:'Préstamo: '+l.product+' a '+l.person, amount:null, date:l.date}))
  ].slice(-6).reverse();
  $('recentList').innerHTML = recent.length ? recent.map(r =>
    `<div class="item"><div><strong>${esc(r.label)}</strong><small>${esc(r.date)}</small></div>${r.amount===null?'<span class="status">Préstamo</span>':`<span class="amount">${money(r.amount)}</span>`}</div>`
  ).join('') : 'Todavía no tienes movimientos. Registra tu primera venta, gasto o préstamo.';
  // Aplicar idioma después de cada renderizado, sin observadores recursivos.
  if (typeof applyLanguage === 'function' && currentLanguage !== 'es') applyLanguage(currentLanguage);
}
$('productSearch').addEventListener('input', render);
function addMovement(product, type, qty, note='') {
  movements.push({id:Date.now()+Math.random(), productId:product.id, productName:product.name, code:product.code, type, qty:Number(qty)||0, note, date:new Date().toLocaleString('es-PE')});
}
let detailProductId = null;
function showProductDetails(p, tab='resumen') {
  detailProductId = String(p.id);
  $('productDetailModal').hidden = false;
  const category = categories.find(c => String(c.id) === String(p.categoryId));
  const cost = Number(p.cost)||0, price = Number(p.price)||0, stock = Number(p.stock)||0;
  const gain = price-cost, margin = price > 0 ? gain/price*100 : 0;
  const history = movements.filter(m => String(m.productId) === String(p.id)).slice().reverse();
  const options = Array.from({length:100},(_,i)=>i+1);
  const selected = Number(p.marginReference || 30);
  const image = p.image ? `<img class="detail-product-image" src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.display='none'">` : `<div class="detail-product-placeholder">${esc(category?.icon || '📦')}</div>`;
  $('productDetailContent').innerHTML = `
    <div class="detail-product-head">${image}<div><h3 id="productDetailTitle">${esc(p.name)}</h3><p class="detail-category">${esc(category?.icon||'📦')} ${esc(category?.name||'Sin categoría')} · Código ${esc(p.code||'—')}</p><span class="status ${stock<=3?'overdue':'done'}">${stock<=3?'Stock bajo':'Disponible'} · ${stock} unidades</span></div></div>
    <div class="detail-tabs"><button type="button" data-detail-tab="resumen" class="${tab==='resumen'?'active':''}">Resumen</button><button type="button" data-detail-tab="movimientos" class="${tab==='movimientos'?'active':''}">Movimientos (${history.length})</button><button type="button" data-detail-tab="detalles" class="${tab==='detalles'?'active':''}">Detalles</button></div>
    ${tab==='resumen'?`<div class="detail-metrics"><div><small>Existencias iniciales</small><strong>${Number(p.initialStock ?? stock)}</strong></div><div><small>Entradas</small><strong>${history.filter(m=>m.type.toLowerCase().includes('entrada')).reduce((a,m)=>a+m.qty,0)}</strong></div><div><small>Salidas</small><strong>${history.filter(m=>m.type.toLowerCase().includes('salida')||m.type==='Venta').reduce((a,m)=>a+m.qty,0)}</strong></div><div><small>Stock actual</small><strong>${stock}</strong></div></div><div class="detail-grid"><div><small>Costo unitario</small><strong>${money(cost)}</strong></div><div><small>Precio de venta</small><strong>${money(price)}</strong></div><div><small>Ganancia por unidad</small><strong>${money(gain)}</strong></div><div><small>Valor del stock al costo</small><strong>${money(stock*cost)}</strong></div></div><div class="margin-box"><b>Margen de ganancia real</b><strong>${margin.toFixed(2)}%</strong><small>Ganancia ÷ precio de venta × 100</small><label>Porcentaje de referencia<select id="marginReference">${options.map(v=>`<option value="${v}" ${v===selected?'selected':''}>${v}%</option>`).join('')}</select></label><p>Con tu margen actual estás ${margin>=selected?'en o por encima':'por debajo'} del objetivo de ${selected}%.</p></div><div class="detail-actions"><button class="primary" type="button" data-stock-action="Entrada">＋ Registrar entrada</button><button class="secondary" type="button" data-stock-action="Salida">− Registrar salida</button></div>`:''}
    ${tab==='movimientos'?`<div class="movement-list">${history.length?history.map(m=>`<div class="movement-row"><div><b>${esc(m.type)}</b><small>${esc(m.date)} · ${esc(m.note||'')}</small></div><strong class="${m.type.toLowerCase().includes('salida')||m.type==='Venta'?'negative':''}">${m.type.toLowerCase().includes('salida')||m.type==='Venta'?'-':'+'}${m.qty}</strong></div>`).join(''):'<p class="hint">Todavía no hay movimientos registrados para este producto.</p>'}</div>`:''}
    ${tab==='detalles'?`<div class="detail-grid"><div><small>Nombre</small><strong>${esc(p.name)}</strong></div><div><small>Código</small><strong>${esc(p.code||'—')}</strong></div><div><small>Categoría</small><strong>${esc(category?.name||'Sin categoría')}</strong></div><div><small>Costo total del stock</small><strong>${money(stock*cost)}</strong></div><div><small>Venta total potencial</small><strong>${money(stock*price)}</strong></div><div><small>Ganancia potencial del stock</small><strong>${money(stock*gain)}</strong></div></div>`:''}`;
}
$('productDetailContent').addEventListener('click', async e => {
  const tab=e.target.closest('[data-detail-tab]'); if(tab){const p=products.find(x=>String(x.id)===detailProductId); if(p)showProductDetails(p,tab.dataset.detailTab); return;}
  const action=e.target.closest('[data-stock-action]'); if(action){const p=products.find(x=>String(x.id)===detailProductId);if(!p)return;const qty=Number(prompt(action.dataset.stockAction==='Entrada'?'¿Cuántas unidades ingresan?':'¿Cuántas unidades salen?'));if(!Number.isInteger(qty)||qty<=0)return alert('Ingresa una cantidad entera mayor que cero.');if(action.dataset.stockAction==='Salida'&&qty>p.stock)return alert('No hay suficiente stock.');p.stock+=action.dataset.stockAction==='Entrada'?qty:-qty;addMovement(p,action.dataset.stockAction==='Entrada'?'Entrada':'Salida',qty,'Movimiento manual');await persist();showProductDetails(p);}
});
$('productDetailContent').addEventListener('change', async e=>{if(e.target.id==='marginReference'){const p=products.find(x=>String(x.id)===detailProductId);if(p){p.marginReference=Number(e.target.value);await persist();showProductDetails(p);}}});
$('productDetailClose').addEventListener('click', () => $('productDetailModal').hidden = true);
$('productDetailModal').addEventListener('click', e => { if (e.target === $('productDetailModal')) $('productDetailModal').hidden = true; });

$('productList').addEventListener('click', async e => {
  const keyTarget = e.target.closest('[data-product-details]');
  if (e.detail === 0 && keyTarget && !e.target.closest('.product-menu')) { const product=products.find(p=>String(p.id)===keyTarget.dataset.productDetails); if(product) showProductDetails(product); return; }
  const details = e.target.closest('[data-product-details]');
  if (details && !e.target.closest('.product-menu')) {
    const product = products.find(p => String(p.id) === details.dataset.productDetails);
    if (product) showProductDetails(product);
    return;
  }
  const edit = e.target.closest('[data-product-edit]');
  if (edit) {
    const product = products.find(p => String(p.id) === edit.dataset.productEdit);
    if (!product) return;
    editingProductId = String(product.id);
    $('productName').value = product.name || '';
    $('productCategory').value = product.categoryId || 'cat-otros';
    $('productCode').value = product.code || '';
    $('productCost').value = product.cost ?? 0;
    $('productPrice').value = product.price ?? 0;
    $('productStock').value = product.stock ?? 0; $('productImage').value = product.image || ''; 
    $('productFormTitle').textContent = 'Editar producto';
    $('productSubmit').textContent = 'Guardar cambios';
    $('productCancel').hidden = false;
    $('productForm').scrollIntoView({behavior:'smooth', block:'center'});
    return;
  }
  const remove = e.target.closest('[data-product-delete]');
  if (remove) {
    const product = products.find(p => String(p.id) === remove.dataset.productDelete);
    if (!product || !confirm(`¿Eliminar “${product.name}” del inventario?`)) return;
    products = products.filter(p => String(p.id) !== String(product.id));
    await persist();
  }
});
function resetProductEditor() {
  editingProductId = null;
  $('productForm').reset();
  $('productStock').value = 0; $('productImage').value='';
  $('productFormTitle').textContent = 'Agregar producto';
  $('productSubmit').textContent = 'Guardar producto';
  $('productCancel').hidden = true;
}
$('productCancel').addEventListener('click', resetProductEditor);
$('categoryFilter').addEventListener('change', render);
$('categoryGrid').addEventListener('click', async e => {
  const edit = e.target.closest('[data-category-edit]');
  if (edit) {
    const category = categories.find(c => String(c.id) === edit.dataset.categoryEdit);
    if (!category) return;
    editingCategoryId = String(category.id);
    $('categoryName').value = category.name;
    $('categoryIcon').value = category.icon || '📦';
    $('categoryFormTitle').textContent = 'Editar categoría';
    $('categorySubmit').textContent = 'Guardar cambios';
    $('categoryCancel').hidden = false;
    $('categoryName').focus();
    $('categoryForm').scrollIntoView({behavior:'smooth', block:'center'});
    return;
  }
  const remove = e.target.closest('[data-category-delete]');
  if (remove) {
    const category = categories.find(c => String(c.id) === remove.dataset.categoryDelete);
    if (!category) return;
    const used = products.filter(p => String(p.categoryId || 'cat-otros') === String(category.id)).length;
    if (used) return alert(`No puedes eliminar esta categoría porque tiene ${used} producto(s). Primero cambia esos productos a otra categoría.`);
    if (!confirm(`¿Eliminar la categoría “${category.name}”?`)) return;
    categories = categories.filter(c => String(c.id) !== String(category.id));
    await persist();
    return;
  }
  const card = e.target.closest('[data-category-go]');
  if (!card) return;
  $('categoryFilter').value = card.dataset.categoryGo;
  switchTab('productos');
  render();
});
function resetCategoryEditor() {
  editingCategoryId = null;
  $('categoryForm').reset();
  $('categoryFormTitle').textContent = 'Crear mi categoría';
  $('categorySubmit').textContent = '＋ Crear categoría';
  $('categoryCancel').hidden = true;
}
$('categoryCancel').addEventListener('click', resetCategoryEditor);

$('productForm').addEventListener('submit', async e => {
  e.preventDefault();
  const code = $('productCode').value.trim();
  if (!/^[0-9]+$/.test(code)) return alert('El código debe contener solo números.');
  if (products.some(p => String(p.code) === code && String(p.id) !== String(editingProductId))) return alert('Ese código ya existe en tu inventario. Elige otro.');
  const categoryId = $('productCategory').value;
  if (!categoryId || !categories.some(c => String(c.id) === categoryId)) return alert('Selecciona una categoría para el producto.');
  const values = {name:$('productName').value.trim(), code, categoryId, cost:+$('productCost').value, price:+$('productPrice').value, stock:+$('productStock').value, image:$('productImage').value.trim()};
  if (editingProductId) {
    const product = products.find(p => String(p.id) === String(editingProductId));
    if (!product) return resetProductEditor();
    Object.assign(product, values);
  } else {
    const newProduct = {id: Date.now(), ...values, initialStock:values.stock}; products.push(newProduct); if (newProduct.stock > 0) addMovement(newProduct, 'Entrada inicial', newProduct.stock, 'Existencias iniciales');
  }
  resetProductEditor(); await persist();
});
$('categoryForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('categoryName').value.trim();
  const normalized = name.toLocaleLowerCase('es');
  if (!name) return;
  if (categories.some(c => String(c.id) !== String(editingCategoryId) && c.name.trim().toLocaleLowerCase('es') === normalized)) {
    return alert('Ya existe una categoría con ese nombre.');
  }
  if (editingCategoryId) {
    const category = categories.find(c => String(c.id) === String(editingCategoryId));
    if (!category) return resetCategoryEditor();
    category.name = name;
    category.icon = $('categoryIcon').value || '📦';
  } else {
    categories.push({id:'cat-' + Date.now(), name, icon:$('categoryIcon').value || '📦', isDefault:false});
  }
  resetCategoryEditor();
  await persist();
  switchTab('catalogo');
});
$('saleProduct').addEventListener('change', () => {
  const p = products.find(x => x.id === +$('saleProduct').value);
  if (p) $('salePrice').value = p.price;
});
$('saleForm').addEventListener('submit', async e => {
  e.preventDefault();
  const p = products.find(x => x.id === +$('saleProduct').value), qty = +$('saleQty').value, price = +$('salePrice').value;
  if (!p) return alert('Selecciona un producto.');
  if (qty > p.stock) return alert('No hay suficiente stock disponible.');
  p.stock -= qty; addMovement(p, 'Venta', qty, 'Salida por venta');
  sales.push({id:Date.now(), name:p.name, code:p.code, qty, price, cost:p.cost, date:new Date().toLocaleDateString('es-PE')});
  e.target.reset(); $('saleQty').value = 1; await persist();
});
$('expenseForm').addEventListener('submit', async e => {
  e.preventDefault();
  expenses.push({id:Date.now(), name:$('expenseName').value.trim(), amount:+$('expenseAmount').value, date:new Date().toLocaleDateString('es-PE')});
  e.target.reset(); await persist();
});
$('loanForm').addEventListener('submit', async e => {
  e.preventDefault();
  const p = products.find(x => x.id === +$('loanProduct').value), qty = +$('loanQty').value, due = $('loanDue').value;
  if (!p) return alert('Selecciona un producto.');
  if (qty > p.stock) return alert('No hay suficiente stock disponible para prestar.');
  if (!due) return alert('Indica la fecha prevista de devolución.');
  p.stock -= qty; addMovement(p, 'Salida por préstamo', qty, 'Préstamo a '+$('loanPerson').value.trim());
  loans.push({id:Date.now(), product:p.name, code:p.code, productId:p.id, person:$('loanPerson').value.trim(), qty, returned:0, due, date:new Date().toLocaleDateString('es-PE'), returns:[]});
  e.target.reset(); $('loanQty').value = 1; await persist();
});
$('returnLoan').addEventListener('change', () => {
  const l = loans.find(x => x.id === +$('returnLoan').value);
  if (l) $('returnQty').max = l.qty - l.returned;
});
$('returnForm').addEventListener('submit', async e => {
  e.preventDefault();
  const l = loans.find(x => x.id === +$('returnLoan').value), qty = +$('returnQty').value, condition = $('returnCondition').value;
  if (!l) return alert('Selecciona un préstamo pendiente.');
  if (qty < 1 || qty > l.qty-l.returned) return alert('La cantidad supera lo que falta devolver.');
  l.returned += qty;
  l.returns = l.returns || [];
  l.returns.push({qty, condition, date:new Date().toLocaleDateString('es-PE')});
  if (condition === 'Bueno') { const p = products.find(x => x.id === l.productId); if (p) { p.stock += qty; addMovement(p, 'Entrada por devolución', qty, 'Devolución en buen estado'); } }
  e.target.reset(); $('returnQty').value = 1; await persist();
});
$('calculateBtn').addEventListener('click', () => {
  const c = +$('calcCost').value, m = +$('calcMargin').value;
  if (c <= 0 || m < 0 || m >= 100) { $('calcResult').textContent = 'Ingresa un costo mayor que cero y un margen entre 0 y 99%.'; return; }
  const p = c / (1-m/100);
  $('calcResult').innerHTML = `Precio sugerido: <strong>${money(p)}</strong><br>Ganancia por unidad: ${money(p-c)}<br>Margen sobre precio de venta: ${m}%`;
});

function showLanding() {
  demoMode = false;
  products = []; sales = []; expenses = []; loans = []; categories = []; movements = [];
  $('appShell').hidden = true;
  $('authScreen').hidden = false;
  $('userLabel').textContent = 'Mi negocio';
  $('signOut').textContent = 'Salir';
  message('', false);
}

function startDemo() {
  if (currentUser) return;
  demoMode = true;
  const today = new Date();
  const date = today.toLocaleDateString('es-PE');
  const dueDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3)
    .toISOString().slice(0, 10);
  categories = defaultCategories.map(c => ({...c}));
  products = [
    {id:9001, name:'Crema facial de muestra', code:'1001', categoryId:'cat-belleza', cost:20, price:32, stock:8},
    {id:9002, name:'Labial de muestra', code:'1002', categoryId:'cat-belleza', cost:8, price:15, stock:12},
    {id:9003, name:'Organizador de muestra', code:'1003', categoryId:'cat-hogar', cost:12, price:22, stock:5}
  ];
  movements = [];
  sales = [
    {id:9101, name:'Crema facial de muestra', code:'1001', qty:2, price:32, cost:20, date},
    {id:9102, name:'Labial de muestra', code:'1002', qty:1, price:15, cost:8, date}
  ];
  expenses = [{id:9201, name:'Ejemplo de empaque', amount:6, date}];
  loans = [{
    id:9301, product:'Organizador de muestra', code:'1003', productId:9003,
    person:'Cliente de ejemplo', qty:1, returned:0, due:dueDate, date, returns:[]
  }];
  $('authScreen').hidden = true;
  $('appShell').hidden = false;
  $('userLabel').textContent = 'Modo demostración';
  $('signOut').textContent = 'Iniciar sesión';
  $('today').textContent = new Intl.DateTimeFormat('es-PE', {dateStyle:'medium'}).format(today);
  if (!$('demoNotice')) {
    const notice = document.createElement('div');
    notice.id = 'demoNotice';
    notice.className = 'demo-notice';
    notice.textContent = 'Estás en modo demostración. Estos datos son ficticios y solo sirven para probar la aplicación; no se guardan en tu cuenta.';
    const mainContent = $('appShell').querySelector('main');
    if (mainContent) mainContent.insertBefore(notice, mainContent.firstChild);
  }
  render();
  applyLanguage(currentLanguage);
}

$('demoButton').addEventListener('click', startDemo);

async function loginWithGoogle() {
  const landingButton = $('googleSignIn');
  const headerButton = $('signOut');
  landingButton.disabled = true;
  headerButton.disabled = true;
  message('Abriendo Google…', false);
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    console.error('Error al iniciar sesión desde PACORA:', error);
    const wasDemo = demoMode && !currentUser;
    if (wasDemo) {
      showLanding();
    }
    const friendly = error.code === 'auth/unauthorized-domain'
      ? 'Este dominio aún no está autorizado en Firebase. Debemos agregar el dominio de GitHub Pages.'
      : error.code === 'auth/popup-closed-by-user'
      ? 'Se cerró la ventana de Google. Puedes intentarlo nuevamente.'
      : error.code === 'auth/popup-blocked'
      ? 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo otra vez.'
      : 'No se pudo iniciar sesión. Revisa tu conexión y vuelve a intentarlo.';
    message(friendly);
  } finally {
    landingButton.disabled = false;
    headerButton.disabled = false;
  }
}

$('googleSignIn').addEventListener('click', loginWithGoogle);
$('signOut').addEventListener('click', async () => {
  if (demoMode && !currentUser) {
    // Desde la demo, el botón superior debe iniciar Google directamente.
    await loginWithGoogle();
    return;
  }
  try { await signOut(auth); }
  catch (error) { console.error(error); alert('No se pudo cerrar la sesión.'); }
});

onAuthStateChanged(auth, async user => {
  currentUser = user;
  if (!user) {
    if (demoMode) return;
    showLanding();
    return;
  }
  demoMode = false;
  $('demoNotice')?.remove();
  $('authScreen').hidden = true;
  $('appShell').hidden = false;
  $('userLabel').textContent = user.displayName || user.email || 'Mi negocio';
  $('signOut').textContent = 'Salir';
  $('today').textContent = new Intl.DateTimeFormat('es-PE', {dateStyle:'medium'}).format(new Date());
  try { await loadLanguagePreference(user); await loadUserData(); applyLanguage(currentLanguage); }
  catch (error) {
    console.error(error);
    alert('No se pudieron cargar tus datos. Es posible que falten publicar las reglas de seguridad de Firestore.');
  }
});
// No usar MutationObserver aquí: applyLanguage modifica el DOM y podría provocar un ciclo infinito.
