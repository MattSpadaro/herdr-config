import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { theme, focused, agents, terminals, shared, setShared, run, nextCommand, notify, layout, openOverlay, playSound } from "herdr";

const CHAT_KEY = "chowdr-herdr-ctrl.chat";
const SCREEN_KEY = "flockbook.screen";
const REQUEST_KEY = "flockbook.request";
const STACK = "term-view";
const CHILD = { terminal: "live-terminals", chat: "term-chat" };
const TICK_MS = 200;
// Panel toggles after Terminal / Chat: each shows one child of the "panel-body" stack inside the
// "panel" column (base layout ids), or hides the panel when that child is already showing.
const PANEL = "panel", PANEL_STACK = "panel-body";
const TOGGLES = [
  { child: "artifacts", icon: "mods/artifacts/artifact.svg", tip: "Artifacts" },
  { child: "usage", icon: "mods/agent-usage/gauge.svg", tip: "Usage" },
];
const findNode = (n, id) => !n ? null : n.id === id ? n : (n.children ?? []).reduce((hit, c) => hit ?? findNode(c, id), null);
const panelShows = (child) => {
  const l = layout(), panel = findNode(l, PANEL);
  return Boolean(panel && !panel.hidden && findNode(l, PANEL_STACK)?.active === child);
};
const togglePanel = (child) => {
  if (panelShows(child)) return run("layout.hide", { id: PANEL });
  run("layout.select", { stack: PANEL_STACK, child });
  run("layout.show", { id: PANEL });
};

// Focus timer (mods/focus-timer): its state, shared with that popup. Copied there, since mods can't import across folders.
const TIMER_KEY = "focus-timer.state";
const remaining = (s) => !s || s.ringing ? 0 : s.ends ? Math.max(0, s.ends - Date.now()) : s.left;
const clock = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const RING_MS = 2500;
const openTimer = () => openOverlay({ mod: "focus-timer", kind: "window", key: "focus-timer", width: 280, height: 250 });
const short = (text, n) => text.length > n ? `${text.slice(0, n - 1)}…` : text;

const chatList = () => {
  const v = shared(CHAT_KEY);
  return Array.isArray(v) ? v.filter((a) => typeof a === "string") : [];
};

const onModPane = () => {
  const f = focused();
  return Boolean(f?.pane && !f.terminal);
};

const focusedAddress = () => {
  if (onModPane()) return null;
  const f = focused();
  return f?.terminal ?? f?.agent ?? null;
};

const isAgent = (address) => Boolean(address) && agents().some((a) => a.address === address);

