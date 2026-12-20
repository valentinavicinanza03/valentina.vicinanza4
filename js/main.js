/* =========================================================
   Vicinanzastudio® — script della pagina principale
   1. Header che cambia allo scroll
   2. Vale che segue il cursore (8 pose)
   3. "Vale risponde" sui bottoni dell'hero
   4. Filtri dei lavori
   5. Chi sono: personaggio / foto vera
   ========================================================= */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 2. Vale segue il cursore ---------- */
const hero = document.getElementById('hero');
const poses = [...document.querySelectorAll('#heroAvatar .pose')];
let current = poses.findIndex(p => p.classList.contains('is-active'));
let lastMove = 0;

function showPose(i) {
  i = Math.max(0, Math.min(poses.length - 1, i));
  if (i === current) return;
  poses[current].classList.remove('is-active');
  poses[i].classList.add('is-active');
  current = i;
}

// Il cursore a sinistra → pose 1, a destra → pose 8
hero.addEventListener('mousemove', e => {
  lastMove = Date.now();
  const x = e.clientX / window.innerWidth;
  showPose(Math.floor(x * poses.length));
});

// Se il mouse è fermo (o su telefono) Vale si muove da sola, avanti e indietro
if (!reduceMotion) {
  let step = 5, dir = 1;
  setInterval(() => {
    if (Date.now() - lastMove < 2500) return;
    step += dir;
    if (step >= poses.length - 1 || step <= 0) dir *= -1;
    showPose(step);
  }, 420);
}

/* ---------- 3. Vale risponde ---------- */
const replies = {
  idea: 'Raccontami la tua idea in due righe: cosa vorresti creare, per chi e per quando. Ti rispondo io.',
  lavori: 'Ottima scelta! Ti porto ai lavori qui sotto ↓',
  brief: 'Mandami un brief anche corto: obiettivo, pubblico e tempi. Il resto lo scopriamo insieme.',
  metodo: 'Osservo, sperimento, costruisco, rifinisco. Te lo racconto meglio nel Laboratorio ↓'
};
const replyText = document.getElementById('replyText');
document.querySelectorAll('.hero [data-reply]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.reply;
    replyText.style.opacity = 0;
    setTimeout(() => { replyText.textContent = replies[key]; replyText.style.opacity = 1; }, 180);
    if (key === 'lavori') document.getElementById('lavori').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    if (key === 'metodo') setTimeout(() => document.getElementById('laboratorio').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }), 900);
  });
});

/* ---------- 4. Filtri dei lavori ---------- */
const filterLines = {
  tutti: 'Questi sono i miei preferiti.',
  editoria: 'Testa Bassa: una rivista sul calcio, studiata dal nome ai colori.',
  comunicazione: 'Ghost & Tonic: il ghosting raccontato con ironia.',
  '3d': 'Qui modello in digitale: apri gli occhiali e girali come vuoi.',
  prodotto: 'Calore: cera e colore per rendere visibile il sole.',
  geometria: 'Ventaglio: Forex a scaglie, volume e luce.'
};
const filterButtons = document.querySelectorAll('[data-filter]');
const works = document.querySelectorAll('#works .work');
const filterLine = document.getElementById('filterLine');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filterButtons.forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on);
    });
    let visible = 0;
    works.forEach(work => {
      const show = f === 'tutti' || work.dataset.cat === f;
      work.hidden = !show;
      if (show) visible++;
    });
    // Griglia a 12 colonne: di norma ogni lavoro occupa 6 colonne (col-md-6);
    // Testa Bassa e l'unico lavoro rimasto dopo un filtro ne occupano 12.
    works.forEach(work => {
      const wide = work.dataset.cat === 'editoria' || (visible === 1 && !work.hidden);
      work.classList.toggle('col-md-6', !wide);
    });
    filterLine.textContent = filterLines[f];
  });
});

/* ---------- 5. Chi sono: personaggio / foto vera ---------- */
const portrait = document.getElementById('portraitImg');
const note = document.getElementById('portraitNote');
const notes = {
  vale: 'Io sono la versione virtuale. Quella vera è qui accanto.',
  real: 'Eccomi dal vivo. Stessa testa, stesse idee.'
};
document.querySelectorAll('[data-who]').forEach(btn => {
  btn.addEventListener('click', () => {
    const who = btn.dataset.who;
    document.querySelectorAll('[data-who]').forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on);
    });
    portrait.style.opacity = 0;
    setTimeout(() => {
      portrait.src = portrait.dataset[who];
      portrait.alt = who === 'vale' ? 'Vale, il personaggio di Valentina, che sorride' : 'Ritratto fotografico di Valentina Vicinanza';
      portrait.style.opacity = 1;
    }, 200);
    note.textContent = notes[who];
  });
});
