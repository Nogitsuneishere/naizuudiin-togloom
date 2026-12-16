const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');
const PORT = process.env.PORT || 3000;
const INDEX = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));

const DATA = {
  who: {
    mn: ["Чингис хаан","Хубилай хаан","Өгөдэй хаан","Мөнх хаан","Бөртэ үжин","Хасар","Занабазар","Д.Нацагдорж","Сүхбаатар","Богд хаан","Хөлөгү хаан","Гэсэр хаан","Модун шанью","Ц.Дамдинсүрэн","Б.Ринчен","Мандухай хатан","Сэцэн хаан","Морин хуурч","Хөөмийч","Бөх","Жамуха","Тоорил хан","Сүбээдэй","Жэбэ","Мухулай","Өэлүн эх","Бат хаан","Тулуй","Н.Түвшинбаяр"],
    fo: ["Илон Маск","Лионель Месси","Майкл Жексон","Альберт Эйнштейн","Леонардо да Винчи","Наполеон","Гарри Поттер","Пикачу","Спайдермэн","Шрек","Микки Маус","Криштиану Роналду","Билл Гейтс","Мерилин Монро","Тарзан","Супермэн","Шерлок Холмс","Мона Лиза","Дональд Дак","Бэтмэн","Золушка","Мбаппе","Тейлор Свифт","Гоку","Наруто","Бруно Марс","Йода","Моцарт","Мухаммед Али","Мария Кюри"]
  },
  where: {
    mn: ["Улаанбаатар","Хархорум","Хөвсгөл нуур","Гоби цөл","Тэрэлж","Сүхбаатарын талбай","Чингис хаан цогцолбор","Хустайн нуруу","Алтай таван богд","Богд хан уул","Эрдэнэ Зуу хийд","Гандан хийд","Дархан","Эрдэнэт","Чойбалсан","Ховд","Мөрөн","Орхоны хүрхрээ","Цагаан суврага","Дарьганга","Зайсан толгой","Хар хорин","Хэнтий нуруу","Баянзүрх уул","Тайхар чулуу","Цонжин болдог","Хөшөө цайдам","Улаан цутгалан","Тэрхийн цагаан нуур","Улиастай","Баян-Өлгий","Сайншанд","Замын-Үүд","Налайх","Багануур","Сэлэнгэ мөрөн","Говь Гурван сайхан"],
    fo: ["Парис","Токио","Нью-Йорк","Сөүл","Эйфелийн цамхаг","Хятадын их хэрэм","Египетийн пирамид","Дубай","Лондон","Антарктид","Сахарын цөл","Амазоны ой","Тайланд","Бали арал","Исланд","Венеци","Сидней","Москва","Эверестийн оргил","Диснейлэнд","Ниагарын хүрхрээ","Хонгконг","Бээжин","Берлин","Рим","Сингапур"]
  },
  what: {
    mn: ["Бууз","Хуушуур","Цуйван","Хорхог","Айраг","Сүүтэй цай","Аарц","Дээл","Монгол гутал","Малгай","Гэр","Тооно","Морин хуур","Шагай","Тэмээ","Хонь","Морь","Ямаа","Үхэр","Цасны ирвэс","Бүргэд","Тахь","Хурга","Борц","Өрөм","Ааруул","Хадаг","Уурга","Эмээл","Хазаар","Чоно","Хандгай","Аргаль","Зээр","Хулан","Тарвага","Булга"],
    fo: ["Алим","Гар утас","Дугуй","Нисэх онгоц","Нохой","Гитар","Телевиз","Шоколад","Пиано","Зөгий","Луу","Хөргөгч","Шүхэр","Дрон","Пицца","Бөмбөг","Нүдний шил","Гар цаг","Нар","Сар","Тэнгэрийн солонго","Хад чулуу","Ном","Хүрэм","Машин","Хөвөгч завь","Үнэг","Пингвин","Арслан"]
  }
};
function cleanLists(x) {
  if (!x || typeof x !== 'object') return DATA;
  const o = {};
  for (const c of ['who', 'where', 'what']) {
    o[c] = {};
    for (const g of ['mn', 'fo']) {
      const a = x[c] && x[c][g];
      const arr = Array.isArray(a) ? [...new Set(a.map(v => String(v).trim().slice(0, 40)).filter(Boolean))].slice(0, 300) : [];
      o[c][g] = arr.length ? arr : DATA[c][g];
    }
  }
  return o;
}
const DEFCATS = [['who', 'Хүмүүс'], ['where', 'Газар'], ['what', 'Юмс']].map(([c, n]) => ({ id: c, name: n, items: [...DATA[c].mn, ...DATA[c].fo] }));
function cleanTopics(x) {
  return Array.isArray(x) ? [...new Set(x.map(v => String(v).trim().slice(0, 40)).filter(Boolean))].slice(0, 300) : [];
}
function cleanCats(x) {
  if (!Array.isArray(x)) return [];
  return x.slice(0, 40).map(c => ({
    name: String((c && c.name) || '').trim().slice(0, 30) || 'Ангилал',
    items: [...new Set((Array.isArray(c && c.items) ? c.items : []).map(v => String(v).trim().slice(0, 40)).filter(Boolean))].slice(0, 300)
  })).filter(c => c.items.length);
}
const TOP = ["Бууз","Пицца","Монгол гэр","Хөл бөмбөг","Шатар","Зуны амралт","Цасан хүн","Хонь","Хотын автобус","Кофе","Кино театр","Дугуй","Хуримын ёслол","Тэнгис","Сургууль","Самбар","Шоколад","Гар утас","Наадам","Цэцэрлэгт хүрээлэн"];
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const rooms = new Map();
function newRoom(code, host) {
  return { code, host, players: new Map(), phase: 'lobby', game: '', order: [], turn: 0, round: 1, rnd: 1, rl: 3, imposter: '', topic: '', facts: [], msg: '', win: '', touched: Date.now() };
}
const nm = (R, id) => (R.players.get(id) || {}).name || '?';

