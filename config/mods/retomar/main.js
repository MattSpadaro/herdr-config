// retomar: when Herdr opens, reopens what each local terminal was running before
// a reboot (Claude conversations, resume.cmd labels). The work is in ~/.local/bin/retomar-claudes.
import { View, div } from "gpui-kit";
import { exec, home, checking, notify } from "herdr";

export default class Retomar extends View {
  init(_props, cx) {
    if (checking()) return;
    cx.spawn(async () => {
      const r = await exec(`${home()}/.local/bin/retomar-claudes`, []);
      const n = r.stdout.trim() ? r.stdout.trim().split("\n").length : 0;
      if (n) notify({ title: "Retomar", body: `${n} aba(s) retomada(s)` });
      if (r.code) notify({ title: "Retomar falhou", body: r.stderr.slice(0, 200), level: "error" });
    });
  }
  render() { return div(); }
}
