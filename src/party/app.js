(function () {
  "use strict";
  var TV = "__MODE__" === "tv",
    API = "__URL__" || location.origin,
    KEY = "__KEY__",
    SITE = "__SITE__",
    GLOBE = "../globe.js?v=__GLOBEV__";
  var $ = function (i) {
      return document.getElementById(i);
    },
    app = $("app"),
    NQ = 10;
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  document.body.className = TV ? "tv" : "phone";
  /*PIECES*/
  var IC = {
    xmas: "M12 2l5 7h-2.500l4 6h-3l3.500 5H5l3.500-5h-3l4-6H7zM12 20v3",
    world:
      "M12 2.500a9.500 9.500 0 1 0 0 19a9.500 9.500 0 1 0 0-19M2.500 12h19M12 2.500c-6 5-6 14 0 19M12 2.500c6 5 6 14 0 19",
    on: "M3 9v6h4l6 5V4L7 9zM16.500 8.500q3 3.500 0 7M19.500 5.500q5.500 6.500 0 13",
    off: "M3 9v6h4l6 5V4L7 9zM17 9l5 6M22 9l-5 6",
    tv: "M3 7h18v13H3zM8 2l4 5l4-5",
  };
  var ic = function (k) {
    return (
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      IC[k] +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    );
  };
  var PACK = { xmas: ic("xmas") + "Christmas", world: ic("world") + "World" };
  var D0 = new Date(),
    XMAS = D0.getMonth() === 11 || (D0.getMonth() === 0 && D0.getDate() < 7),
    DEF = XMAS ? "xmas" : "world";

  // ---------- device state ----------
  var SK = TV ? "1in100:tv" : "1in100:party",
    box = TV ? sessionStorage : localStorage,
    st = {};
  try {
    st = JSON.parse(box.getItem(SK) || "{}");
  } catch (e) {}
  var save = function () {
    try {
      box.setItem(SK, JSON.stringify(st));
    } catch (e) {}
  };
  if (!st.token) {
    st.token = Array.prototype.map
      .call(crypto.getRandomValues(new Uint8Array(32)), function (x) {
        return ("0" + x.toString(16)).slice(-2);
      })
      .join("");
    save();
  }

  // ---------- server ----------
  var off = 0,
    now = function () {
      return Date.now() + off;
    };
  // On bad wifi a request can hang for minutes, and the game would hang with it. Give up after 6 seconds and ask again.
  function soon(p) {
    var t;
    return Promise.race([
      p,
      new Promise(function (_, no) {
        t = setTimeout(function () {
          no(new Error("The server is taking too long. Try again."));
        }, 6000);
      }),
    ]).then(
      function (v) {
        clearTimeout(t);
        return v;
      },
      function (e) {
        clearTimeout(t);
        throw e;
      }
    );
  }
  async function api(fn, args) {
    var t0 = Date.now(),
      r = await soon(
        fetch(API + "/rest/v1/rpc/" + fn, {
          method: "POST",
          headers: { apikey: KEY, "Content-Type": "application/json" },
          body: JSON.stringify(args),
        })
      ),
      t1 = Date.now(),
      j = null;
    try {
      j = await soon(r.json());
    } catch (e) {}
    if (!r.ok) throw new Error((j && j.message) || "The server didn’t answer. Try again.");
    if (j && j.now && t1 - t0 < 1500) off = Date.parse(j.now) - (t0 + t1) / 2;
    return j;
  }

  // ---------- the planet: optional. If this screen can't draw it, the party runs without it ----------
  var world = function (fn, a, b, c, d) {
    try {
      var W = window.World,
        r = null;
      if (W) W.drawFlag = drawFlag;
      if (W && W[fn]) r = W[fn](a, b, c, d);
      if (r && r.catch) r.catch(function () {});
    } catch (e) {}
  };
  var globeOn = false;
  function globe() {
    if (globeOn) return;
    globeOn = true;
    var s = document.createElement("script");
    s.src = GLOBE;
    var bad = function () {
      document.body.classList.add("noglobe");
    };
    s.onload = function () {
      if (!window.World || !window.World.ok) bad();
      else if (S) {
        world("party", Math.max(0, live().length));
      }
    };
    s.onerror = bad;
    document.head.appendChild(s);
  }
  var HOLE = '<div class="hole" aria-hidden="true"></div>';

  function drawFlag(f) {
    var t = f[0],
      a = f[1],
      b = f[2],
      c = f[3],
      R = function (x, y, w, h, col) {
        return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + col + '"/>';
      },
      s = "";
    if (t === "v") s = R(0, 0, 10, 20, a) + R(10, 0, 10, 20, b) + R(20, 0, 10, 20, c);
    else if (t === "h") s = R(0, 0, 30, 6.67, a) + R(0, 6.67, 30, 6.67, b) + R(0, 13.33, 30, 6.67, c);
    else if (t === "h2") s = R(0, 0, 30, 10, a) + R(0, 10, 30, 5, b) + R(0, 15, 30, 5, c);
    else if (t === "b") s = R(0, 0, 30, 10, a) + R(0, 10, 30, 10, b);
    else if (t === "n") s = R(0, 0, 30, 20, a) + R(9, 0, 4, 20, b) + R(0, 8, 30, 4, b);
    else if (t === "n2")
      s = R(0, 0, 30, 20, a) + R(8, 0, 6, 20, b) + R(0, 7, 30, 6, b) + R(9.5, 0, 3, 20, c) + R(0, 8.5, 30, 3, c);
    else if (t === "d") s = R(0, 0, 30, 20, a) + '<circle cx="15" cy="10" r="6" fill="' + b + '"/>';
    else if (t === "do") s = R(0, 0, 30, 20, a) + '<circle cx="13.5" cy="10" r="6" fill="' + b + '"/>';
    else if (t === "t") s = R(0, 0, 30, 20, a) + R(0, 3.33, 30, 13.34, b) + R(0, 6.67, 30, 6.66, c);
    else if (t === "x")
      return (
        '<svg viewBox="0 0 20 20" role="img" aria-label="the flag in this question">' +
        R(0, 0, 20, 20, a) +
        R(8, 4, 4, 12, b) +
        R(4, 8, 12, 4, b) +
        "</svg>"
      );
    return '<svg viewBox="0 0 30 20" role="img" aria-label="the flag in this question">' + s + "</svg>";
  }

  // ---------- what goes with a question: a flag, a tune or a drawing ----------
  var kind = function () {
      return !S.spec ? "" : S.spec[0] === "tune" ? "tune" : S.spec[0] === "pic" ? "pic" : "flag";
    },
    isFlag = function () {
      return kind() === "flag";
    };
  var notes = function (s) {
    var a = s.split("|"),
      b = 60 / a[0],
      t = 0;
    return a[1].split(" ").map(function (x) {
      var y = x.split(":"),
        n = y[0],
        m = "C D EF G A B".indexOf(n[0]) + (n[1] === "#" ? 1 : n[1] === "b" ? -1 : 0) + 12 * (+n[n.length - 1] + 1),
        o = { m: m, t: t, d: y[1] * b };
      t += o.d;
      return o;
    });
  };
  function visual() {
    var k = kind();
    if (k === "flag") return '<div class="flag">' + drawFlag(S.spec) + "</div>";
    if (k === "pic")
      return (
        '<div class="pic2">' +
        (TV ? "" : "") +
        '<svg id="pic" viewBox="-2 -2 52 54" role="img" aria-label="a drawing appearing line by line"></svg></div>'
      );
    if (k === "tune") {
      var l = notes(S.spec[1]),
        e = l[l.length - 1],
        w = e.t + e.d,
        lo = Math.min.apply(
          0,
          l.map(function (x) {
            return x.m;
          })
        ),
        hi = Math.max.apply(
          0,
          l.map(function (x) {
            return x.m;
          })
        );
      return (
        '<div class="tune"><svg id="tune" viewBox="0 0 200 60" role="img" aria-label="the notes of the tune">' +
        l
          .map(function (x) {
            return (
              '<circle cx="' +
              (6 + (188 * x.t) / w).toFixed(1) +
              '" cy="' +
              (52 - (44 * (x.m - lo)) / (hi - lo)).toFixed(1) +
              '" r="' +
              (2.2 + Math.min(2, x.d * 1.5)).toFixed(1) +
              '"/>'
            );
          })
          .join("") +
        "</svg>" +
        (TV ? '<p id="tn"></p>' : '<button class="sec" id="pl">Play it on this phone</button>') +
        "</div>"
      );
    }
    return "";
  }
  // a small bell for every note, and the dots light up as they ring
  var tuneTs = [],
    bus = null;
  function stopTune() {
    tuneTs.forEach(clearTimeout);
    tuneTs = [];
    if (bus && AC)
      try {
        bus.gain.setTargetAtTime(0, AC.currentTime, 0.05);
      } catch (e) {}
    bus = null;
  }
  function playTune(sound) {
    stopTune();
    if (kind() !== "tune") return;
    var l = notes(S.spec[1]),
      sv = $("tune"),
      c = sv ? sv.querySelectorAll("circle") : [];
    Array.prototype.forEach.call(c, function (x) {
      x.setAttribute("class", "");
    });
    if (sound && AC) {
      bus = AC.createGain();
      bus.gain.value = 1;
      bus.connect(AC.destination);
    }
    l.forEach(function (x, i) {
      if (bus) {
        var f = 440 * Math.pow(2, (x.m - 69) / 12);
        bell(f, 0.08 + x.t, x.d);
      }
      tuneTs.push(
        setTimeout(
          function () {
            if (c[i]) c[i].setAttribute("class", "on");
          },
          80 + x.t * 1000
        )
      );
    });
  }
  function bell(f, at, d) {
    [
      [1, 0.16, 1.1],
      [2, 0.06, 0.7],
      [3, 0.03, 0.35],
      [0.5, 0.05, 1],
    ].forEach(function (h) {
      var o = AC.createOscillator(),
        g = AC.createGain(),
        t = AC.currentTime + at,
        len = Math.max(0.35, d) * h[2] + 0.25;
      o.type = "sine";
      o.frequency.value = f * h[0];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(h[1], t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0006, t + len);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + len + 0.02);
    });
  }
  function drawPic() {
    var el = $("pic");
    if (!el) return;
    el.innerHTML = (S.spec[1] ? WORLD : PIECES)[S.spec[2]];
    el.setAttribute("class", "dr");
    var c = Array.prototype.slice.call(el.children),
      n = c.length,
      size = function (x) {
        try {
          var b = x.getBBox();
          return b.width * b.height;
        } catch (e) {
          return 0;
        }
      };
    c.sort(function (x, y) {
      return size(x) - size(y);
    }); // small details first, the giveaway outline last
    var late = Math.max(0, now() - Date.parse(S.opens));
    Array.prototype.forEach.call(c, function (x, i) {
      x.setAttribute("pathLength", "100");
      x.style.animationDelay = (i * 12000) / n - late + "ms";
    });
  }
  function begin() {
    if (kind() === "tune") {
      playTune(TV || st.host === S.code);
      var t = $("tn");
      if (t)
        t.textContent =
          AC && AC.state === "running" ? "" : "Can’t hear it? Press OK on the remote, or play it on your phone.";
    } else if (kind() === "pic") drawPic();
  }

  // ---------- QR code (version 3, low error correction, up to 53 characters) ----------
  function qr(text) {
    var n = 29,
      m = [],
      i,
      r,
      c,
      bits = [],
      put = function (v, k) {
        for (var b = k - 1; b >= 0; b--) bits.push((v >> b) & 1);
      };
    for (r = 0; r < n; r++) {
      m.push([]);
      for (c = 0; c < n; c++) m[r].push(null);
    }
    put(4, 4);
    put(text.length, 8);
    for (i = 0; i < text.length; i++) put(text.charCodeAt(i), 8);
    put(0, 4);
    while (bits.length % 8) bits.push(0);
    var d = [];
    for (i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    for (i = 0; d.length < 55; i++) d.push(i % 2 ? 17 : 236);
    var ex = [],
      lg = [],
      x = 1;
    for (i = 0; i < 255; i++) {
      ex[i] = x;
      lg[x] = i;
      x <<= 1;
      if (x > 255) x ^= 285;
    }
    for (i = 255; i < 512; i++) ex[i] = ex[i - 255];
    var g = [1];
    for (i = 0; i < 15; i++) {
      var h = g.concat([0]);
      for (c = 0; c < g.length; c++) if (g[c]) h[c + 1] ^= ex[lg[g[c]] + i];
      g = h;
    }
    var e = d.concat(Array(15).fill(0));
    for (i = 0; i < 55; i++) {
      var f = e[i];
      if (f) for (c = 0; c < g.length; c++) if (g[c]) e[i + c] ^= ex[lg[g[c]] + lg[f]];
    }
    d = d.concat(e.slice(55));
    var fin = function (R, C) {
      for (var a = -1; a < 8; a++)
        for (var b = -1; b < 8; b++)
          if (m[R + a] && R + a < n && C + b >= 0 && C + b < n)
            m[R + a][C + b] =
              a >= 0 &&
              a < 7 &&
              b >= 0 &&
              b < 7 &&
              (a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5))
                ? 1
                : 0;
    };
    fin(0, 0);
    fin(0, n - 7);
    fin(n - 7, 0);
    for (r = -2; r < 3; r++)
      for (c = -2; c < 3; c++) m[22 + r][22 + c] = Math.max(Math.abs(r), Math.abs(c)) === 1 ? 0 : 1;
    for (i = 8; i < n - 8; i++) m[6][i] = m[i][6] = i % 2 ? 0 : 1;
    var F = "111011111000100",
      A = [
        [8, 0],
        [8, 1],
        [8, 2],
        [8, 3],
        [8, 4],
        [8, 5],
        [8, 7],
        [8, 8],
        [7, 8],
        [5, 8],
        [4, 8],
        [3, 8],
        [2, 8],
        [1, 8],
        [0, 8],
      ];
    for (i = 0; i < 15; i++) {
      m[A[i][0]][A[i][1]] = +F[i];
      if (i < 7) m[n - 1 - i][8] = +F[i];
      else m[8][n - 15 + i] = +F[i];
    }
    m[n - 8][8] = 1;
    var k = 0,
      up = true;
    for (c = n - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (i = 0; i < n; i++) {
        r = up ? n - 1 - i : i;
        for (var j = 0; j < 2; j++)
          if (m[r][c - j] === null) {
            var v = k < 560 ? (d[k >> 3] >> (7 - (k % 8))) & 1 : 0;
            k++;
            m[r][c - j] = v ^ ((r + c - j) % 2 ? 0 : 1);
          }
      }
      up = !up;
    }
    var p = "";
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (m[r][c]) p += "M" + c + " " + r + "h1v1h-1z";
    return (
      '<svg viewBox="0 0 ' +
      n +
      " " +
      n +
      '" role="img" aria-label="QR code to join this party" shape-rendering="crispEdges"><path fill="#000" d="' +
      p +
      '"/></svg>'
    );
  }
  window.qrText = qr;

  // ---------- sound, only on the TV and only after someone turns it on ----------
  var AC = null,
    tuneT = null,
    SND = function () {
      return AC ? ic("on") + "Sound on" : ic("off") + "Sound off";
    };
  function tone(f, at, len, vol, type) {
    if (!AC) return;
    var o = AC.createOscillator(),
      g = AC.createGain(),
      t = AC.currentTime + at;
    o.type = type || "triangle";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g);
    g.connect(AC.destination);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  var JB = "E1E1E2E1E1E2E1G1C1D1E4F1F1F1F1F1E1E1E1E1D1D1E1D2G2".match(/../g),
    HZ = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 }; // Jingle Bells, 1857
  function tune() {
    clearTimeout(tuneT);
    if (!AC || !S || S.phase !== "lobby") return;
    var t = 0.05;
    JB.forEach(function (x) {
      tone(HZ[x[0]], t, 0.26 * x[1] + 0.25, 0.07);
      tone(HZ[x[0]] * 2, t, 0.3, 0.018, "sine");
      t += 0.26 * x[1];
    });
    tuneT = setTimeout(tune, (t + 1.6) * 1000);
  }
  var chime = function (l) {
    l.forEach(function (f, i) {
      tone(f, i * 0.09, 0.7, 0.09);
    });
  };
  function audio() {
    if (!AC)
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        AC = null;
      }
    if (AC && AC.resume) AC.resume();
  }
  var muted = false;
  function sound() {
    muted = !!AC;
    if (AC) {
      AC.close();
      AC = null;
      clearTimeout(tuneT);
    } else {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        if (AC.resume) AC.resume();
      } catch (e) {
        AC = null;
      }
      tune();
    }
    var b = $("snd");
    if (b) b.innerHTML = SND();
  }

  // ---------- falling snow ----------
  (function () {
    var cv = $("snow"),
      x = cv.getContext("2d"),
      F = [],
      N = TV ? 90 : 36,
      last = 0;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    for (var i = 0; i < N; i++) F.push([Math.random(), Math.random(), 0.5 + Math.random(), Math.random() * 6.28]);
    (function f(t) {
      requestAnimationFrame(f);
      if (t - last < 33) return;
      var dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      var w = innerWidth,
        h = innerHeight;
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      x.clearRect(0, 0, w, h);
      if (S && S.pack === "world" && S.phase !== "none") return;
      x.fillStyle = "rgba(255,255,255,.75)";
      x.beginPath();
      F.forEach(function (p) {
        p[1] += dt * 0.05 * p[2];
        if (p[1] > 1.02) {
          p[1] = -0.02;
          p[0] = Math.random();
        }
        var X = (p[0] + Math.sin(t / 2600 + p[3]) * 0.012) * w,
          r = p[2] * (TV ? h / 420 : 1.7);
        x.moveTo(X + r, p[1] * h);
        x.arc(X, p[1] * h, r, 0, 6.29);
      });
      x.fill();
    })(0);
  })();

  var wake = null;
  function awake() {
    try {
      if (navigator.wakeLock && !wake)
        navigator.wakeLock.request("screen").then(
          function (w) {
            wake = w;
            w.addEventListener("release", function () {
              wake = null;
            });
          },
          function () {}
        );
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      if (S) {
        awake();
        poll();
      }
    }
  });

  // ---------- shared pieces ----------
  var S = null,
    drawn = "",
    busy = false,
    timer = null,
    polling = false,
    fails = 0,
    lastTick = 0,
    revealAt = 0;
  var live = function () {
    return S.players.filter(function (p) {
      return !p.g;
    });
  };
  var ranked = function () {
    var l = S.players.slice().sort(function (a, b) {
      return (b.l > 0) - (a.l > 0) || b.s - a.s || a.n - b.n;
    });
    l.forEach(function (p, i) {
      p.r = i && l[i - 1].s === p.s && l[i - 1].l > 0 === p.l > 0 ? l[i - 1].r : i + 1;
    });
    return l;
  };
  var me = function () {
    return S.players.filter(function (p) {
      return p.me;
    })[0];
  };
  var HEART =
    "M12 21C5 15 2 12 2 7.500C2 4.500 4.300 2.500 7 2.500C9 2.500 11 3.600 12 5.500C13 3.600 15 2.500 17 2.500C19.700 2.500 22 4.500 22 7.500C22 12 19 15 12 21Z";
  var hearts = function (p) {
    var s = "";
    for (var i = 0; i < 3; i++)
      s +=
        '<svg class="ht' +
        (i < p.l ? "" : " no") +
        '" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        HEART +
        '"/></svg>';
    return (
      '<span class="hts" role="img" aria-label="' +
      (p.l ? p.l + (p.l === 1 ? " life" : " lives") : "out") +
      '">' +
      s +
      "</span>"
    );
  };
  // whoever made the party can take someone off the list: a phone that died, a name nobody wants on the TV
  var chips = function () {
    return live()
      .map(function (p) {
        if ((TV || st.host === S.code) && !p.me)
          return (
            '<button class="chip" data-kick="' +
            p.n +
            '" aria-label="' +
            esc(p.nm) +
            '. Press to remove">' +
            av(p) +
            " " +
            esc(p.nm) +
            "</button>"
          );
        return '<span class="chip">' + av(p) + " " + esc(p.nm) + "</span>";
      })
      .join("");
  };
  var lead = function () {
    var m = me();
    return TV || (m && S.lead === m.n);
  };
  var seg = function () {
    return (
      '<div class="seg" role="group" aria-label="Question pack">' +
      Object.keys(PACK)
        .map(function (k) {
          return '<button data-pack="' + k + '" aria-pressed="' + (S.pack === k) + '">' + PACK[k] + "</button>";
        })
        .join("") +
      "</div>"
    );
  };
  // awards are earned: if nobody did it, nobody gets it
  function awards() {
    var s = S.stats || {},
      l = ranked(),
      got = {},
      best = function (t, f, min) {
        var b = null,
          v = min;
        l.forEach(function (p) {
          var x = s[p.n],
            y = x ? f(x, p) : -1;
          if (!got[p.n] && y > v) {
            v = y;
            b = p;
          }
        });
        if (b) got[b.n] = t;
      };
    if (l[0] && l[0].l) got[l[0].n] = "Quiz champion";
    best(
      "Won a life back",
      function (x, p) {
        return p.bk;
      },
      0
    );
    best(
      "Didn’t drop a life",
      function (x, p) {
        return p.l === 3 ? 1 : 0;
      },
      0
    );
    best(
      "Quickest thinker",
      function (x) {
        return x.r > 3 ? 20000 - x.ms : -1;
      },
      0
    );
    best(
      "Longest streak",
      function (x) {
        return x.st;
      },
      3
    );
    best(
      "Most right answers",
      function (x) {
        return x.r;
      },
      5
    );
    return got;
  }
  var LET = ["A", "B", "C", "D"],
    place = function (n) {
      return n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
    };
  function podium(l, aws) {
    var o = [1, 0, 2];
    return (
      '<div class="pod">' +
      o
        .map(function (i) {
          var p = l[i];
          return p
            ? '<div class="p' +
                (i + 1) +
                '"><span class="av">' +
                av(p) +
                "</span><b>" +
                esc(p.nm) +
                "</b>" +
                p.s.toLocaleString() +
                (aws && aws[p.n]
                  ? "<small>" + aws[p.n] + "</small>"
                  : aws && !p.l
                    ? "<small>Out of lives</small>"
                    : "") +
                "</div>"
            : "<span></span>";
        })
        .join("") +
      "</div>"
    );
  }
  function boardList(l, k) {
    return (
      '<ol class="board">' +
      l
        .slice(0, k)
        .map(function (p) {
          return (
            '<li class="' +
            (p.me ? "me" : "") +
            (p.l ? "" : " out") +
            '"><span class="pos">' +
            (p.l ? p.r : "–") +
            '</span><span class="nm">' +
            av(p) +
            " " +
            esc(p.nm) +
            "</span>" +
            hearts(p) +
            (p.p ? '<span class="up">+' + p.p + "</span>" : "") +
            "<span>" +
            p.s.toLocaleString() +
            "</span></li>"
          );
        })
        .join("") +
      "</ol>"
    );
  }
  async function act(a, p) {
    if (busy) return;
    busy = true;
    try {
      var r = await api("wp_party_act", { p_code: st.code, p_token: st.token, p_act: a, p_pack: p || null });
      if (!r.ok && $("msg"))
        $("msg").textContent = r.why === "nobody has joined yet" ? "Someone needs to join on their phone first." : "";
    } catch (e) {
      if ($("msg")) $("msg").textContent = e.message;
    }
    busy = false;
    poll();
  }
  app.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b || b.disabled) return;
    if (b.dataset.kick) {
      if (b.dataset.sure) act("kick", b.dataset.kick);
      else {
        b.dataset.sure = 1; // two presses here too
        b.textContent = "Remove " + b.textContent.trim() + "?";
        setTimeout(function () {
          if ($("ch")) $("ch").dataset.h = ""; // changed your mind: the name comes back
        }, 4000);
      }
    } else if (b.dataset.pack) act("pack", b.dataset.pack);
    else if (b.dataset.act === "stop" && !b.dataset.sure) {
      b.dataset.sure = 1; // ending a game takes two presses
      b.textContent = "Press again to end it";
    } else if (b.dataset.act) {
      if ((TV || st.host === S.code) && b.dataset.act === "start" && !muted) audio();
      act(b.dataset.act);
    } else if (b.id === "snd") sound();
  });

  // ---------- drawing ----------
  var qhead = function () {
    return (
      '<div class="top"><span>Question <b>' +
      (S.k + 1) +
      "</b> of " +
      NQ +
      (S.k === NQ - 1 ? " · double points" : "") +
      "</span>"
    );
  };
  var qbody = function () {
    return "<h2>" + esc(S.q) + "</h2>" + visual();
  };
  // lives as they stood while the question was open, so the reveal knows who has just fallen
  var WAS = {},
    DEAD = [];
  function draw() {
    if (!TV && !me()) {
      // taken off the list, or left on another tab. Forget the seat, so the form isn't redrawn while they type
      var c = st.code;
      delete st.code;
      delete st.player;
      save();
      return joinForm("You’re not in this party any more. You can join again.", c);
    }
    if (S.phase === "ask" || S.phase === "ready")
      S.players.forEach(function (x) {
        WAS[x.n] = x.l;
      });
    if (S.phase === "reveal") {
      DEAD = [];
      live()
        .filter(function (x) {
          return WAS[x.n] > 0;
        })
        .forEach(function (x, i) {
          if (!x.l) DEAD.push(i);
        });
    }
    var key = [
      S.phase,
      S.k,
      S.game,
      S.phase === "lobby" || S.phase === "done" ? S.pack : "",
      S.phase === "lobby" || S.phase === "done" ? lead() : "",
    ].join();
    if (key !== drawn) {
      stopTune();
      var was = drawn.split(",")[0];
      drawn = key;
      (TV ? drawTV : drawPhone)(was);
      if (!TV) say();
    }
    update();
  }
  // for people who listen to the page: say what has just changed
  function say() {
    var p = S.phase,
      m = me();
    if (p === "ask") $("say").textContent = "Question " + (S.k + 1) + ". " + S.q;
    else if (p === "done") $("say").textContent = "The quiz is over. You scored " + m.s + ".";
  }
  // on a laptop, A to D or 1 to 4 pick an answer
  document.addEventListener("keydown", function (e) {
    if (TV || !e.key || !S || S.phase !== "ask" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    var i = "abcd".indexOf(e.key.toLowerCase());
    if (i < 0 || e.key.length > 1) i = "1234".indexOf(e.key);
    var b = app.querySelectorAll(".opt")[i];
    if (b && !b.disabled) b.click();
  });
  function drawTV(was) {
    var p = S.phase,
      l = ranked();
    if (p === "lobby") {
      app.innerHTML =
        '<div class="lob"><div><h1>' +
        (S.pack === "xmas" ? "Christmas<br>quiz party" : "World<br>quiz party") +
        '</h1><p class="how">Everyone plays on their own phone. Ten questions, three lives. Get one wrong and you lose a life. The faster you’re right, the more you score.</p></div>' +
        '<div class="side">' +
        HOLE +
        '<div class="who"><div class="chips" id="ch"></div></div></div>' +
        '<div><div class="joincard"><div class="qr">' +
        qr(SITE + "/play?c=" + S.code) +
        '</div><div><div class="url">Scan, or go to<br>' +
        SITE.replace(/^https?:\/\//, "") +
        '/play</div><div class="code d">' +
        S.code +
        '</div></div></div><div class="acts"><button class="pri" data-act="start" id="go">Start</button>' +
        seg() +
        '<button class="sec" id="snd">' +
        SND() +
        '</button></div><p class="err" id="msg" role="alert"></p>' +
        (Math.min(innerWidth, innerHeight) < 600 && "ontouchstart" in window
          ? '<p class="onphone">This page is for a TV or laptop. <a href="../play?new">Play on this phone instead</a></p>'
          : "") +
        "</div></div>";
      $("go").focus();
      tune();
    } else if (p === "ready" || p === "ask") {
      var body =
        '<div class="play">' +
        qhead() +
        '<b id="an"></b><span>Join: <b>' +
        S.code +
        '</b></span></div><div class="bar" id="br"><i id="tb"></i></div><div class="mid"><div>' +
        qbody() +
        "</div>" +
        (kind() === "pic" ? "<i></i>" : HOLE) +
        '</div><div class="opts" id="op"><p class="ready">Get ready…</p></div></div>';
      if (was !== "ready" || p === "ready") {
        app.innerHTML = body;
        world(
          "partyAsk",
          S.k,
          NQ,
          isFlag(),
          live().filter(function (x) {
            return x.l > 0;
          }).length
        );
      }
      if (p === "ask") {
        $("op").innerHTML = S.opts
          .map(function (o, i) {
            return '<div class="opt"><i>' + LET[i] + "</i>" + esc(o) + "</div>";
          })
          .join("");
        if (kind() !== "tune") chime([523, 659]);
        begin();
      }
    } else if (p === "reveal") {
      var ok = S.counts[S.right],
        best = S.players.slice().sort(function (a, b) {
          return b.p - a.p;
        })[0],
        note = ok
          ? ok === 1
            ? "Only one of you got it"
            : ok + " got it" + (best && best.p ? ". Fastest: " + best.nm : "")
          : "Nobody got it. Everyone loses a life";
      var fell = S.players.filter(function (x) {
          return !x.g && !x.l && WAS[x.n] > 0;
        }),
        rose = S.players.filter(function (x) {
          return !x.g && x.l && WAS[x.n] === 0;
        }),
        names = function (a) {
          return a
            .map(function (x) {
              return x.nm;
            })
            .join(" and ");
        };
      if (rose.length) note = names(rose) + (rose.length > 1 ? " fight their way back in!" : " fights back in!");
      showReveal(note, function () {
        app.innerHTML =
          '<div class="play rv">' +
          qhead() +
          "<b></b><span>Join: <b>" +
          S.code +
          "</b></span></div><h2>" +
          esc(S.q) +
          '</h2><div><div class="opts">' +
          optRows() +
          '</div><div class="acts"><button class="sec" data-act="next" id="nx">' +
          nextLabel() +
          "</button></div>" +
          HOLE +
          "</div><div>" +
          boardList(l, 6) +
          '<button class="quiet" data-act="stop">End game</button></div></div>';
        $("nx").focus();
      });
      chime(ok ? [523, 659, 784, 1047] : [392, 330, 262]);
    } else if (p === "done") {
      var aws = awards();
      app.innerHTML =
        '<div class="done"><div><h1>' +
        (l[0] && l[0].l ? esc(l[0].nm) + " wins!" : "The quiz wins") +
        '</h1><p class="tog">' +
        (l[0] && l[0].l
          ? l.length < 2
            ? "Ten questions survived"
            : "<b>" +
              l.filter(function (x) {
                return x.l;
              }).length +
              "</b> of " +
              l.length +
              " survived"
          : "Nobody had a life left at the end. Rematch?") +
        "</p></div>" +
        '<div style="align-self:end">' +
        podium(l, aws) +
        '</div><div><p class="rest">' +
        l
          .slice(3, 11)
          .map(function (x) {
            return (
              '<span class="aw">' +
              av(x) +
              "<b>" +
              esc(x.nm) +
              "</b> " +
              (aws[x.n] || (x.l ? x.s.toLocaleString() : "out")) +
              "</span>"
            );
          })
          .join("") +
        '</p><div class="acts"><button class="pri" data-act="start" id="go">Play again</button>' +
        seg() +
        '</div><p class="err" id="msg" role="alert"></p></div></div>';
      $("go").focus();
      world("partyEnd");
      chime([523, 659, 784, 1047, 1319, 1568]);
    }
  }
  // the game moves on by itself 12 seconds after a question closes, so the button says how long that is
  function nextLabel() {
    var s = Math.max(0, Math.ceil((Date.parse(S.closes) + 12000 - now()) / 1000));
    return (S.k === NQ - 1 ? "See the winner" : "Next question") + (s ? " (" + s + ")" : "");
  }
  function optRows() {
    return S.opts
      .map(function (o, i) {
        return (
          '<div class="opt ' +
          (i === S.right ? "ok" : "no") +
          '"><i>' +
          LET[i] +
          "</i>" +
          esc(o) +
          "<em>" +
          (S.counts[i] || "") +
          "</em></div>"
        );
      })
      .join("");
  }
  // the planet turns into the answer first (about 4.6 s), then the scores appear. No planet, or joined late: straight to the scores.
  function showReveal(note, after) {
    var left = Date.parse(S.closes) + 5700 - now(),
      k = S.k;
    if (window.World && window.World.ok && !document.body.classList.contains("noglobe") && left > 3400) {
      world("partyReveal", {
        id: S.id,
        look: S.look,
        answer: S.answer,
        svg: isFlag() ? drawFlag(S.spec) : null,
        plain: S.pack === "xmas" ? ["xred", "xsnow", "xgreen", "xpud"][k % 4] : null,
        note: note,
        ms: left,
        dead: DEAD,
        left: live().filter(function (x) {
          return x.l > 0;
        }).length,
      });
      setTimeout(function () {
        if (S && S.k === k && S.phase === "reveal") after();
      }, 400);
    } else after();
  }
  function drawPhone(was) {
    var p = S.phase,
      m = me(),
      l = ranked(),
      solo = st.host === S.code;
    if (solo) globe();
    var mine =
        m &&
        l.filter(function (x) {
          return x.me;
        })[0],
      start = lead()
        ? seg() +
          '<button class="wide pri" data-act="start" id="go">' +
          (p === "done" ? "Play again" : "Start the quiz") +
          '</button><p class="err" id="msg" role="alert"></p>'
        : '<p style="text-align:center;margin-top:16px">' +
          (p === "done"
            ? "Waiting for the next game…"
            : "Waiting for " +
              esc(
                (
                  S.players.filter(function (x) {
                    return x.n === S.lead;
                  })[0] || { nm: "the host" }
                ).nm
              ) +
              " or the TV to press start.") +
          "</p>";
    if (p === "lobby") {
      app.innerHTML =
        '<div class="top"><span class="d mark">1 in 100</span><span>Party <b>' +
        S.code +
        "</b></span></div>" +
        (solo
          ? '<div class="card"><p style="text-align:center">Friends can join with this code</p><div class="codeb d">' +
            S.code +
            '</div><button class="wide sec" id="cp">Copy the invite link</button></div>'
          : "") +
        '<div class="mid2"><div class="av">' +
        av(m) +
        '</div><h1 style="margin-top:0">You’re in, ' +
        esc(m.nm) +
        "!</h1>" +
        (solo ? "" : "<p>Look for yourself on the TV.</p>") +
        '<div class="chips" id="ch" style="text-align:center"></div>' +
        start +
        '</div><button class="wide sec" id="lv">Leave</button>';
      $("lv").onclick = leave;
      if ($("cp"))
        $("cp").onclick = function () {
          var u = SITE + "/play?c=" + S.code,
            b = this;
          (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(
            function () {
              b.textContent = "Link copied";
            },
            function () {
              b.textContent = u;
            }
          );
        };
    } else if (p === "ready" || p === "ask") {
      if (was !== "ready" || p === "ready") {
        app.innerHTML =
          qhead() +
          "<span>" +
          hearts(m) +
          " " +
          av(m) +
          " " +
          m.s.toLocaleString() +
          '</span></div><div class="bar" id="br"><i id="tb"></i></div>' +
          (solo && kind() !== "pic" ? HOLE : "") +
          qbody() +
          '<div class="opts" id="op"></div><p id="sta" role="status" style="text-align:center;min-height:1.5em;margin-top:12px">Get ready…</p>';
        window.scrollTo(0, 0);
        if (solo)
          world(
            "partyAsk",
            S.k,
            NQ,
            isFlag(),
            live().filter(function (x) {
              return x.l > 0;
            }).length
          );
      }
      if (p === "ask") {
        $("op").innerHTML = S.opts
          .map(function (o, i) {
            return '<button class="opt" data-i="' + i + '"><i>' + LET[i] + "</i>" + esc(o) + "</button>";
          })
          .join("");
        $("sta").textContent = "";
        begin();
        if ($("pl"))
          $("pl").onclick = function () {
            audio();
            playTune(true);
          };
        var bs = $("op").querySelectorAll(".opt");
        var mark = function (i) {
          Array.prototype.forEach.call(bs, function (b, j) {
            b.disabled = true;
            b.classList.add(j === i ? "mine" : "dim");
          });
          $("sta").textContent = "Locked in. Waiting for everyone…";
        };
        var unmark = function () {
          Array.prototype.forEach.call(bs, function (b) {
            b.disabled = b.classList.contains("gone");
            b.classList.remove("mine", "dim");
          });
        };
        (S.hide || []).forEach(function (i) {
          bs[i].disabled = true;
          bs[i].className += " gone";
        });
        if (S.mine !== null && S.mine !== undefined) mark(S.mine);
        Array.prototype.forEach.call(bs, function (b, i) {
          b.onclick = async function () {
            var k = S.k;
            mark(i);
            $("sta").textContent = "Sending…";
            try {
              if (navigator.vibrate) navigator.vibrate(20);
            } catch (e) {}
            for (var t = 0; t < 3; t++)
              try {
                var r = await api("wp_party_answer", { p_player: st.player, p_token: st.token, p_k: k, p_pick: i });
                if (S && S.k === k && S.phase === "ask" && $("sta"))
                  $("sta").textContent =
                    !r.ok && r.why === "closed" ? "Too late, time was up." : "Locked in. Waiting for everyone…";
                break;
              } catch (e) {
                if (!S || S.k !== k || S.phase !== "ask" || !$("sta")) break;
                if (t === 2) {
                  unmark();
                  $("sta").textContent = "That didn’t reach the server. Tap your answer again.";
                }
                await new Promise(function (z) {
                  setTimeout(z, 500);
                });
              }
            poll();
          };
        });
      }
    } else if (p === "reveal") {
      var had = S.mine !== null && S.mine !== undefined,
        good = had && S.mine === S.right,
        v = function () {
          app.innerHTML =
            qhead() +
            "<span>" +
            hearts(m) +
            " " +
            av(m) +
            " " +
            m.s.toLocaleString() +
            '</span></div><div class="mid2"><div class="verdict d">' +
            (good ? "Right" : had ? "Wrong" : "Too slow") +
            "</div>" +
            (m.p ? '<div class="pts d">+' + m.p + "</div>" : "") +
            '<div class="bigh">' +
            hearts(m) +
            "</div>" +
            '<p style="margin-top:14px">The answer was <b style="color:#fff">' +
            esc(S.answer) +
            "</b></p>" +
            "<p>" +
            fate(m, good) +
            "</p>" +
            (m.l && l.length > 1 ? "<p>You’re " + place(mine.r) + " of " + l.length + ".</p>" : "") +
            (solo ? HOLE + boardList(l, 5) : "") +
            "</div>" +
            (lead()
              ? '<button class="wide sec" data-act="next" id="nx">' +
                nextLabel() +
                "</button>" +
                (solo ? '<button class="wide quiet" data-act="stop">End game</button>' : "")
              : "");
        };
      if (solo) showReveal(good ? "Right" + (m.p ? ". +" + m.p : "") : had ? "Wrong" : "Too slow", v);
      else {
        var k0 = S.k,
          w = Date.parse(S.closes) + 3000 - now(),
          show = function () {
            if (S && S.k === k0 && S.phase === "reveal") {
              v();
              feel();
            }
          };
        if (w > 300) {
          app.innerHTML =
            '<div class="mid2"><div class="av">' + ic("tv") + '</div><div class="verdict d">Eyes on the TV</div></div>';
          setTimeout(show, w);
        } else show();
      }
      function feel() {
        $("say").textContent = (good ? "Right." : had ? "Wrong." : "Too slow.") + " The answer was " + S.answer + ".";
        try {
          if (navigator.vibrate) navigator.vibrate(good ? [30, 60, 30] : 20);
        } catch (e) {}
      }
      if (solo) feel();
    } else if (p === "done") {
      var aws = awards();
      app.innerHTML =
        '<div class="top"><span class="d mark">1 in 100</span><span>Party <b>' +
        S.code +
        '</b></span></div><div class="mid2"><div class="av">' +
        av(m) +
        '</div><h1 style="margin-top:0">' +
        (!m.l ? "You’re out" : mine.r === 1 ? "You won!" : "You came " + place(mine.r)) +
        "</h1><p>" +
        (S.stats && S.stats[m.n] ? S.stats[m.n].r + " right, " : "") +
        m.s.toLocaleString() +
        " points" +
        (aws[m.n] ? ". " + aws[m.n] + "." : ".") +
        "</p>" +
        (solo ? HOLE : "") +
        (l.length > 1 ? podium(l, aws) : "") +
        "</div>" +
        start +
        '<button class="wide sec" id="lv">Leave</button><p class="foot" style="text-align:center"><a href="../" style="color:#9fc0ff">Play the world online</a></p>';
      $("lv").onclick = leave;
      if (solo) world("partyEnd");
    }
  }
  function fate(m, good) {
    var w = WAS[m.n];
    if (w === 0 && m.l) return "Two in a row. You’ve won a life back.";
    if (!m.l)
      return w > 0
        ? "That was your last life. You’re out. Get two in a row right to win one back."
        : good
          ? "One more right in a row and you’re back in."
          : "Still out. Two right in a row wins a life back.";
    return good
      ? S.k === NQ - 1
        ? ""
        : m.l === 1
          ? "Still on your last life."
          : ""
      : m.l === 1
        ? "One life left. No more mistakes."
        : m.l + " lives left.";
  }
  function update() {
    var c = $("ch"),
      h;
    if (c) {
      h = chips();
      if (c.dataset.h !== h) {
        if (TV && AC && c.dataset.h !== undefined) chime([784, 988]);
        c.dataset.h = h;
        c.className = "chips" + (live().length > 20 ? " crowd" : live().length > 9 ? " many" : "");
        c.innerHTML = h || (TV ? '<span class="chip">Waiting for the first phone…</span>' : "");
      }
    }
    if ((TV || st.host === S.code) && S.phase === "lobby") world("party", live().length);
    var n = live().length;
    if (S.phase === "lobby" && $("go")) $("go").textContent = n > 1 ? "Start with " + n + " players" : "Start";
    if (TV && $("an") && S.phase === "ask")
      $("an").textContent =
        live().filter(function (p) {
          return p.a;
        }).length +
        " of " +
        live().length +
        " answered";
  }
  setInterval(function () {
    if (S && S.phase === "reveal" && $("nx") && $("nx").textContent !== nextLabel()) $("nx").textContent = nextLabel();
    if (!S || (S.phase !== "ask" && S.phase !== "ready")) return;
    var tb = $("tb"),
      o = Date.parse(S.opens),
      c = Date.parse(S.closes),
      t = now();
    if (!tb) return;
    var f = S.phase === "ready" ? 1 : Math.max(0, Math.min(1, (c - t) / 20000));
    tb.style.transform = "scaleX(" + f + ")";
    $("br").className = "bar" + (S.phase === "ask" && f < 0.25 ? " low" : "");
    if (TV && S.phase === "ask" && c - t < 5000 && c > t) {
      var s = Math.ceil((c - t) / 1000);
      if (s !== lastTick) {
        lastTick = s;
        tone(880, 0, 0.12, 0.06, "sine");
      }
    }
    if ((S.phase === "ready" && t > o + 60) || (S.phase === "ask" && t > c + 760)) poll();
  }, 100);

  // ---------- keeping in step with the server ----------
  async function poll() {
    if (polling || !st.code) return;
    polling = true;
    clearTimeout(timer);
    try {
      var s = await api("wp_party", { p_code: st.code, p_player: st.player || null });
      fails = 0;
      $("net").hidden = true;
      if (s.phase === "none") {
        S = null;
        if (TV) {
          // this TV remembered a party that has since been cleared away: make a new one, and show it
          delete st.code;
          save();
          polling = false;
          if (await create()) poll();
          return;
        } else {
          var c = st.code;
          delete st.code;
          delete st.player;
          save();
          joinForm(c ? "That party has finished." : "");
        }
        polling = false;
        return;
      }
      if (st.code) {
        S = s;
        draw();
      }
    } catch (e) {
      fails++;
      if (fails > 1) {
        $("net").textContent = "Lost the connection. Trying again…";
        $("net").hidden = false;
      }
    }
    polling = false;
    clearTimeout(timer);
    if (st.code)
      timer = setTimeout(
        function () {
          if (TV || document.visibilityState === "visible") poll();
          else timer = setTimeout(poll, 3000);
        },
        fails
          ? Math.min(8000, 1000 * fails)
          : S && (S.phase === "ask" || S.phase === "ready")
            ? 900
            : S && S.phase === "done"
              ? 2500
              : 1300
      );
  }
  async function create() {
    app.innerHTML = '<div style="align-self:center;text-align:center"><h2>Setting up your party…</h2></div>';
    try {
      var r = await api("wp_party_create", { p_token: st.token, p_pack: DEF });
      st.code = r.code;
      save();
      drawn = "";
      return true;
    } catch (e) {
      app.innerHTML =
        '<div style="align-self:center;text-align:center"><h2>Couldn’t set up a party</h2><p class="how" style="margin:12px 0">' +
        esc(e.message) +
        '</p><button class="pri" id="rt">Try again</button></div>';
      $("rt").onclick = go;
      $("rt").focus();
      return false;
    }
  }
  function leave() {
    act("leave");
    delete st.code;
    delete st.player;
    delete st.host;
    save();
    S = null;
    clearTimeout(timer);
    world("off");
    history.replaceState(null, "", location.pathname); // don't walk straight back in through the link
    joinForm("");
  }
  function joinForm(msg, code) {
    drawn = "";
    var fresh = /[?&]new\b/.test(location.search) && !msg; // came here to start a game on this phone, not to join one
    var scanned = !msg && (/[?&]c=([A-Za-z]{4})/.exec(location.search) || [])[1], // the TV's code came with the link
      c = scanned || code || (msg ? "" : st.code) || "";
    S = null;
    if (!st.player) delete st.code;
    clearTimeout(timer);
    app.innerHTML =
      '<a class="d mark" href="../">1 in 100</a>' +
      (fresh
        ? '<h1>Start a quiz</h1><p>No TV needed. Pick a name, then send friends the code so they can join on their own phones.</p><form id="jf">'
        : "<h1>" +
          (scanned ? "What’s your name?" : "Join the party") +
          "</h1><p>" +
          (scanned
            ? 'You’re joining party <b style="color:#ffd23f">' +
              esc(c.toUpperCase()) +
              "</b>. Your phone is your buzzer."
            : "Type the code on the TV. Your phone is your buzzer.") +
          '</p><form id="jf"><label for="code"' +
          (scanned ? " hidden" : "") +
          ">Party code</label><input " +
          (scanned ? 'type="hidden" ' : "") +
          'id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' +
          esc(c.toUpperCase()) +
          '">') +
      '<label for="nm">Your name</label><input id="nm" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" value="' +
      esc(st.nick || "") +
      '"><label class="kid"><input type="checkbox" id="kd"' +
      (st.kid ? " checked" : "") +
      '><span><b>Under 10?</b>Two wrong answers disappear. Everything else is the same.</span></label><p class="err" id="jm" role="alert" style="margin-top:8px">' +
      esc(msg) +
      '</p><button class="wide pri" id="jb">' +
      (fresh ? "Set it up" : "Join") +
      "</button></form>" +
      (scanned ? "<div hidden>" : '<div class="card">') +
      '<p><b style="color:#fff">Want it on your TV?</b> Open <b style="color:#fff">' +
      SITE.replace(/^https?:\/\//, "") +
      '/tv</b> in the TV’s web browser, or on a laptop plugged into it.</p><button class="wide sec" id="nt">' +
      (fresh ? "Join with a code instead" : "No TV? Play on this phone") +
      "</button></div>";
    (c || fresh ? $("nm") : $("code")).focus();
    var enter = async function (code) {
      var b = $("jb");
      b.disabled = true;
      $("jm").textContent = "";
      st.nick = $("nm").value.trim();
      st.kid = $("kd").checked;
      save();
      try {
        if (!st.nick) throw new Error("Type your name first.");
        if (!code) {
          var r0 = await api("wp_party_create", { p_token: st.token, p_pack: DEF });
          code = r0.code;
          st.host = code;
        }
        if (!/^[A-Za-z]{4}$/.test(code)) throw new Error("The code is the 4 letters on the TV.");
        var r = await api("wp_party_join", { p_code: code, p_token: st.token, p_nick: st.nick, p_kid: !!st.kid });
        st.code = r.code;
        st.player = r.player;
        save();
        drawn = "";
        polling = false;
        awake();
        await poll();
      } catch (e) {
        if ($("jm")) {
          $("jm").textContent = e.message;
          b.disabled = false;
        }
      }
    };
    $("jf").onsubmit = function (e) {
      e.preventDefault();
      enter(fresh ? "" : $("code").value.trim());
    };
    $("nt").onclick = function () {
      history.replaceState(null, "", fresh ? "?" : "?new");
      joinForm("");
    };
  }
  async function go() {
    if (TV) {
      globe();
      awake();
      if (st.code || (await create())) poll();
      return;
    }
    var q = (/[?&]c=([A-Za-z]{4})/.exec(location.search) || [])[1];
    if (st.code && st.player && (!q || q.toUpperCase() === st.code)) {
      awake();
      app.innerHTML = '<p style="margin:auto">Rejoining…</p>';
      return poll();
    }
    delete st.code;
    delete st.player;
    joinForm("");
  }
  go();
})();
