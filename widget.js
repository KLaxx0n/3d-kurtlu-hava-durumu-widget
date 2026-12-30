// Weather with a 3D grey wolf. The wolf dresses for the weather now: felt cloak in rain, fur hat and scarf in the cold, crescent and star at night.
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" }, HOUR = 3600000;
const P = (light, dark) => ({ light, dark });

// 1. Colors: one sky for each kind of weather, dark ink by day and pale ink at night.
const SKIES = { clear: P("#5CC9E0", "#0E3C4A"), cloudy: P("#C9DEE6", "#24363E"), rain: P("#2F5468", "#16303E"), snow: P("#DDEBF2", "#263B47"), night: "#14264A" };
const DAYINK = P("#0F2C44", "#F2F7FB"), DAYSOFT = P("#0F2C44D0", "#F2F7FBC8"), NIGHTINK = "#F4F5FF", NIGHTSOFT = "#F4F5FFC8";
const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const word = c => (c === 0 ? "Açık" : c === 1 ? "Az bulutlu" : c === 2 ? "Parçalı bulutlu" : c === 3 ? "Bulutlu" : c <= 48 ? "Sisli" : c <= 57 ? "Çiseliyor" : c <= 67 ? "Yağmurlu" : c <= 77 ? "Karlı" : c <= 82 ? "Sağanak" : c <= 86 ? "Kar sağanağı" : "Fırtına");
const glyph = (c, day) => (c === 0 ? (day ? "sun" : "moon") : c <= 2 ? (day ? "cloud-sun" : "cloud-moon") : c === 3 ? "cloud" : c <= 48 ? "cloud-fog" : white(c) ? "cloud-snow" : c >= 95 ? "cloud-lightning" : "cloud-rain");
const deg = v => Math.round(v) + "°";

// 2. The wolf: 1 picture for each kind of weather. [file, width / height, size, what VoiceOver says]
const ART = "https://raw.githubusercontent.com/KLaxx0n/3d-kurtlu-hava-durumu-widget/main/gorseller/";
const WOLVES = { sun: ["gunes", 0.625, 1.15], cloud: ["bulut", 0.695, 1.15], rain: ["yagmur", 0.76, 1.1], cold: ["kar", 0.466, 1.28] };
const rise = (s, tall, key) => Math.max(0, Math.min(tall, s * WOLVES[key][2]) - s);   // how far the wolf stands out over its square
const wolf = (s, tall, key, up) => { const [file, ratio, size] = WOLVES[key], h = Math.min(tall, s * size), w = h * ratio;
  return ZStack({ align: "topLeading", width: s, height: s + up, frameAlign: "topLeading" },
    Ellipse({ fill: "#04121F", opacity: 0.3, blur: 2, width: w * 0.8, height: s * 0.08, offset: { x: s - w * 0.92, y: up + s * 0.92 } }),
    ZStack({ offset: { x: s - w, y: up + s - h } }, Image(ART + file + ".png", { mode: "fit", media: true, width: w, height: h, label: key === "rain" ? "Şemsiyeli kurt" : key === "cold" ? "Atkılı kurt" : key === "sun" ? "Şapkalı kurt" : "Montlu kurt" }))); };
