/* Tarjeta de compromiso. Va antes de </body>, después del <script> principal. */
(() => {
  const opciones = [
    'Voy a poner la mesa, aunque sea para mí.',
    'Voy a comer una vez por día sin pantalla.',
    'Voy a cocinar una receta de mi familia.',
    'Voy a preguntar de dónde viene lo que como.'
  ];

  const estilo = document.createElement('style');
  estilo.textContent = `
    #compromiso { margin: auto; width: min(420px, 94vw); max-height: 94dvh; padding: 1.4rem;
      background: #17110c; color: #fff; border: 1px solid #C75D7B; text-align: center;
      font-family: 'Helvetica Neue', Arial, sans-serif; }
    #compromiso::backdrop { background: rgba(8,6,5,.9); }
    #compromiso h2 { font: italic 400 1.6rem 'Instrument Serif', serif; margin-bottom: 1rem; }
    #compromiso button, #compromiso input { width: 100%; margin-top: .5rem; padding: .7rem;
      background: transparent; color: #fff; border: 1px solid rgba(255,255,255,.4);
      font: inherit; font-size: .9rem; cursor: pointer; }
    #compromiso input { cursor: text; }
    #compromiso button[aria-pressed="true"] { background: #C75D7B; color: #000; border-color: #C75D7B; }
    #compromiso canvas { width: 62%; margin-top: 1rem; }
    .abrir-compromiso { margin: 0 auto 2rem; display: block; }`;
  document.head.appendChild(estilo);

  const dialogo = document.createElement('dialog');
  dialogo.id = 'compromiso';
  dialogo.setAttribute('aria-labelledby', 'compromiso-titulo');
  dialogo.innerHTML = `
    <h2 id="compromiso-titulo">¿Qué vas a recuperar en tu mesa?</h2>
    ${opciones.map(o => `<button type="button" class="opcion" aria-pressed="false">${o}</button>`).join('')}
    <input maxlength="90" placeholder="O escribí el tuyo" aria-label="Tu propio compromiso">
    <canvas width="1080" height="1350" hidden></canvas>
    <button type="button" id="compartir" hidden>Compartir mi tarjeta</button>
    <button type="button" id="cerrar">Cerrar</button>`;
  document.body.appendChild(dialogo);
  /* Evita que escribir una "R" mayúscula active el reinicio del sitio */
  dialogo.addEventListener('keydown', e => e.stopPropagation());

  const canvas = dialogo.querySelector('canvas');
  const compartir = dialogo.querySelector('#compartir');
  const campoTexto = dialogo.querySelector('input');

  async function dibujar(texto) {
    canvas.hidden = compartir.hidden = !texto;
    if (!texto) return;
    try {
      await Promise.all([
        document.fonts.load('italic 90px "Instrument Serif"'),
        document.fonts.load('700 60px "Archivo Narrow"')
      ]);
    } catch {}
    const x = canvas.getContext('2d');
    x.fillStyle = '#0d0a08';
    x.fillRect(0, 0, 1080, 1350);

    const octagono = (lado, color) => {
      const a = (1080 - lado) / 2, b = 90 + (1000 - lado) / 2, c = lado * .2929;
      x.beginPath();
      [[c,0],[lado-c,0],[lado,c],[lado,lado-c],[lado-c,lado],[c,lado],[0,lado-c],[0,c]]
        .forEach(([px, py]) => x.lineTo(a + px, b + py));
      x.fillStyle = color;
      x.fill();
    };
    octagono(1000, '#fff');
    octagono(964, '#C75D7B');

    x.fillStyle = '#000';
    x.textAlign = 'center';
    x.font = '700 58px "Archivo Narrow", sans-serif';
    x.fillText('MI COMPROMISO', 540, 300);

    x.font = 'italic 90px "Instrument Serif", serif';
    const lineas = [''];
    texto.split(/\s+/).forEach(p => {
      const i = lineas.length - 1;
      const prueba = (lineas[i] + ' ' + p).trim();
      if (x.measureText(prueba).width > 760 && lineas[i]) lineas.push(p);
      else lineas[i] = prueba;
    });
    lineas.forEach((l, i) => x.fillText(l, 540, 620 - (lineas.length - 1) * 52 + i * 104, 820));

    x.fillStyle = '#fff';
    x.font = '700 40px "Archivo Narrow", sans-serif';
    x.fillText('advertencias-web.vercel.app', 540, 1200);
    x.font = '30px Arial, sans-serif';
    x.fillText('Lic. en Nutrición Diego Albeira, MP CONUER 455', 540, 1265);
  }

  const botones = [...dialogo.querySelectorAll('.opcion')];
  const marcar = elegido => botones.forEach(b => b.setAttribute('aria-pressed', b === elegido));
  botones.forEach(b => b.onclick = () => {
    marcar(b);
    campoTexto.value = '';
    dibujar(b.textContent);
  });
  campoTexto.oninput = () => { marcar(); dibujar(campoTexto.value.trim()); };

  compartir.onclick = () => canvas.toBlob(async blob => {
    const archivo = new File([blob], 'mi-compromiso.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [archivo] })) {
      try { await navigator.share({ files: [archivo] }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = archivo.name;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
  });

  const abrir = () => {
    document.getElementById('modal-final')?.classList.remove('visible');
    document.body.style.overflow = '';
    if (!dialogo.open) dialogo.showModal();
  };
  dialogo.querySelector('#cerrar').onclick = () => dialogo.close();

  const boton = (padre, antes) => {
    if (!padre) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'modal-btn abrir-compromiso';
    b.textContent = 'Crear mi tarjeta';
    b.onclick = abrir;
    padre.insertBefore(b, antes);
  };
  const reiniciar = document.getElementById('modal-final-cerrar');
  boton(reiniciar?.parentElement, reiniciar);
  const pie = document.querySelector('.footer');
  boton(pie, pie?.querySelector('.footer-copyright'));

  /* Acceso directo para talleres: .../index.html#compromiso */
  if (location.hash === '#compromiso') abrir();
})();
