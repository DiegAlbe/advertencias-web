/* Mejoras de portada. Va después del <script> principal, antes de </body>. */
(() => {
  const campo = document.getElementById('campo');
  if (!campo) return;
  const caras = [...campo.querySelectorAll('.cara')];
  const contador = document.getElementById('contador');
  const hechas = caras.filter(c => c.classList.contains('visitada'));
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const preguntas = {
    'azucares': '¿Quién te enseñó a endulzar así?',
    'edulcorantes': '¿A qué sabe lo que se hace en casa?',
    'grasas-sat': '¿Qué manos hicieron lo que comés?',
    'cafeina': '¿Te falta café o te falta descanso?',
    'grasas-tot': '¿Cuánto tiempo se le dio?',
    'real': '¿Qué le falta a tu mesa?',
    'sodio': '¿De dónde viene lo que salás?',
    'calorias': '¿Cuándo viste crecer algo que comiste?'
  };

  const estilo = document.createElement('style');
  estilo.textContent = `
    @media (min-width: 701px) {
      .cara { opacity: .38; pointer-events: auto; }
      .cara.cara-central { opacity: .7; }
    }
    .cara-central .sello {
      background: conic-gradient(#C75D7B calc(var(--avance) * 1turn), #fff 0);
    }
    .cara-central .sello-interior { inset: 6%; }
    .cara.foco { opacity: 1 !important; }
    .cara.foco .orbita { filter: drop-shadow(0 0 18px var(--color)); }
    .pregunta {
      position: absolute; left: 0; right: 0; bottom: 1.2rem;
      grid-column: 1 / -1; padding: 0 1rem; text-align: center;
      font: italic clamp(1.15rem, 2.4vw, 1.7rem)/1.25 'Instrument Serif', serif;
      color: #fff; pointer-events: none;
    }
    .contador { display: flex; gap: 6px; align-items: center; }
    .contador.visible { opacity: .85; }
    .contador i { width: 9px; height: 9px; border-radius: 50%; border: 1px solid #fff; }
    .contador b { font-weight: 400; margin-right: 6px; }
    .modal-overlay { visibility: hidden; transition: opacity .35s, visibility .35s; }
    .modal-overlay.visible { visibility: visible; }
    @media (prefers-reduced-motion: no-preference) {
      .cara.nueva .sello, .cara.nueva .sello-rect { animation: recuperar 1.4s ease .3s both; }
    }
    @keyframes recuperar {
      0% { transform: rotateY(0) scale(1); }
      50% { transform: rotateY(90deg) scale(1.2); }
      100% { transform: rotateY(0) scale(1); }
    }`;
  document.head.appendChild(estilo);

  /* El centro se llena a medida que se recupera */
  campo.querySelector('.cara-central')?.style.setProperty('--avance', hechas.length / caras.length);

  /* Progreso visible desde el comienzo */
  contador.innerHTML = `<b>${hechas.length} de 8</b>` + caras.map((_, i) => {
    const c = hechas[i];
    return `<i style="${c ? `background:${c.style.getPropertyValue('--color')};border-color:transparent` : ''}"></i>`;
  }).join('');
  contador.classList.add('visible');

  /* Animación solo para lo recién recuperado */
  let vistas = [];
  try { vistas = JSON.parse(localStorage.getItem('animadas') || '[]'); } catch {}
  hechas.forEach(c => { if (!vistas.includes(c.dataset.id)) c.classList.add('nueva'); });
  try { localStorage.setItem('animadas', JSON.stringify(hechas.map(c => c.dataset.id))); } catch {}

  /* Una pregunta por sello */
  const linea = document.createElement('p');
  linea.className = 'pregunta';
  linea.textContent = preguntas.real;
  campo.appendChild(linea);

  const mostrar = c => { linea.textContent = preguntas[c.dataset.id]; };
  caras.forEach(c => {
    c.setAttribute('aria-description', preguntas[c.dataset.id]);
    c.addEventListener('mouseenter', () => mostrar(c));
    c.addEventListener('focus', () => mostrar(c));
  });

  /* En celular no hay hover: las preguntas rotan e iluminan su sello */
  if (matchMedia('(max-width: 700px)').matches && !reducido) {
    let i = 0;
    setInterval(() => {
      caras.forEach(c => c.classList.remove('foco'));
      const c = caras[i++ % caras.length];
      c.classList.add('foco');
      mostrar(c);
    }, 3500);
  }

  /* Al volver con el botón "atrás", actualizar el progreso */
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
