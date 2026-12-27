// ---------- the climb: everyone in the room goes up the mountain, one step per question, and stops where they went out ----------
// Drawn on a canvas so it can also be saved as a video. It shows who got how far, never a question or an answer.

/** Where each player stands after each question. all: [{ c, out, me }], out = how many they got right. */
function climbPlan(all, steps, rand) {
  const people = all.map((p, i) => ({ i, c: p.c, out: Math.min(p.out, steps), me: !!p.me, d: rand(), at: [] }));
  const mixed = people
    .map((p) => [rand(), p])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
  const wide = (l) => (l === 0 ? 1000 : 860 - (l - 1) * 68);
  // players on step l, packed into rows; whoever stays behind closes ranks once the others have gone
  const pack = (who, l) => {
    const rows = who.length > 14 ? 3 : who.length > 5 ? 2 : 1,
      per = Math.ceil(who.length / rows),
      gap = Math.min(34, (wide(l) - 44) / Math.max(1, per));
    return who.map((p, n) => {
      const row = n % rows,
        col = Math.floor(n / rows),
        inRow = Math.ceil((who.length - row) / rows);
      return [p, 540 + (col - (inRow - 1) / 2) * gap + (row % 2 ? gap / 2 : 0), row];
    });
  };
  for (let t = 0; t <= steps; t++)
    for (let l = 0; l <= t; l++)
      for (const [p, x, row] of pack(
        mixed.filter((p) => Math.min(p.out, t) === l),
        l
      ))
        p.at[t] = { l, x, row };
  const left = Array.from({ length: steps + 1 }, (_, t) => people.filter((p) => p.out >= t).length);
  let last = left.findIndex((n) => n === 0); // nobody left to watch after this question
  if (last < 0) last = steps;
  return { people, left, last, wide };
}