function view(R, pid) {
  const who = R.game === 'who', imp = R.game === 'imp';
  const players = [...R.players].map(([id, p]) => ({
    id, name: p.name, alive: p.alive, solved: p.solved, failed: p.failed,
    online: !!p.ws && p.ws.readyState === 1,
    voted: !!p.vote, myVote: id === pid ? p.vote : undefined,
    ident: who ? ((R.phase === 'play' && id === pid && !p.solved && !p.failed) ? null : p.ident) : undefined
  }));
  return {
    code: R.code, catName: R.catName || '', me: pid, host: R.host, phase: R.phase, game: R.game, players,
    order: R.order, turn: R.turn, round: R.round, rnd: R.rnd, rl: R.rl,
    facts: R.facts.map(f => ({ ...f, name: f.name || nm(R, f.by) })), msg: R.msg, win: R.win,
    amImp: imp && R.imposter === pid,
    topic: imp && (R.imposter !== pid || R.phase === 'end') ? R.topic : undefined,
    imposter: imp && R.phase === 'end' ? R.imposter : undefined
  };
}
function broadcast(R) {
  R.touched = Date.now();
  for (const [id, p] of R.players) if (p.ws && p.ws.readyState === 1) p.ws.send(JSON.stringify({ t: 'state', s: view(R, id) }));
}
function advanceImp(R) {
  R.turn++;
  if (R.turn >= R.order.length) { R.turn = 0; R.rnd++; R.rl--; if (R.rl <= 0) R.phase = 'vote'; }
}
const isLive = (R, id) => { const p = R.players.get(id); return !!(p && p.ws && p.ws.readyState === 1); };
function removeFromGame(R, id) {
  const i = R.order.indexOf(id);
  if (i < 0) return;
  const name = nm(R, id);
  const inPlay = R.phase === 'play' || R.phase === 'vote';
  R.order.splice(i, 1);
  R.players.forEach(p => { if (p.vote === id) p.vote = ''; });
  const me = R.players.get(id); if (me) me.vote = '';
  if (!inPlay) return;
  if (R.game === 'imp') {
    if (id === R.imposter) { R.phase = 'end'; R.win = 'crew'; R.msg = name + ' (imposter) тоглоомоос гарсан тул тоглоом дууслаа'; return; }
    if (R.order.length < 3) { R.phase = 'end'; R.win = 'none'; R.msg = 'Тоглогч хүрэлцэхгүй болсон тул тоглоом дууслаа'; return; }
    if (i < R.turn) R.turn--;
    if (R.turn >= R.order.length) { R.turn = 0; if (R.phase === 'play') { R.rnd++; R.rl--; if (R.rl <= 0) R.phase = 'vote'; } }
  } else if (R.game === 'who') {
    const fin = x => { const q = R.players.get(x); return q && (q.solved || q.failed); };
    if (!R.order.length || R.order.every(fin)) { R.phase = 'end'; return; }
    if (i < R.turn) R.turn--;
    if (R.turn >= R.order.length) { R.turn = 0; R.round++; }
    for (let k = 0; k < R.order.length && fin(R.order[R.turn]); k++) { R.turn = (R.turn + 1) % R.order.length; if (R.turn === 0) R.round++; }
  }
}
function clearVotes(R) { R.players.forEach(p => p.vote = ''); }