// The flag of Türkiye by its official proportions (height 1, width 1.5). ayYildiz draws crescent and star in white, from the same numbers.
const ring = (cx, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), 0.5 + r * Math.sin(a)]; });
const MOON = [...ring(0.5, 0.25, 32.3, 327.7, 28), ...ring(0.5625, 0.2, 318.1, 41.9, 22)], STAR = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1 + i / 5), q = i % 2 ? 0.0477 : 0.125; return [0.8208 + q * Math.cos(a), 0.5 + q * Math.sin(a)]; });
const ayYildiz = h => [MOON, STAR].map(points => Path({ d: [...points.map(([x, y], i) => [i ? "L" : "M", x / 1.5, y]), ["Z"]], fill: "#FFFFFF", width: h * 1.5, height: h }));
const flag = h => ZStack({ width: h * 1.5 + 2, height: h + 2, label: "Türk bayrağı" }, RoundedRectangle({ radius: 3, fill: "#FFFFFF", width: h * 1.5 + 2, height: h + 2 }), RoundedRectangle({ radius: 2, fill: "#E30A17", width: h * 1.5, height: h }), ayYildiz(h));
// The sky behind the wolf: sun or moon, drops or flakes.
const scene = (s, c, day, mood, tall = s) => {
  const up = rise(s, tall, mood), at = (x, y, node) => ZStack({ offset: { x: x * s, y: up + y * s } }, node), spots = [[0.03, 0.1], [0.9, 0.02], [0.93, 0.22], [0.05, 0.3]];
  return ZStack({ align: "topLeading", width: s, height: s + up, frameAlign: "topLeading", offset: { y: -up } },
    c <= 2 && day ? Circle({ fill: { linear: ["#FFF0B0", "#FFC23C"] }, width: s * 0.36, height: s * 0.36, offset: { x: s * 0.62, y: up + s * 0.02 } }) : null,
    c === 3 || (c > 3 && c <= 48) ? Path({ d: [["M", 0.2, 1], ["C", -0.05, 1, -0.05, 0.55, 0.2, 0.55], ["C", 0.22, 0.05, 0.62, -0.05, 0.7, 0.4], ["C", 1.05, 0.35, 1.08, 1, 0.8, 1], ["Z"]], fill: { linear: ["#FFFFFF", "#C4D3DF"] }, width: s * 0.44, height: s * 0.28, offset: { x: s * 0.54, y: up + s * 0.04 } }) : null,
    wet(c) ? spots.map(([x, y]) => at(x, y, Capsule({ fill: { linear: ["#FFFFFF", "#8FC6EA"] }, width: s * 0.032, height: s * 0.11, rotation: 14 }))) : null,
    white(c) ? spots.map(([x, y]) => at(x, y, Circle({ fill: { linear: ["#FFFFFF", "#D7E6F4"] }, width: s * 0.065, height: s * 0.065 }))) : null,
    c <= 2 && !day ? spots.map(([x, y], i) => at(x, y + 0.03, Circle({ fill: "#FFF3C4", width: s * (i % 2 ? 0.03 : 0.045), height: s * (i % 2 ? 0.03 : 0.045) }))) : null,
    wolf(s, tall, mood, up));
};

