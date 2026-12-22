// Contenedor de la imagen dentro del panel de vista previa
const CAJA = '[role="dialog"] [jsname="figiqf"]';

// Tamaño elegido en el popup (% del máximo)
let escala = 100;
chrome.storage.sync.get({ escala: 100 }, d => { escala = d.escala; programar(); });
chrome.storage.onChanged.addListener(c => {
  if (c.escala) { escala = c.escala.newValue; programar(); }
});

function poner(el, prop, valor) {
  // Solo escribe si cambió, para no disparar el observer en bucle
  if (el.style.getPropertyValue(prop) === valor &&
      el.style.getPropertyPriority(prop) === 'important') return;
  el.style.setProperty(prop, valor, 'important');
}

function liberar(el) {
  poner(el, 'height', 'auto');
  poner(el, 'max-height', 'none');
}

function ajustar(caja) {
  const imgs = [...caja.querySelectorAll('a img')].filter(
    img => img.naturalWidth && getComputedStyle(img).display !== 'none');
  if (!imgs.length || !caja.clientWidth) return; // panel oculto o cargando

  // Si conviven miniatura y original, usa la de mayor resolución
  const img = imgs.reduce((a, b) => (b.naturalWidth > a.naturalWidth ? b : a));

  // Google guarda el ancho real en max-width; no estiramos más que eso
  if (!img.dataset.anchoReal) {
    const m = img.getAttribute('style')?.match(/max-width:\s*([\d.]+)px/);
    img.dataset.anchoReal = m ? m[1] : img.naturalWidth;
  }
  const ancho = Math.round(
    Math.min(caja.clientWidth, Number(img.dataset.anchoReal)) * escala / 100);
  const alto = Math.round(ancho * img.naturalHeight / img.naturalWidth) + 'px';

  imgs.forEach(i => {
    poner(i, 'width', ancho + 'px');
    poner(i, 'height', alto);
    poner(i, 'max-width', '100%');
    poner(i, 'max-height', 'none');
    poner(i, 'object-fit', 'contain');
  });

  // Agranda todos los contenedores entre la imagen y la caja
  for (let el = img.parentElement; el && el !== caja; el = el.parentElement) {
    poner(el, 'height', alto);
    poner(el, 'max-height', 'none');
  }
  liberar(caja);
  if (caja.parentElement) liberar(caja.parentElement);
}

let pendiente = false;
function programar() {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    document.querySelectorAll(CAJA).forEach(ajustar);
  });
}

new MutationObserver(programar).observe(document.body, {
  subtree: true, childList: true, attributes: true,
  attributeFilter: ['src', 'style', 'class', 'aria-hidden']
});
document.addEventListener('load', programar, true); // cuando carga una imagen
window.addEventListener('resize', programar);
programar();