export default class ChowdrHerdrCtrl extends View {
  init(_props, cx) {
    this.view = null;
    this.lastAddress = null;
    this.requestAt = Date.now();
    this.seen = new Set();
    this.snapshot = "";
    this.tick();
    cx.timer.every(TICK_MS, (cx) => { if (this.tick()) cx.notify(); });
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        this.command(c);
        cx.notify();
      }
    });
  }

  command(c) {
    if (c === "toggle-chat") return this.setChat(!chatList().includes(this.target()));
    if (c === "show-chat") return this.setChat(true);
    if (c === "show-terminal") return this.setChat(false);
  }

  target() {
    const address = focusedAddress();
    if (address) this.lastAddress = address;
    return address ?? this.lastAddress;
  }

  handleRequest() {
    const r = shared(REQUEST_KEY);
    if (!r || typeof r !== "object" || !(Number(r.at) > this.requestAt)) return;
    this.requestAt = Number(r.at);
    setShared(REQUEST_KEY, null);
    if (r.kind === "show-terminal" && typeof r.address === "string") {
      this.setChat(false, r.address);
      run("pane.focus", { terminal: r.address });
    }
  }

  setChat(on, address = this.target()) {
    if (!address || (on && onModPane())) return;
    if (on && !isAgent(address)) {
      notify({ title: "Chat view", body: "The focused terminal runs no agent.", level: "info", timeout: 3000 });
      return;
    }
    const list = chatList().filter((a) => a !== address);
    setShared(CHAT_KEY, on ? [...list, address] : list);
    this.tick();
  }

  prune() {
    const alive = new Set(terminals().map((t) => t.address).filter(Boolean));
    for (const a of alive) this.seen.add(a);
    const list = chatList();
    const kept = list.filter((a) => alive.has(a) || !this.seen.has(a));
    if (kept.length !== list.length) setShared(CHAT_KEY, kept);
  }

  wanted() {
    if (onModPane()) return "terminal";
    const address = focusedAddress();
    if (!address) return this.view ?? "terminal";
    return chatList().includes(address) && isAgent(address) ? "chat" : "terminal";
  }

  tick() {
    this.handleRequest();
    const timer = shared(TIMER_KEY);
    // shortcut: two windows would each announce the end; one window today.
    if (timer?.ends && Date.now() >= timer.ends) {
      setShared(TIMER_KEY, { task: timer.task, total: timer.total, ringing: true });
      notify({ title: "Foco concluído", body: timer.task || `${Math.round(timer.total / 60000)} min`, level: "success" });
      openTimer();
    }
    // Rings until the alarm is silenced (Parar alarme, or the clock button).
    if (timer?.ringing && !(Date.now() - (this.rangAt ?? 0) < RING_MS)) { this.rangAt = Date.now(); playSound("done"); }
    this.prune();
    const view = this.wanted();
    if (view !== this.view) {
      this.view = view;
      run("layout.select", { stack: STACK, child: CHILD[view] });
      setShared(SCREEN_KEY, view === "chat" ? "chat" : "tab");
    }
    const address = focusedAddress();
    const snapshot = `${address}|${isAgent(address)}|${view}|${onModPane()}|${TOGGLES.map((g) => panelShows(g.child)).join()}|${clock(remaining(shared(TIMER_KEY)))}`;
    const changed = snapshot !== this.snapshot;
    this.snapshot = snapshot;
    return changed;
  }

  render() {
    const t = theme();
    const canChat = !onModPane() && isAgent(this.target());
    const chip = (id, label, selected, enabled, onClick) =>
      h_flex().id(id).h(27).px(11).items_center().rounded(6).text_size(11)
        .bg(selected ? t.selected : t.surface).border(1).border_color(selected ? t.accent : t.border)
        .text_color(selected ? t.accent : enabled ? t.muted : t.dim)
        .when(enabled && !selected, (el) => el.cursor_pointer().hover((s) => s.text_color(t.foreground)).on_click(onClick))
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
        .child(label);
    const timer = shared(TIMER_KEY);
    const timerLabel = !timer ? null : timer.ringing ? "Acabou! · parar"
      : `${clock(remaining(timer))}${timer.task ? ` · ${short(timer.task, 24)}` : ""}`;
    return h_flex().size_full().bg(t.surface).pr(26).gap(7).items_center().justify_end()
      .child(h_flex().id("focus-timer").h(27).min_w(27).flex_none().gap(6).items_center().justify_center().rounded(6)
        .when(Boolean(timer), (el) => el.px(9).border(1).border_color(t.accent))
        .cursor_pointer().bg(timer ? t.selected : t.surface).text_color(timer ? t.accent : t.muted).text_size(11)
        .hover((s) => s.bg(t.hover).text_color(t.foreground)).tooltip(timer?.task || "Foco")
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
        .on_click(() => timer?.ringing ? setShared(TIMER_KEY, null) : openTimer())
        .child(svg("mods/workspace-chrome/clock.svg").size(15))
        .when(Boolean(timerLabel), (el) => el.child(timerLabel)))
      .child(chip("view-terminal", "Terminal", this.view !== "chat", true, () => this.setChat(false)))
      .child(chip("view-chat", "Chat", this.view === "chat", canChat, () => this.setChat(true)))
      .children(TOGGLES.map((g) => div().id(`view-${g.child}`).size(27).flex_none().flex().items_center().justify_center().rounded(6)
        .cursor_pointer().bg(panelShows(g.child) ? t.selected : t.surface).text_color(panelShows(g.child) ? t.accent : t.muted)
        .hover((s) => s.bg(t.hover).text_color(t.foreground)).tooltip(g.tip)
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(() => togglePanel(g.child))
        .child(svg(g.icon).size(15))));
  }
}