widget = {
  layout: 2,
  settings: { location: { title: "Konum", type: "text", default: "", reload: true } },
  perSettings: ["w", "place", "err"],
  initialState: { w: null, place: "", err: "" },
  refreshMinutes: 30,
  async load(ctx) {
    const typed = String(settingsOf(ctx).location ?? "").trim(), s = ctx.state;
    let here, place;
    if (typed) {
      const find = async name => { const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=tr&format=json&name=" + encodeURIComponent(name)); if (!r.ok) throw new Error("HTTP " + r.status + " for geocoding: " + (await r.text()).slice(0, 200)); return (await r.json()).results?.[0]; };
      const parts = typed.split(/\s+/), cut = n => parts.slice(0, -n).join(" ") + ", " + parts.slice(-n).join(" ");
      here = await find(typed);
      if (!here && !typed.includes(",") && parts.length > 1) here = (await Promise.all([1, 2].filter(n => n < parts.length).map(n => find(cut(n))))).find(Boolean);
      if (!here) { s.w = null; s.place = ""; s.err = "city"; return; }
      place = [here.name, ["US", "CA", "AU"].includes(here.country_code) ? here.admin1 : here.country].filter(Boolean).join(", ");
    } else {
      try { here = await location.current({ maxAge: 600, place: true }); } catch (e) { if (!s.w) throw e; s.w = null; s.place = ""; s.err = "location"; return; }
      place = here.place?.city ?? here.place?.name ?? "";
    }
    const us = ctx.units.system !== "metric";
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset"
      + "&forecast_days=7&forecast_hours=36&timezone=auto&timeformat=unixtime&temperature_unit=" + ctx.units.temperature + "&wind_speed_unit=" + (us ? "mph" : "kmh"));
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), c = d.current, h = d.hourly, y = d.daily;
    s.w = { zone: d.timezone, unit: ctx.units.temperature === "fahrenheit" ? "°F" : "°C", at: c.time * 1000, temp: c.temperature_2m, code: c.weather_code, feels: c.apparent_temperature, hum: c.relative_humidity_2m, wind: c.wind_speed_10m, windUnit: us ? "mil/sa" : "km/sa",
      hours: h.time.map((t, i) => [t * 1000, h.temperature_2m[i], h.weather_code[i], h.is_day[i]]),
      days: y.time.map((t, i) => [t * 1000, y.temperature_2m_max[i], y.temperature_2m_min[i], y.weather_code[i], y.sunrise[i] * 1000, y.sunset[i] * 1000]) };
    s.place = place; s.err = "";
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / HOUR) * HOUR; return Array.from({ length: 5 }, (_, i) => ({ at: next + i * HOUR, state: {} })); },
  // What holds at ctx.now: between 2 loads the hour that has begun stands for "now".
  now(ctx) {
    const w = ctx.state.w; if (!w) return null;
    const hour = w.hours.filter(h => h[0] <= ctx.now).pop(), old = hour && ctx.now - w.at > HOUR, today = w.days.filter(d => d[0] <= ctx.now).pop() ?? w.days[0];
    return { temp: old ? hour[1] : w.temp, code: old ? hour[2] : w.code, today, day: ctx.now >= today[4] && ctx.now < today[5], next: w.hours.filter(h => h[0] > ctx.now) };
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, w = ctx.state.w, n = widget.now(ctx), code = n ? n.code : 0, day = n ? n.day : true;
    const sky = !day ? SKIES.night : white(code) ? SKIES.snow : wet(code) ? SKIES.rain : code >= 3 ? SKIES.cloudy : SKIES.clear, pale = !day || wet(code), ink = pale ? NIGHTINK : DAYINK, soft = pale ? NIGHTSOFT : DAYSOFT, track = { color: ink, opacity: 0.18 };
    const t = (s, font, weight = "semibold", o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), g = (s, font = 15, o = {}) => t(s, font, "regular", { color: soft, ...o });
    const c10 = !n ? 15 : w.unit === "°F" ? (n.temp - 32) / 1.8 : n.temp;
    const mood = wet(code) ? "rain" : white(code) || c10 < 10 ? "cold" : code <= 1 && day ? "sun" : "cloud";
    const root = { containerBackground: { linear: [sky, sky] }, tint: ink, color: ink, design: "rounded", padding: 0, fullBleed: true, align: "topLeading", ...FULL, frameAlign: "topLeading" };
    const put = (x, y, node) => ZStack({ offset: { x, y } }, node);
    if (!w) { const s = Math.min(H - 76, 240);
      return ZStack(root, put((W - s) / 2, 16, scene(s, 0, true, "sun")), VStack({ padding: 20, ...FULL }, Spacer(), t(ctx.state.err === "city" ? "Şehir bulunamadı" : ctx.loadError || ctx.state.err ? "Konum yok" : "Hava geliyor", 15, "semibold", { maxWidth: "infinity" }))); }
    const place = ctx.state.place || "Buradaki hava", temp = Math.round(n.temp) + w.unit, range = "↑" + deg(n.today[1]) + " ↓" + deg(n.today[2]);
    const long = place.length > 11, town = (o = {}) => g(place, long ? 13 : 15, { ...LEFT, lineLimit: long ? 2 : 1, minScale: 0.87, ...o });
    const big = (font = 34) => t(temp, font, "bold", { contentTransition: "numericText", accentable: true });
    if (f === "small") return ZStack(root, put(W - 88, H - 92, scene(80, code, day, mood, 104)),
      VStack({ align: "leading", spacing: 0, padding: 20, ...FULL }, HStack({ spacing: 8, ...LEFT }, town(), flag(16)), big(long ? 28 : 34), Spacer({ minLength: 0 }), t(word(code), 13, "semibold", { lineLimit: 2, width: 72, frameAlign: "leading" }), g(range, 13, { margin: { top: 4 }, fixedSize: true })));
    const again = Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Yenile", font: 17, color: soft, width: 32, height: 32, frameAlign: "topTrailing" }));
    const is12 = ctx.units.hours === 12, clock = ms => new Intl.DateTimeFormat(is12 ? "en-US" : "en-GB", { ...(is12 ? { hour: "numeric", hour12: true } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), timeZone: w.zone }).format(new Date(ms)).replace(" ", "");
    const strip = (k, font = 13) => HStack({ spacing: 0, maxWidth: "infinity" }, n.next.slice(0, k).map((h, i) => [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: font > 13 ? 1 : 3, width: font > 13 ? 47 : 40 }, g(clock(h[0]), font, { fixedSize: true }), Icon(glyph(h[2], h[3] === 1), { font: 17, style: "fill", label: word(h[2]) }), t(deg(h[1]), font, "semibold", { fixedSize: true }))]));
    if (f === "medium") return ZStack(root, put(W - 116, H - 116, scene(104, code, day, mood, 108)),
      VStack({ align: "leading", spacing: 0, padding: 20, ...FULL }, HStack({ align: "top", ...LEFT }, VStack({ align: "leading", spacing: 2, width: 258 }, HStack({ spacing: 8, ...LEFT }, flag(16), town({ font: 15, lineLimit: 1 }), g(range, 15, { fixedSize: true })), HStack({ spacing: 10, ...LEFT }, big(28), t(word(code), 15, "semibold", { ...LEFT, minScale: 0.87 }))), Spacer({ minLength: 0 }), again),
        Spacer({ minLength: 0 }), HStack({ width: 204 }, strip(4, 15))));
    // Large and up: the hero with a large fox, then hours and days. Extra large adds how it feels.
    const hero = (s, wide, h) => ZStack({ align: "topLeading", width: wide, height: h, frameAlign: "topLeading" }, put(wide - s - (f !== "extraWide" ? 34 : 0), h - s, scene(s, code, day, mood, h)),
      VStack({ align: "leading", spacing: 4, width: wide - s - (f !== "extraWide" ? 40 : 8), height: h, frameAlign: "topLeading" }, HStack({ spacing: 8, ...LEFT }, flag(20), town({ font: 15 })), big(long ? 34 : 48), Spacer({ minLength: 0 }), t(word(code), 17, "semibold", { ...LEFT, minScale: 0.77 }), g(range, 15, { margin: { top: 4 } })));
    const low = Math.min(...w.days.map(d => d[2])), high = Math.max(...w.days.map(d => d[1]));
    const list = (k, rowH, wide) => { const bar = wide - 48 - 24 - 40 - 40 - 32, x = v => bar * (v - low) / Math.max(1, high - low), num = { width: 40, frameAlign: "trailing", monospacedDigit: true };
      return List({ id: "days", spacing: 0 }, w.days.filter(d => d[0] >= n.today[0]).slice(0, k).map((d, i) => HStack({ spacing: 8, height: rowH, maxWidth: "infinity" },
        t(i === 0 ? "Bugün" : new Intl.DateTimeFormat("tr-TR", { weekday: "short", timeZone: w.zone }).format(new Date(d[0] + 12 * HOUR)), 15, "semibold", { width: 48, frameAlign: "leading" }), Icon(glyph(d[3], true), { font: 17, style: "fill", width: 24, label: word(d[3]) }), g(deg(d[2]), 15, num),
        ZStack({ align: "leading", width: bar, height: 8 }, Capsule({ fill: track, width: bar, height: 8 }), Capsule({ fill: { linear: pale ? ["#FFFFFFB0", "#FFFFFF"] : ["#EE5058", "#B3121C"], from: "leading", to: "trailing" }, width: Math.max(8, x(d[1]) - x(d[2])), height: 8, offset: { x: Math.min(bar - 8, x(d[2])) } })), t(deg(d[1]), 15, "semibold", num)))); };
    const cell = (a, b) => VStack({ align: "leading", spacing: 4, ...LEFT }, g(a, 13), t(b, 15));
    const cells = HStack({ spacing: 8, maxWidth: "infinity" }, cell("Hissedilen", w.feels == null ? "–" : deg(w.feels)), cell("Rüzgar", w.wind == null ? "–" : Math.round(w.wind) + " " + w.windUnit), cell("Nem", w.hum == null ? "–" : "%" + Math.round(w.hum)));
    const corner = VStack({ align: "trailing", padding: 20, ...FULL, frameAlign: "topTrailing" }, again);
    if (f === "extraWide") { const c = (W - 72) / 2;
      return ZStack(root, HStack({ spacing: 32, padding: 20, ...FULL }, VStack({ spacing: 0, width: c, height: H - 40 }, hero(196, c, 250), Spacer({ minLength: 0 }), cells),
        VStack({ spacing: 12, width: c, height: H - 40 }, HStack({ maxWidth: "infinity", padding: { trailing: 36 } }, strip(6)), list(7, Math.floor((H - 40 - 74) / 7), c))), corner); }
    const xl = f === "extraLarge", top = xl ? 184 : 144, extra = xl ? 38 + 16 : 0, k = xl ? 7 : 3, gap = xl ? 16 : 10;
    return ZStack(root, VStack({ spacing: 0, padding: 20, ...FULL }, hero(xl ? 146 : 132, W - 40, top), Spacer({ height: gap }), xl ? [cells, Spacer({ height: gap })] : null, strip(6), Spacer({ height: gap }), list(k, Math.floor((H - 40 - top - extra - 62 - 2 * gap) / k), W - 40)), corner);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = widget.now(ctx); return n ? VStack({ spacing: 0 }, Icon(glyph(n.code, n.day), { font: 17, style: "fill", label: word(n.code) }), Text(deg(n.temp), { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6 })) : Icon("cloud-sun", { font: 28, style: "fill", label: "Hava" }); },
    rectangular: ctx => { const n = widget.now(ctx); return VStack({ align: "leading", spacing: 0, ...LEFT }, n ? [Text(Math.round(n.temp) + ctx.state.w.unit + " " + word(n.code), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }), Text("↑" + deg(n.today[1]) + " ↓" + deg(n.today[2]), { font: 15, lineLimit: 1 }), Text(ctx.state.place || "Buradaki hava", { font: 15, color: "secondary", lineLimit: 1 })] : Text("Hava geliyor", { font: 15, weight: "semibold", lineLimit: 1 })); },
    inline: ctx => { const n = widget.now(ctx); return Text(n ? Math.round(n.temp) + ctx.state.w.unit + " " + word(n.code) : "Hava geliyor", { lineLimit: 1 }); },
  },
};
