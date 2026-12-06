// retomar: reopens what a terminal was running before a reboot (Claude conversations,
// resume.cmd labels). The work is in ~/.local/bin/retomar-claudes.
// Local terminals: all of them when Herdr opens. Other machines' (the notebook, short on
// memory): only the one you open, so nothing runs there until you look at it.
// Also brings conversations started from the Claude app on another machine, as tabs (~/.local/bin/trazer-celular).
import { View, div } from "gpui-kit";
import { exec, home, checking, notify, focused, machines, terminals } from "herdr";

const PHONE_MS = 5 * 60 * 1000;

export default class Retomar extends View {
  init(_props, cx) {
    if (checking()) return;
    this.tried = new Set(); // once per terminal until its machine drops: a resume that is still starting shows a shell too
    this.phoneAt = {}; // machine -> last look for phone conversations
    this.run(cx, []);
    cx.timer.every(1000, (cx) => {
      const ready = new Set(machines().filter((m) => m.layout === "ready").map((m) => m.name));
      const up = (t) => ready.has(t.split("/")[0]);
      for (const t of this.tried) if (!up(t)) this.tried.delete(t); // it may come back from a reboot
      for (const m of ready) if (m && Date.now() - (this.phoneAt[m] ?? 0) > PHONE_MS) this.bring(cx, m);
      const t = focused()?.terminal;
      if (!t || !t.includes("/") || this.tried.has(t) || !up(t)) return;
      if (!terminals().some((x) => x.address === t && x.state === "live")) return;
      this.tried.add(t);
      this.run(cx, [t]);
    });
  }

  run(cx, addresses) {
    cx.spawn(async () => {
      const r = await exec(`${home()}/.local/bin/retomar-claudes`, addresses);
      const n = r.stdout.trim() ? r.stdout.trim().split("\n").length : 0;
      if (n && !addresses.length) notify({ title: "Retomar", body: `${n} aba(s) retomada(s)` });
      if (r.code) notify({ title: "Retomar falhou", body: r.stderr.slice(0, 200), level: "error" });
    });
  }

  bring(cx, machine) {
    const first = !this.phoneAt[machine];
    this.phoneAt[machine] = Date.now();
    cx.spawn(async () => {
      const r = await exec(`${home()}/.local/bin/trazer-celular`, [machine]);
      const n = r.stdout.trim() ? r.stdout.trim().split("\n").length : 0;
      if (n) notify({ title: "Celular", body: `${n} conversa(s) do celular em ${machine}` });
      if (r.code && first) notify({ title: "Celular falhou", body: r.stderr.slice(0, 200), level: "error" });
    });
  }

  render() { return div(); }
}
