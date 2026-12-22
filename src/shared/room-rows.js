// What the server needs to know about each of a room's 11 questions: which option is right, and how the bots did.
// These rows are secret until the question closes, so they only ever go into the database.
function roomRows(p, answers) {
  return p.qs.map((q, k) => {
    const right = q.opts.indexOf(answers[q.id]);
    if (right < 0) throw new Error("key mismatch " + q.id);
    const inRoom = p.bots.filter((b) => b.out >= k),
      counts = [0, 0, 0, 0],
      out = {};
    inRoom.forEach((b) => {
      counts[botPick(b, k, right)]++;
      if (b.out === k) out[b.c] = (out[b.c] || 0) + 1;
    });
    return { k, right, bot_counts: counts, bots_in: inRoom.length, bot_out: out };
  });
}
