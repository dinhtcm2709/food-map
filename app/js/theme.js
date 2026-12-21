// Tone màu + chế độ sáng/tối. File thường (không phải module), nạp sớm trong <head>
// để áp màu trước khi vẽ trang, tránh nháy màu.
(function () {
  var THEMES = {
    cam:    { name: 'Cam đào',    primary: '#ee6a35', dark: '#b8481c' },
    ca_chua:{ name: 'Cà chua',    primary: '#e0484f', dark: '#a8262d' },
    matcha: { name: 'Matcha',     primary: '#4b9a5e', dark: '#2f6b3f' },
    bien:   { name: 'Biển xanh',  primary: '#2f80d1', dark: '#1d5a99' },
    khoai:  { name: 'Khoai môn',  primary: '#8a63d2', dark: '#6342a8' },
    cafe:   { name: 'Cà phê',     primary: '#9b6b47', dark: '#6e4a2f' },
  };
  var KEY = 'foodmap.theme';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }

  function mix(hex, withHex, t) { // trộn 2 màu hex, t = tỉ lệ màu thứ nhất
    var a = parseInt(hex.slice(1), 16), b = parseInt(withHex.slice(1), 16);
    var r = Math.round(((a >> 16) & 255) * t + ((b >> 16) & 255) * (1 - t));
    var g = Math.round(((a >> 8) & 255) * t + ((b >> 8) & 255) * (1 - t));
    var bl = Math.round((a & 255) * t + (b & 255) * (1 - t));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  function isDark(mode) {
    return mode === 'dark' || (mode !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function apply(s) {
    s = s || load();
    var t = THEMES[s.tone] || THEMES.cam;
    var dark = isDark(s.mode);
    var root = document.documentElement;
    var st = root.style;
    st.setProperty('--c-primary', t.primary);
    if (dark) {
      root.dataset.mode = 'dark';
      st.setProperty('--c-bg', mix(t.primary, '#141518', 0.06));
      st.setProperty('--c-card', mix(t.primary, '#1d1f23', 0.05));
      st.setProperty('--c-soft', mix(t.primary, '#1d1f23', 0.22));
      st.setProperty('--c-on-soft', mix(t.primary, '#ffffff', 0.65));
      st.setProperty('--c-border', mix(t.primary, '#2b2e33', 0.08));
    } else {
      root.dataset.mode = 'light';
      st.setProperty('--c-bg', mix(t.primary, '#ffffff', 0.045));
      st.setProperty('--c-card', '#ffffff');
      st.setProperty('--c-soft', mix(t.primary, '#ffffff', 0.13));
      st.setProperty('--c-on-soft', t.dark);
      st.setProperty('--c-border', mix(t.primary, '#ebe9e6', 0.1));
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--c-bg').trim() || t.primary);
  }

  function save(s) {
    localStorage.setItem(KEY, JSON.stringify(s));
    apply(s);
  }

  window.FoodTheme = { THEMES: THEMES, load: load, save: save, apply: apply };
  apply();
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { apply(); });
  }
})();