/** Puts the climb on a canvas. Returns { play, still, length, record }. */
function climb(canvas, { all, me, place, levels, colours, rand, site }) {
  const W = 1080,
    H = 1350,
    N = levels.length,
    TALL = 90,
    TREAD = 34,
    GROUND = 1236;
  const { people, left, last, wide } = climbPlan(all, N, rand);
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  const HEAD = 900,
    ROUND = 880,
    TAIL = 2600,
    length = HEAD + last * ROUND + TAIL;
  const stars = Array.from({ length: 130 }, () => [rand() * W, rand() * 900, 0.6 + rand() * 1.5, rand() * 7]);
  const bits = Array.from({ length: 90 }, () => [rand() - 0.5, rand(), rand() * 7, Math.floor(rand() * 5)]);
  const top = (l) => GROUND - l * TALL;
  const mix = (a, b, t) =>
    `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)).join()})`;
  const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  const text = (s, x, y, size, col, align, face) => {
    g.font = `${face || "900"} ${size}px ${face ? '"Inter Tight"' : "Archivo"}, sans-serif`;
    g.textAlign = align || "left";
    g.fillStyle = col;
    g.fillText(s, x, y);
  };
  const box = (x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  // the sky and the mountain never change, so they are drawn once
  const scene = document.createElement("canvas");
  scene.width = W;
  scene.height = H;
  const drawScene = () => {
    const live = canvas.getContext("2d"),
      c = scene.getContext("2d");
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050816");
    sky.addColorStop(0.62, "#0d1c57");
    sky.addColorStop(1, "#2450c8");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    const glow = c.createRadialGradient(540, 250, 10, 540, 250, 520);
    glow.addColorStop(0, "rgba(255,212,77,.34)");
    glow.addColorStop(1, "rgba(255,212,77,0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#07102f";
    c.fillRect(0, GROUND - TREAD, W, H);
    c.fillStyle = "#101f57";
    c.fillRect(0, GROUND - TREAD, W, TREAD + 12);
    for (let l = 1; l <= N; l++) {
      const w = wide(l),
        x = 540 - w / 2,
        y = top(l),
        t = (l - 1) / (N - 1),
        gold = l === N;
      const face = c.createLinearGradient(x, 0, x + w, 0),
        a = gold ? "#c98a0c" : "#16307f",
        b = gold ? "#ffd44d" : "#3f76ff";
      face.addColorStop(0, mix(a, "#0a1646", 0.35));
      face.addColorStop(0.42, mix(b, a, 0.35 - t * 0.2));
      face.addColorStop(1, mix(a, "#0a1646", 0.5));
      c.fillStyle = face;
      c.fillRect(x, y, w, TALL - TREAD + 1);
      c.fillStyle = gold ? "#ffe89a" : mix("#4f7dff", "#a9c4ff", t * 0.8);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 14, y - TREAD);
      c.lineTo(x + w - 14, y - TREAD);
      c.lineTo(x + w, y);
      c.fill();
    }
    return live;
  };
  drawScene();

  function pawn(x, y, s, col, dim, mine) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = "rgba(4,8,28,.35)";
    g.beginPath();
    g.ellipse(0, 1, 13, 4, 0, 0, 7);
    g.fill();
    const fill = dim ? "#8490b8" : col;
    g.strokeStyle = mine ? "#fff" : "rgba(5,10,34,.75)";
    g.lineWidth = mine ? 3.4 : 1.8;
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(-12, 0);
    g.quadraticCurveTo(-11, -9, -5, -21);
    g.lineTo(5, -21);
    g.quadraticCurveTo(11, -9, 12, 0);
    g.closePath();
    g.stroke();
    g.fill();
    g.beginPath();
    g.arc(0, -29, 9.5, 0, 7);
    g.stroke();
    g.fill();
    g.fillStyle = "rgba(255,255,255,.38)";
    g.beginPath();
    g.arc(-3, -32, 3, 0, 7);
    g.fill();
    g.restore();
  }

  function draw(ms) {
    const run = ms - HEAD,
      k = Math.max(0, Math.min(last, Math.floor(run / ROUND))), // the question being answered now
      f = run < 0 ? 0 : k >= last ? 1 : (run - k * ROUND) / ROUND,
      done = run >= last * ROUND;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(scene, 0, 0);
    for (const [x, y, r, p] of stars) {
      g.globalAlpha = 0.35 + 0.3 * Math.sin(ms / 500 + p);
      g.fillStyle = "#fff";
      g.fillRect(x, y, r, r);
    }
    g.globalAlpha = 1;
    // what each step is worth, and how many stopped below it
    for (let l = 1; l <= N; l++) {
      const x = 540 - wide(l) / 2,
        now = !done && l === k + 1;
      if (now) {
        g.fillStyle = `rgba(255,255,255,${0.26 * (1 - f)})`;
        g.fillRect(x, top(l), wide(l), TALL - TREAD);
      }
      text(`${levels[l - 1]}%`, x - 18, top(l) + 30, 30, now || (done && l === N) ? "#ffd44d" : "#b9c8ff", "right");
    }
    // everyone, back rows first, with this player on top
    const t0 = Math.min(k, last),
      t1 = Math.min(k + 1, last),
      list = people.map((p) => {
        const a = p.at[done ? last : t0],
          b = p.at[done ? last : t1],
          goes = b.l > a.l,
          m = goes ? ease((f - 0.08 - p.d * 0.42) / 0.4) : ease((f - 0.62) / 0.3),
          ya = top(a.l) - 5 - a.row * 10,
          yb = top(b.l) - 5 - b.row * 10;
        let x = a.x + (b.x - a.x) * m,
          y = ya + (yb - ya) * m - (goes ? Math.sin(Math.PI * m) * 46 : 0);
        const stopped = done ? p.out < last || (last < N && p.out <= last) : p.out < k || (p.out === k && f > 0.12);
        if (!done && p.out === k && f > 0 && f < 0.4) x += Math.sin(f * 80) * 3.5 * (1 - f / 0.4);
        if (done && p.out === N) y -= Math.abs(Math.sin(ms / 170 + p.d * 6)) * 16;
        return { p, x, y, l: m > 0.5 ? b.l : a.l, row: m > 0.5 ? b.row : a.row, dim: stopped && !p.me };
      });
    list.sort((a, b) => a.p.me - b.p.me || b.l - a.l || b.row - a.row);
    for (const q of list) pawn(q.x, q.y, q.p.me ? 1.5 : 1.12, q.p.me ? "#ffd44d" : colours(q.p.c), q.dim, q.p.me);
    const mine = list.find((q) => q.p.me);
    if (mine) {
      const name = me || "You";
      g.font = '800 27px "Inter Tight", sans-serif';
      const w = g.measureText(name).width + 30,
        x = Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, mine.x)),
        y = mine.y - 76;
      g.fillStyle = "#ffd44d";
      box(x - w / 2, y - 32, w, 42, 12);
      g.fill();
      g.beginPath();
      g.moveTo(mine.x - 9, y + 9);
      g.lineTo(mine.x + 9, y + 9);
      g.lineTo(mine.x, y + 20);
      g.fill();
      text(name, x, y - 2, 27, "#0a0f24", "center", "800");
    }
    // the count
    const shown = done ? left[last] : f > 0.5 ? left[k + 1] : left[k];
    if (done) {
      const won = left[N];
      text(won ? `${won}` : "0", 48, 150, 150, "#ffd44d");
      text("made it to the top", 52, 192, 31, "#fff", "left", "700");
    } else {
      text(`${shown}`, 48, 150, 150, "#fff");
      text("still climbing", 52, 192, 31, "#b9c8ff", "left", "700");
      if (run >= 0) {
        text(`${levels[k]}%`, W - 48, 126, 104, "#ffd44d", "right");
        text("question", W - 52, 168, 31, "#b9c8ff", "right", "700");
      }
    }
    if (done) {
      const s = (run - last * ROUND) / 1000;
      if (left[N])
        for (const [x, d, r, c] of bits) {
          const u = s - d * 0.5;
          if (u < 0 || u > 2.4) continue;
          g.save();
          g.globalAlpha = Math.max(0, Math.min(1, (2.4 - u) * 2));
          g.translate(540 + x * 1100 * Math.min(1, u * 1.3), top(N) - 60 - 330 * u + 330 * u * u);
          g.rotate(r + u * 6);
          g.fillStyle = ["#ffd44d", "#ff5a4e", "#fff", "#5fe3a1", "#7fb0ff"][c];
          g.fillRect(-7, -4, 14, 8);
          g.restore();
        }
    }
    const mineP = people.find((p) => p.me);
    g.globalAlpha = done ? ease((run - last * ROUND) / 400) : 0;
    if (mineP && done) {
      const line =
        mineP.out === N ? `${me || "I"} got all ${N}` : `${me || "I"} went out on the ${levels[mineP.out]}% question`;
      text(line, 48, 1312, 34, "#fff", "left", "800");
      text(`${place} of ${all.length}`, W - 48, 1312, 34, "#ffd44d", "right", "800");
    }
    g.globalAlpha = 1 - g.globalAlpha;
    if (!done || g.globalAlpha > 0) text(site, 540, 1312, 32, "#b9c8ff", "center", "700");
    g.globalAlpha = 1;
  }

  let frame = 0,
    hush = null;
  const stop = () => {
    cancelAnimationFrame(frame);
    if (hush) hush();
    hush = null;
  };
  /** Plays it once, with sound if it's given somewhere to play it. Resolves when it's over. */
  const play = (sound) =>
    new Promise((over) => {
      stop();
      if (sound)
        hush = climbSound(sound.ac, sound.out, { left, last, steps: N, me: people.find((p) => p.me), HEAD, ROUND });
      const from = performance.now();
      const tick = () => {
        const ms = performance.now() - from;
        draw(Math.min(ms, length));
        if (ms < length && canvas.isConnected) frame = requestAnimationFrame(tick);
        else {
          if (ms < length) stop();
          over(ms >= length);
        }
      };
      tick();
    });
  const kind = (heard) =>
    window.MediaRecorder && canvas.captureStream
      ? [
          `video/mp4;codecs=avc1.640028${heard ? ",mp4a.40.2" : ""}`,
          `video/mp4;codecs=avc1.640028${heard ? ",opus" : ""}`,
          "video/mp4",
          `video/webm;codecs=vp9${heard ? ",opus" : ""}`,
          "video/webm",
        ].find((t) => MediaRecorder.isTypeSupported(t))
      : undefined;
  /** Plays it once while filming it. Resolves to a video file, or null if it was cut short. */
  const record = async (ac) => {
    const type = kind(ac),
      stream = canvas.captureStream(30),
      mic = ac && ac.createMediaStreamDestination();
    if (mic) mic.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const film = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 }),
      parts = [];
    film.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const ended = new Promise((r) => (film.onstop = r));
    film.start();
    const whole = await play(ac && { ac, out: [mic, ac.destination] });
    film.stop();
    await ended;
    const plain = type.split(";")[0];
    return whole ? new File(parts, `1in100-climb.${plain.slice(6)}`, { type: plain }) : null;
  };
  return { play, stop, draw, still: () => (stop(), draw(length)), length, canRecord: !!kind(), record };
}

