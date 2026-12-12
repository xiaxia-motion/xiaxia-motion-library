/* 双折线图。可单独加载，尺寸、颜色和数据都由宿主页面决定。 */
(() => {
  if (customElements.get('ink-chart')) return;

  const samples = {
    month: {
      index: 23,
      labels: Array.from({length: 31}, (_, i) => String(i + 1)),
      lines: [
        [87.6, 89, 88.2, 84.4, 84, 88, 88.3, 89.6, 85.8, 83.8, 84.6, 86.1, 88.9, 91.5, 94.2, 96.4, 97.3, 96.7, 99.5, 106.1, 106.5, 99, 95.3, 94.5043, 89, 92.7, 110.3, 111.5, 107.8, 103.7, 100.8],
        [99.7, 99.1, 101.3, 101.4, 98.9, 97.6, 99.6, 98.2, 95.9, 97.1, 98.2, 103.3, 110.1, 109.8, 115, 110, 108.3, 105.6, 101.5, 99.5, 101.1, 108.8, 107.9, 109.8028, 106.6, 103.2, 103.4, 104.2, 106.3, 105.2, 107.3]
      ]
    },
    day: {
      index: 16,
      labels: Array.from({length: 24}, (_, i) => String(i).padStart(2, '0') + '时'),
      lines: [
        [1.4, 1.2, 0.9, 1, 0.6, 0.8, 1.3, 1.2, 2.2, 3.5, 4.1, 4.6, 3.2, 2.3, 2.9, 4, 4.712, 5, 5.3, 4.4, 3.6, 2.7, 1.9, 1.1],
        [2.1, 1.8, 1.2, 1.6, 1.3, 1.6, 3.2, 4.6, 5.3, 4, 4.9, 6.2, 4.3, 3.8, 4.2, 6.1, 6.925, 6.5, 5, 5.6, 4.6, 3, 2.1, 1.9]
      ]
    },
    week: {
      index: 4,
      labels: [...'一二三四五六日'].map(day => '周' + day),
      lines: [[39.1, 44.3, 40.1, 59.4, 53.834, 56.2, 43.9], [55.5, 52.1, 60.4, 53.3, 72.607, 61.5, 64.6]]
    },
    year: {
      index: 8,
      labels: Array.from({length: 12}, (_, i) => i + 1 + '月'),
      lines: [
        [721.3, 761, 735.6, 874.2, 921.5, 891.5, 905.8, 1142.9, 1096.41, 1127.89, 1071.3, 1297.8],
        [846, 910.2, 811.6, 818.8, 981.5, 1150.4, 1001.2, 1185.1, 1261.64, 1105.65, 1326.83, 1412.1]
      ]
    }
  };
  const clamp = (n, min, max) => Math.min(Math.max(min, n), max);
  const svg = (name, attrs, label) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (label != null) node.textContent = label;
    return node;
  };

  // 相邻线段斜率符号相反时将切线放平，避免曲线越过真实峰值。
  function curve(points) {
    const slopes = points.slice(1).map(([, y], i) => y - points[i][1]);
    const tangents = points.map((_, i) => {
      const a = slopes[i - 1] ?? slopes[i], b = slopes[i] ?? a;
      return a * b > 0 ? 2 * a * b / (a + b) : 0;
    });
    let d = 'M' + points[0];
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i], [px, py] = points[i - 1], dx = (x - px) / 3;
      d += ` C${px + dx} ${py + tangents[i - 1] / 3}, ${x - dx} ${y - tangents[i] / 3}, ${x} ${y}`;
    }
    return d;
  }

  function scale(values) {
    let min = Math.min(...values), max = Math.max(...values);
    if (min === max) {
      const pad = Math.abs(min) * .1 || 1;
      min -= pad;
      max += pad;
    }
    const rough = (max - min) / 4, decade = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].find(n => n * decade >= rough) * decade;
    const low = Math.floor(min / step), high = Math.ceil(max / step);
    const unit = [[1e9,'B'], [1e6,'M'], [1e3,'k'], [1,'']].find(([v]) => step >= v) || [1,''];
    const ticks = Array.from({length: high - low + 1}, (_, i) => {
      const val = (low + i) * step / unit[0];
      return +val.toPrecision(10) + unit[1];
    });
    return {ticks, fraction: v => (v / step - low) / (high - low)};
  }

  class InkChart extends HTMLElement {
    static get observedAttributes() { return ['period', 'first-label', 'second-label']; }
    constructor() {
      super();
      this.attachShadow({mode: 'open'}).innerHTML = `
        <style>
          :host {display:block;width:100%;height:100%;min-width:0;min-height:0;
            --blue:var(--ink-chart-first,#8594ff);--mint:var(--ink-chart-second,#b0f9dc);
            color:#e9eff5;font:12px/1.3 Arial,"PingFang SC","Microsoft YaHei",sans-serif}
          :host([hidden]),[hidden]{display:none!important}
          *{box-sizing:border-box}
          .row{height:26px;display:flex;gap:clamp(14px,6%,36px);align-items:center}
          button{border:0;background:none;font:inherit;font-weight:500;color:inherit;padding:0;height:100%;
            display:flex;align-items:center;gap:7px;cursor:pointer;max-width:44%;transition:opacity .2s}
          button:before{content:"";background:var(--tint);height:3px;width:11px;flex:none;border-radius:10px;
            box-shadow:0 0 7px color-mix(in srgb,var(--tint) 38%,transparent)}
          button[aria-pressed=false]{opacity:.55}
          button[aria-pressed=false]:before{background:#8b9199;box-shadow:none}
          button:hover{color:white}
          button span,.key,.tip{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
          :focus-visible{outline:2px solid var(--mint);outline-offset:2px;border-radius:6px}
          .plot{position:relative;height:calc(100% - 26px);cursor:crosshair;touch-action:pan-y pinch-zoom;
            user-select:none;-webkit-user-select:none;font-variant-numeric:tabular-nums}
          svg{display:block;width:100%;height:100%;overflow:visible}
          svg text{fill:#bdc6d0;font-size:11px}
          .first{--tint:var(--blue)}
          .second{--tint:var(--mint)}
          .readout,.key{position:absolute;pointer-events:none;display:flex;gap:12px;
            align-items:center;max-width:100%;left:0;top:13px;font-size:11px;font-weight:500}
          .tip{color:#fcffff;border:1px solid #ffffff16;border-radius:12px;padding:3px 8px 3px 6px;
            background:#252d42;background:linear-gradient(110deg,#ffffff12,#ffffff00),
            color-mix(in srgb,var(--tint) 21%,#101622);box-shadow:0 2px 12px #0002,inset 0 0 4px #fff1}
          .tip:before{content:"";display:inline-block;width:6px;height:6px;vertical-align:1px;
            border-radius:50%;background:var(--tint);box-shadow:0 0 8px var(--tint);margin-right:5px}
          .key{display:block;top:auto;bottom:1px;line-height:17px;min-width:30px;
            max-width:38%;padding:0 7px;text-align:center;color:white;
            border-radius:16px;border:1px solid #e2edffd6;background:#131a26}
          .plot.small .readout{gap:5px}
          .plot.small .tip,.plot.small svg text,.plot.small .key{font-size:10px}
          @media(prefers-reduced-motion:reduce){button{transition:none}}
        </style>
        <div class="row">
          <button type="button" class="first" aria-pressed="true"><span></span></button>
          <button type="button" class="second" aria-pressed="true"><span></span></button>
        </div>
        <div class="plot" tabindex="0" role="slider" aria-label="切换图表取值" aria-valuemin="1">
          <svg aria-hidden="true">
            <defs>
              <linearGradient id="rule" gradientUnits="userSpaceOnUse" x2="0" y2="230"><stop stop-color="#dcefff" stop-opacity="0"/>
                <stop offset=".34" stop-color="#dcefff" stop-opacity=".35"/>
                <stop offset="1" stop-color="#dcefff" stop-opacity=".66"/></linearGradient>
            </defs>
            <g class="grid"></g>
            <line class="cursor" stroke="url(#rule)" y1="0"/>
            <g class="lines"></g>
            <g class="pins"></g>
          </svg>
          <div class="readout" aria-hidden="true"><span class="first tip"></span><span class="second tip"></span></div>
          <span class="key" aria-hidden="true"></span>
        </div>`;
      const query = s => this.shadowRoot.querySelector(s);
      this.plot = query('.plot');
      this.grid = query('.grid');
      this.lines = query('.lines');
      this.cursor = query('.cursor');
      this.rule = query('#rule');
      this.readout = query('.readout');
      this.key = query('.key');
      this.buttons = [...this.shadowRoot.querySelectorAll('button')];
      this.visible = [true, true];
      this.pins = this.buttons.map((btn, i) => {
        btn.addEventListener('click', () => {
          this.visible[i] = !this.visible[i];
          if (!this.visible[i]) this.visible[1 - i] = true;
          this.render();
        });
        const pin = svg('g', {class: btn.className, fill: 'var(--tint)'});
        pin.append(svg('circle', {r:10, opacity:.09}), svg('circle', {r:7, opacity:.26}),
          svg('circle', {r:4.5, stroke:'#ecfaff', 'stroke-width':1.3}));
        query('.pins').append(pin);
        return pin;
      });
      this.plot.addEventListener('keydown', event => {
        const last = this.labels.length - 1;
        const next = {Home:0, End:last, ArrowLeft:this.index-1, ArrowRight:this.index+1,
          ArrowUp:this.index+1, ArrowDown:this.index-1}[event.key];
        if (next == null) return;
        event.preventDefault();
        this.select(clamp(next, 0, last));
      });
      const point = event => {
        if (!this.layout || !event.isPrimary) return;
        const rect = this.plot.getBoundingClientRect();
        const x = (event.clientX - rect.left) * this.layout.width / rect.width;
        this.select(clamp(Math.round((x - this.layout.left) / this.layout.dx), 0, this.labels.length - 1));
      };
      this.plot.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        this.plot.setPointerCapture(event.pointerId);
        point(event);
      });
      this.plot.addEventListener('pointermove', point);
      this.observer = new ResizeObserver(() => this.render());
    }
    connectedCallback() {
      this.observer.observe(this.plot);
      this.load();
    }
    disconnectedCallback() { this.observer.disconnect(); }
    attributeChangedCallback() { if (this.isConnected) this.load(); }

    // 自定义数据使用原始数值，不需要提前除以千。传入 null 回到内置示例。
    set series(data) {
      if (data != null) {
        const len = data.labels?.length;
        if (!Array.isArray(data.labels) || len < 2 || !Array.isArray(data.lines) || data.lines.length !== 2 ||
          !data.lines.every(line => Array.isArray(line?.values) && line.values.length === len && line.values.every(Number.isFinite))) {
          throw new TypeError('请提供至少两个横轴标签，以及两条和标签等长的数字序列');
        }
        this.custom = {labels:data.labels.map(String), index:data.index,
          lines:data.lines.map(line => ({name:line.name, values:[...line.values]}))};
      } else this.custom = null;
      if (this.isConnected) this.load();
    }
    get series() { return this.custom || null; }
    load() {
      const period = this.getAttribute('period');
      const sample = Object.hasOwn(samples, period) ? samples[period] : samples.month;
      const source = this.custom || sample;
      this.labels = source.labels;
      this.index = Number.isInteger(source.index) ? clamp(source.index, 0, this.labels.length - 1) : this.labels.length - 1;
      this.values = source.lines.map(line => this.custom ? line.values : line.map(v => v * 1000));
      this.buttons.forEach((btn, i) => {
        const attr = i ? 'second-label' : 'first-label';
        btn.firstElementChild.textContent = source.lines[i].name || this.getAttribute(attr) || ['总产出','已产出'][i];
      });
      this.plot.setAttribute('aria-valuemax', this.labels.length);
      this.render();
    }
    render() {
      const width = this.plot.clientWidth, height = this.plot.clientHeight;
      if (!width || !height || !this.values) return;
      this.plot.classList.toggle('small', width < 360);
      const {ticks, fraction} = scale(this.values.flat());
      const left = Math.max(34, Math.max(...ticks.map(t => t.length)) * 6.5 + 9);
      const right = width - 15, bottom = height - 29, top = 31;
      const dx = (right - left) / (this.labels.length - 1);
      this.layout = {width, left, dx};
      this.grid.replaceChildren();
      ticks.forEach((tick, i) => {
        const y = bottom - (bottom - top) * i / (ticks.length - 1);
        this.grid.append(svg('line', {x1:left, y1:y, x2:right, y2:y, stroke:'#bcd9ff', opacity:.055}),
          svg('text', {x:0,y:y+3.5}, tick));
      });
      const spacing = Math.max(32, Math.min(95, Math.max(...this.labels.map(t=>t.length)) * 10 + 10));
      const step = dx >= spacing ? 1 : (this.labels.length === 31 && dx >= 11 ? 4 : Math.ceil(spacing / dx));
      this.ticks = [];
      this.labels.forEach((label, i) => {
        const x = left + i * dx, last = i === this.labels.length - 1;
        if (i && !last && ((i + (this.labels.length === 31 ? 1 : 0)) % step || right - x < spacing - 4)) return;
        const node = svg('text', {x, y:height-6.5, 'text-anchor':'middle'},
          label.length > 8 ? label.slice(0,7) + '…' : label);
        this.grid.append(node);
        const half = node.getComputedTextLength() / 2;
        const center = clamp(x, half, width - half);
        node.setAttribute('x', center);
        this.ticks.push({node, center, half});
      });
      this.lines.replaceChildren();
      this.points = this.values.map((values, i) => {
        const active = this.visible[i];
        this.buttons[i].setAttribute('aria-pressed', active);
        this.readout.children[i].hidden = !active;
        this.pins[i].style.display = active ? '' : 'none';
        const points = values.map((v, j) => [left + j * dx, bottom - (bottom - top) * fraction(v)]);
        if (active) {
          const path = curve(points);
          const attr = {d:path, class:i ? 'second' : 'first', fill:'none', stroke:'var(--tint)', 'stroke-linecap':'round'};
          this.lines.append(svg('path', {...attr, 'stroke-width':6, opacity:.045}),
            svg('path', {...attr, 'stroke-width':1.55}));
        }
        return points;
      });
      this.cursor.setAttribute('y2', height - 17);
      this.rule.setAttribute('y2', height - 17);
      this.select(this.index, true);
    }
    select(index, force = false) {
      if (!this.layout || (!force && this.index === index)) return;
      this.index = index;
      const {width, left} = this.layout;
      const x = this.points[0][index][0];
      this.cursor.setAttribute('x1', x);
      this.cursor.setAttribute('x2', x);
      const spoken = [this.labels[index]];
      this.values.forEach((values, i) => {
        if (!this.visible[i]) return;
        const text = values[index].toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
        this.readout.children[i].textContent = text;
        this.pins[i].setAttribute('transform', `translate(${x} ${this.points[i][index][1]})`);
        spoken.push(this.buttons[i].textContent + ' ' + text);
      });
      this.plot.setAttribute('aria-valuenow', index + 1);
      this.plot.setAttribute('aria-valuetext', spoken.join('，'));
      this.key.textContent = this.labels[index];
      const bubble = this.readout.offsetWidth, key = this.key.offsetWidth;
      const start = clamp(x - key / 2, 0, width - key);
      this.readout.style.transform = `translate(${clamp(x - bubble / 2, Math.min(left - 6, width - bubble), width - bubble)}px, -50%)`;
      this.key.style.transform = `translateX(${start}px)`;
      this.ticks.forEach(({node, center, half}) => {
        node.style.visibility = center + half < start - 3 || center - half > start + key + 3 ? '' : 'hidden';
      });
    }
  }
  customElements.define('ink-chart', InkChart);
})();
