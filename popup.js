const control = document.getElementById('escala');
const valor = document.getElementById('valor');
const mostrar = () => valor.textContent = control.value + '%';

chrome.storage.sync.get({ escala: 100 }, d => { control.value = d.escala; mostrar(); });

control.addEventListener('input', mostrar);
// Guarda al soltar (storage.sync limita las escrituras por minuto)
control.addEventListener('change', () =>
  chrome.storage.sync.set({ escala: Number(control.value) }));
