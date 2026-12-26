/* Pregunta previa de cada galería. Va antes de </body> en los 8 archivos galeria-*.html */
(() => {
  const galerias = {
    'azucares': ['Lo último dulce que comiste, ¿tenía una historia?', ['Sí, sé quién lo hizo', 'Venía en un paquete', 'No lo había pensado']],
    'edulcorantes': ['¿Qué se toma en tu casa cuando hay sed?', ['Agua', 'Algo preparado en casa', 'Algo de botella o sobre']],
    'grasas-sat': ['En tu última comida, ¿quién cocinó?', ['Yo', 'Alguien que conozco', 'No sé quién']],
    'cafeina': ['Cuando estás cansado, ¿qué hacés primero?', ['Tomo café, mate o energizante', 'Paro un rato', 'Sigo de largo']],
    'grasas-tot': ['¿Cuánto tiempo llevó tu última comida?', ['Menos de 10 minutos', 'Cerca de media hora', 'Más de una hora']],
    'sodio': ['¿Sabés de dónde vino lo que comiste hoy?', ['De cerca', 'De lejos', 'No tengo idea']],
    'calorias': ['¿Cuándo cosechaste o viste cosechar algo?', ['Esta semana', 'Hace años', 'Nunca']],
    'real': ['¿Cómo fue tu última comida?', ['En la mesa, con alguien', 'En la mesa, a solas', 'Frente a una pantalla']]
  };

  const id = location.pathname.match(/galeria-([a-z-]+?)(\.html)?$/)?.[1];
  if (!galerias[id]) return;
  const [pregunta, opciones] = galerias[id];

  const estilo = document.createElement('style');
  estilo.textContent = `
    #pregunta { position: fixed; inset: 0; margin: 0; width: 100%; height: 100%;
      max-width: none; max-height: none; border: 0; background: #0d0a08; color: #fff;
      padding: 2rem 1.2rem; text-align: center; font-family: 'Helvetica Neue', Arial, sans-serif; }
    #pregunta[open] { display: flex; flex-direction: column; justify-content: center; align-items: center; }
    #pregunta h2 { font: italic 400 clamp(1.8rem, 6vw, 3rem)/1.2 'Instrument Serif', Georgia, serif;
      max-width: 18ch; margin: 0 0 2rem; }
    #pregunta button { width: min(340px, 100%); margin-top: .7rem; padding: .9rem;
      background: transparent; color: #fff; border: 1.5px solid #fff; font: inherit; cursor: pointer; }
    #pregunta button:hover, #pregunta button:focus-visible { background: #fff; color: #000; }`;
  document.head.appendChild(estilo);

  const dialogo = document.createElement('dialog');
  dialogo.id = 'pregunta';
  dialogo.setAttribute('aria-labelledby', 'pregunta-titulo');
  dialogo.innerHTML = `<h2 id="pregunta-titulo">${pregunta}</h2>` +
    opciones.map(o => `<button type="button">${o}</button>`).join('');
  document.body.appendChild(dialogo);

  dialogo.addEventListener('click', e => {
    const boton = e.target.closest('button');
    if (!boton) return;
    if (boton.dataset.seguir) return dialogo.close();
    dialogo.innerHTML = `<h2 id="pregunta-titulo">Guardá esa respuesta. Volvé a pensarla al terminar.</h2>
      <button type="button" data-seguir="1">Ver la galería</button>`;
    dialogo.querySelector('button').focus();
  });
  dialogo.showModal();
})();
