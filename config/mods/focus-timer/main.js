// The focus timer, a movable window opened by the clock button in chowdr-herdr-ctrl.
// State lives in shared("focus-timer.state"); chowdr-herdr-ctrl shows the countdown, ends it and rings.
import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex, InputState, Input } from "gpui-base";
import { props, closeOverlay, theme, shared, setShared } from "herdr";

// { task, total, ends } running, { task, total, left } paused, { task, total, ringing: true } done, null idle
const KEY = "focus-timer.state";
const MIN = 60000;
const remaining = (s) => !s || s.ringing ? 0 : s.ends ? Math.max(0, s.ends - Date.now()) : s.left;
const clock = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const stop = (_e, cx) => cx.stop_propagation(); // a press the controls don't stop drags the window

export default class FocusTimer extends View {
  init(_props, cx) {
    this.minutes = 25;
    this.input = InputState.new({ value: shared(KEY)?.task ?? "", placeholder: "No que vou focar" });
    this.input.on("submit", () => this.start());
    this.input.focus();
    cx.timer.after(600, () => this.input.focus());
    cx.timer.every(500, (cx) => { if (shared(KEY)?.ends) cx.notify(); });
  }

  start() {
    const total = this.minutes * MIN;
    setShared(KEY, { task: this.input.value().trim(), total, ends: Date.now() + total });
  }

  // Reads the state at click time (the render's copy can be stale or already ended); fn returns the new state or false.
  change(fn) {
    const cur = shared(KEY);
    const next = cur && !cur.ringing && fn(cur);
    if (next) setShared(KEY, next);
  }

  render() {
    const t = theme(), s = shared(KEY);
    const btn = (id, text, primary, action) => h_flex().id(id).h(30).px(12).items_center().justify_center().rounded(7)
      .border_1().border_color(primary ? t.solid : t.input).bg(primary ? t.solid : t.raised)
      .text_color(primary ? t.solid_foreground : t.foreground).text_size(12).cursor_pointer()
      .hover((st) => st.opacity(0.88)).on_mouse_down("left", stop).on_click(action).child(text);
    const step = (fn) => (_e, cx) => { fn(); cx.notify(); };
    const preset = (m) => btn(`ft-${m}`, String(m), this.minutes === m, step(() => { this.minutes = m; }));
    const root = v_flex().id("focus-timer").size_full().p(16).gap(12).bg(t.popover).text_color(t.foreground)
      .child(h_flex().items_center().child(div().flex_1().text_size(14).font_semibold().child("Foco"))
        .child(div().id("ft-close").cursor_pointer().text_color(t.dim).hover((st) => st.text_color(t.foreground))
          .on_mouse_down("left", stop).on_click(() => closeOverlay(props().overlay))
          .child(svg("mods/workspace-chrome/x.svg").size(13))));
    if (!s) return root
      .child(div().on_mouse_down("left", stop).child(Input.new(this.input).h(34).px(10).rounded(8).border_1().border_color(t.input).bg(t.background).text_size(12.5)))
      .child(h_flex().gap(6).items_center().child(preset(25)).child(preset(50)).child(preset(90)).child(div().text_size(11).text_color(t.dim).child("min")))
      .child(h_flex().gap(10).items_center().justify_center()
        .child(btn("ft-minus", "−", false, step(() => { this.minutes = Math.max(5, this.minutes - 5); })))
        .child(div().w(70).text_center().text_size(13).child(`${this.minutes} min`))
        .child(btn("ft-plus", "+", false, step(() => { this.minutes = Math.min(240, this.minutes + 5); }))))
      .child(btn("ft-start", "Começar", true, () => this.start()));
    if (s.ringing) return root
      .when(Boolean(s.task), (el) => el.child(div().text_size(12).text_color(t.muted).child(s.task)))
      .child(div().text_center().text_size(24).font_semibold().text_color(t.done).child("Acabou!"))
      .child(btn("ft-silence", "Parar alarme", true, () => setShared(KEY, null)));
    const left = remaining(s);
    const done = Math.min(1, 1 - left / s.total);
    return root
      .when(Boolean(s.task), (el) => el.child(div().text_size(12).text_color(t.muted).child(s.task)))
      .child(div().text_center().text_size(30).font_semibold().child(clock(left)))
      .child(div().h(6).w_full().rounded(3).bg(t.raised).child(div().h_full().rounded(3).bg(t.accent).w(`${(done * 100).toFixed(1)}%`)))
      .child(h_flex().gap(8).justify_center()
        .child(s.ends
          ? btn("ft-pause", "Pausar", false, () => this.change((c) => remaining(c) > 0 && { task: c.task, total: c.total, left: remaining(c) }))
          : btn("ft-resume", "Continuar", true, () => this.change((c) => c.left != null && { task: c.task, total: c.total, ends: Date.now() + c.left })))
        .child(btn("ft-more", "+5", false, () => this.change((c) => c.ends ? { ...c, ends: c.ends + 5 * MIN, total: c.total + 5 * MIN }
          : c.left != null && { ...c, left: c.left + 5 * MIN, total: c.total + 5 * MIN })))
        .child(btn("ft-stop", "Parar", false, () => setShared(KEY, null))));
  }
}