/** The sound of the climb: every hop is a plucked note, a step higher each question, and thinner as the room empties.
 *  Those who go out land with a thud. Returns a function that silences it. */
function climbSound(ac, out, { left, last, steps, me, HEAD, ROUND }) {
  const bus = ac.createGain(),
    level = ac.createDynamicsCompressor(),
    from = ac.currentTime + 0.03,
    scale = [0, 2, 4, 7, 9]; // major pentatonic
  bus.gain.value = 0.55;
  bus.connect(level);
  [].concat(out).forEach((o) => level.connect(o));
  const note = (n, at, len, vol, type, drop) => {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = from + at / 1000,
      f = 440 * Math.pow(2, (n - 69) / 12);
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (drop) o.frequency.exponentialRampToValueAtTime(f * drop, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + len + 0.02);
  };
  const step = (k) => 55 + 12 * Math.floor(k / 5) + scale[k % 5];
  for (let k = 0; k < last; k++) {
    const at = HEAD + k * ROUND,
      up = left[k + 1],
      hops = Math.min(9, Math.ceil(up / 6)),
      fell = left[k] - up;
    for (let h = 0; h < hops; h++)
      note(step(k) + (h % 3 ? 12 : 0), at + 70 + (h * 400) / hops, 0.34, 0.2 - h * 0.012, "triangle");
    if (fell) note(43, at + 330, 0.3, Math.min(0.5, 0.16 + fell / 45), "sine", 0.45);
    if (me && me.out === k) [67, 63, 60].forEach((n, i) => note(n, at + 150 + i * 150, 0.5, 0.2, "square"));
  }
  const end = HEAD + last * ROUND;
  if (left[steps]) {
    [0, 4, 7, 12].forEach((n, i) => note(67 + n, end + i * 95, 1.6 - i * 0.1, 0.24, "triangle"));
    [43, 55, 62].forEach((n) => note(n, end + 380, 2, 0.2, "sine"));
    if (me && me.out === steps) [84, 88, 91, 96].forEach((n, i) => note(n, end + 520 + i * 85, 0.9, 0.12, "triangle"));
  } else [60, 55, 48].forEach((n, i) => note(n, end + i * 210, 0.9, 0.22, "triangle"));
  return () => level.disconnect();
}