function handle(R, pid, m) {
  const P = R.players.get(pid), host = R.host === pid;
  switch (m.t) {
    case 'start_who': {
      if (!host || (R.phase !== 'lobby' && R.phase !== 'end')) return;
      const ids = shuf([...R.players.keys()].filter(id => isLive(R, id)));
      if (ids.length < 2) return 'Хамгийн багадаа 2 хүн хэрэгтэй';
      const cats = cleanCats(m.cats);
      if (!cats.length) return 'Ангилал хоосон байна';
      const idx = parseInt(m.sel, 10);
      const cat = (m.sel !== 'random' && cats[idx]) ? cats[idx] : rnd(cats);
      let pool = shuf(cat.items);
      while (pool.length < ids.length) pool = pool.concat(shuf(cat.items));
      ids.forEach((id, i) => { const p = R.players.get(id); p.ident = pool[i]; p.solved = false; p.failed = false; p.alive = true; });
      Object.assign(R, { game: 'who', phase: 'play', order: ids, turn: 0, round: 1, msg: '', win: '', catName: cat.name });
      break;
    }
    case 'who_next': {
      if (R.game !== 'who' || R.phase !== 'play') return;
      const cur = R.order[R.turn];
      if (!(host || (pid === cur && m.failed))) return;
      const solved = !!m.solved && host;
      const failed = !!m.failed;
      if (solved) R.players.get(cur).solved = true;
      if (failed) R.players.get(cur).failed = true;
      const done = id => { const q = R.players.get(id); return q.solved || q.failed; };
      if (R.order.every(done)) { R.phase = 'end'; break; }
      const n = R.order.length; let t = R.turn, r = R.round;
      do { t = (t + 1) % n; if (t === 0) r++; } while (done(R.order[t]));
      R.turn = t; R.round = r;
      break;
    }
    case 'start_imp': {
      if (!host || R.phase !== 'lobby' && R.phase !== 'end') return;
      const ids = shuf([...R.players.keys()].filter(id => isLive(R, id)));
      if (ids.length < 3) return 'Хамгийн багадаа 3 хүн хэрэгтэй';
      R.players.forEach(p => { p.alive = true; p.vote = ''; p.solved = false; p.failed = false; });
      Object.assign(R, { game: 'imp', phase: 'play', order: ids, turn: 0, rnd: 1, rl: 3, imposter: rnd(ids), topic: rnd(cleanTopics(m.topics).length ? cleanTopics(m.topics) : TOP), facts: [], msg: '', win: '' });
      break;
    }
    case 'fact': {
      if (R.game !== 'imp' || R.phase !== 'play' || R.order[R.turn] !== pid) return;
      const t = String(m.text || '').trim().slice(0, 140); if (!t) return;
      if (R.facts.filter(f => f.by === pid && f.r === R.rnd).length >= 3) return 'Нэг ээлжинд 3 хүртэл fact бичнэ';
      R.facts.push({ by: pid, r: R.rnd, t, name: P.name });
      break;
    }
    case 'done': {
      if (R.game !== 'imp' || R.phase !== 'play') return;
      if (!(host || R.order[R.turn] === pid)) return;
      advanceImp(R);
      break;
    }
    case 'skip': {
      if (!host || R.game !== 'imp' || R.phase !== 'play') return;
      advanceImp(R);
      break;
    }
    case 'vote': {
      if (R.phase !== 'vote' || !P.alive || !R.order.includes(pid) || m.id === pid || !R.order.includes(m.id)) return;
      P.vote = m.id;
      break;
    }
    case 'tally': {
      if (!host || R.phase !== 'vote' || !R.order.every(id => R.players.get(id).vote)) return;
      const c = {};
      R.order.forEach(id => { const v = R.players.get(id).vote; c[v] = (c[v] || 0) + 1; });
      const sum = Object.entries(c).map(([k, v]) => nm(R, k) + ': ' + v).join(', ');
      const mx = Math.max(...Object.values(c));
      const top = Object.keys(c).filter(k => c[k] === mx);
      clearVotes(R);
      R.phase = 'end';
      if (top.length === 1 && top[0] === R.imposter) { R.win = 'crew'; R.msg = nm(R, top[0]) + ' хамгийн олон санал авлаа (' + sum + ')'; }
      else {
        R.win = 'imp';
        R.msg = top.length !== 1 ? 'Санал тэнцлээ (' + sum + ')' : nm(R, top[0]) + ' хамгийн олон санал авсан боловч imposter биш байлаа (' + sum + ')';
      }
      break;
    }
    case 'spectate': {
      if (!host || m.id === pid || !R.players.has(m.id)) return;
      removeFromGame(R, m.id);
      break;
    }
    case 'kick': {
      if (!host || m.id === pid || !R.players.has(m.id)) return;
      const t = R.players.get(m.id);
      removeFromGame(R, m.id);
      if (t.ws && t.ws.readyState === 1) { try { t.ws.send(JSON.stringify({ t: 'kicked' })); } catch {} }
      R.players.delete(m.id);
      break;
    }
    case 'transfer': {
      if (!host || m.id === pid || !R.players.has(m.id)) return;
      R.host = m.id;
      break;
    }
    case 'claim_host': {
      const hp = R.players.get(R.host);
      if (host || (hp && hp.ws && hp.ws.readyState === 1)) return;
      R.host = pid;
      break;
    }
    case 'lobby': {
      if (!host) return;
      R.players.forEach(p => { p.alive = true; p.solved = false; p.failed = false; p.vote = ''; p.ident = ''; });
      Object.assign(R, { phase: 'lobby', game: '', msg: '', win: '', order: [] });
      break;
    }
  }
}

const server = http.createServer(async (q, r) => {
  if (q.url === '/healthz') return r.end('ok');
  if (q.url.startsWith('/qr.svg')) {
    try {
      const u = new URL(q.url, 'http://x').searchParams.get('u') || '';
      if (!u || u.length > 300) throw new Error('bad');
      const svg = await QRCode.toString(u, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
      r.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' });
      return r.end(svg);
    } catch (e) { r.writeHead(400); return r.end('bad'); }
  }
  r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(INDEX);
});
const wss = new WebSocketServer({ server });
wss.on('connection', ws => {
  let R = null, pid = null;
  const fail = e => ws.send(JSON.stringify({ t: 'err', e }));
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join') {
      const name = String(m.name || '').trim().slice(0, 20);
      const code = String(m.room || '').trim().toUpperCase().slice(0, 8);
      pid = String(m.pid || '').slice(0, 24);
      if (!name || !pid || !code) return fail('Нэр, өрөөний дугаар шаардлагатай');
      R = rooms.get(code);
      if (!R) {
        if (!m.create) return fail('Ийм өрөө олдсонгүй');
        R = newRoom(code, pid); rooms.set(code, R);
      }
      let old = R.players.get(pid);
      if (!old) {
        const hit = [...R.players].find(([id, p]) => p.name.toLowerCase() === name.toLowerCase() && !(p.ws && p.ws.readyState === 1));
        if (hit) { pid = hit[0]; old = hit[1]; }
      }
      if (old && old.ws && old.ws !== ws) try { old.ws.close(); } catch {}
      if (old) { old.ws = ws; old.name = name; }
      else {
        if (R.players.size >= 40) { R = null; return fail('Өрөө дүүрсэн'); }
        R.players.set(pid, { name, ws, ident: '', solved: false, alive: true, vote: '' });
      }
      ws.send(JSON.stringify({ t: 'joined', code, pid }));
      ws.send(JSON.stringify({ t: 'lists', data: DEFCATS }));
      return broadcast(R);
    }
    if (m.t === 'leave') {
      if (R && R.players.has(pid)) {
        const inPlay = R.phase !== 'lobby' && R.phase !== 'end';
        if (inPlay) R.players.get(pid).ws = null;
        else { R.players.delete(pid); R.order = R.order.filter(id => id !== pid); }
        const live = id => { const p = R.players.get(id); return p && p.ws && p.ws.readyState === 1; };
        if (R.host === pid) { const nx = [...R.players.keys()].find(id => id !== pid && live(id)); if (nx) R.host = nx; }
        if (![...R.players.keys()].some(live)) { if (!inPlay) rooms.delete(R.code); } else broadcast(R);
      }
      R = null; pid = null; return;
    }
    if (!R || !R.players.has(pid)) return;
    const e = handle(R, pid, m);
    if (e) fail(e);
    broadcast(R);
  });
  ws.on('close', () => { if (R && R.players.get(pid) && R.players.get(pid).ws === ws) { R.players.get(pid).ws = null; broadcast(R); } });
});
setInterval(() => { const now = Date.now(); for (const [c, R] of rooms) if (now - R.touched > 6 * 3600e3) rooms.delete(c); }, 600e3);
server.listen(PORT, () => console.log('Listening on ' + PORT));
