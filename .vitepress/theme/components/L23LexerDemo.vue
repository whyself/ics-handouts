<template>
  <Widget title="make_token() 词法分析逐帧匹配 & 二义性消歧动画 (P48–69)">
    <div class="ctrl">
      <div class="tab-pills">
        <button
          v-for="p in presets"
          :key="p.expr"
          :class="{ on: rawInput === p.expr }"
          @click="selectPreset(p.expr)"
        >
          {{ p.label }}
        </button>
      </div>
      <div class="tab-pills" style="margin-left:auto">
        <button :class="{ on: bugHexOrder }" @click="bugHexOrder = !bugHexOrder">
          {{ bugHexOrder ? '⚠ 故障模拟：DEC 规则错放在 HEX 前' : '✓ 正确 rules[] 顺序 (HEX 在 DEC 前)' }}
        </button>
      </div>
    </div>

    <div class="expr-input-row">
      <label class="lbl" style="margin:0;white-space:nowrap">自定义表达式:</label>
      <input v-model="rawInput" class="expr-input" @input="resetStep" />
      <button class="btn" :disabled="curStep === 0" @click="curStep--">上一步</button>
      <button class="btn primary" :disabled="curStep >= maxStep" @click="curStep++">单步扫描</button>
      <button class="btn" @click="curStep = maxStep">一步到底</button>
    </div>

    <!-- 字符扫描窗 -->
    <div class="out" style="margin-top:10px">
      <div class="lbl">1. 字符扫描进度（课件 P48–65 逐个匹配并右移 position）</div>
      <div class="char-tape">
        <span
          v-for="(ch, idx) in rawInput.split('')"
          :key="idx"
          class="ch-box"
          :class="charClass(idx)"
        >
          {{ ch === ' ' ? '␣' : ch }}
        </span>
      </div>

      <div v-if="lexFailure" class="bad-banner">
        <strong>词法识别终止：</strong>{{ lexFailure }}
      </div>
      <div v-else-if="activeScan" class="scan-info">
        <span>位置 <code>pos = {{ activeScan.pos }}</code></span>
        <span>命中正则：<code>{{ activeScan.pattern }}</code></span>
        <span>匹配文本：<code>"{{ activeScan.matched }}"</code></span>
        <span :class="activeScan.kept ? 'ok-c' : 'muted'">
          {{ activeScan.kept ? `入队 tokens[] (${activeScan.ruleName})` : '空格 NOTYPE -> 丢弃不入队' }}
        </span>
      </div>
    </div>

    <!-- 第一步产出 + 第一步 Plus 消歧 -->
    <div class="out" style="margin-top:10px">
      <div class="lbl">2. 产出 tokens[] 数组（含第一步 Plus：* 与 - 二义性消歧）</div>
      <div class="tok-strip">
        <div
          v-for="(t, i) in shownTokens"
          :key="i"
          class="tok-card"
          :class="{ disambig: !!t.disambigNote }"
        >
          <div class="tok-idx">#{{ i }}</div>
          <div class="tok-type">
            <span v-if="t.origType" class="strike">{{ t.origType }}</span>
            <span>{{ t.type }}</span>
          </div>
          <div class="tok-str">"{{ t.str }}"</div>
          <div v-if="t.disambigNote" class="tok-tag">消歧</div>
        </div>
        <div v-if="shownTokens.length === 0" class="muted" style="font-size:12px">点击“单步扫描”或“一步到底”观察 tokens[] 生成过程...</div>
      </div>

      <div v-if="disambigLogs.length > 0 && curStep >= scanSteps.length" class="disambig-list">
        <div v-for="(d, idx) in disambigLogs" :key="idx" class="dis-item">
          <strong>tokens[{{ d.idx }}] "{{ d.str }}"：</strong>{{ d.note }}
        </div>
      </div>
    </div>
  </Widget>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { lexExpression, disambiguateTokens } from '../lib/pa23';

const presets = [
  { label: 'P48: 4+3*(2- 1)', expr: '4+3*(2- 1)' },
  { label: 'P69: 解引用与负号 *0x100 + -5', expr: '*0x100 + -5' },
  { label: 'P26: $edx + $eax * 4 + 0x40', expr: '$edx + $eax * 4 + 0x40' },
  { label: '嵌套: *test_data - *(ans + 4)', expr: '*test_data - *(ans + 4)' },
];

const rawInput = ref('4+3*(2- 1)');
const bugHexOrder = ref(false);
const curStep = ref(4);

function selectPreset(s: string) {
  rawInput.value = s;
  curStep.value = 0;
}
function resetStep() { curStep.value = 0; }

const scanResult = computed(() => {
  if (!bugHexOrder.value) return lexExpression(rawInput.value);
  // 故障模式演示：如果先匹配 [0-9]+ 再匹配 0x...，0x100 会被错误切成 NUM("0") 和 SYMB("x100")
  const buggedRules = [
    { pattern: /^ +/, type: 'NOTYPE' as const },
    { pattern: /^==/, type: 'EQ' as const },
    { pattern: /^!=/, type: 'NEQ' as const },
    { pattern: /^&&/, type: 'AND' as const },
    { pattern: /^\|\|/, type: 'OR' as const },
    { pattern: /^[0-9]+/, type: 'NUM' as const },
    { pattern: /^0[xX][0-9a-fA-F]+/, type: 'HEX' as const },
    { pattern: /^\$(eax|ebx|ecx|edx|esp|ebp|esi|edi|eip)\b/i, type: 'REG' as const },
    { pattern: /^[a-zA-Z_][a-zA-Z0-9_]*/, type: 'SYMB' as const },
    { pattern: /^\+/, type: '+' as const },
    { pattern: /^-/, type: '-' as const },
    { pattern: /^\*/, type: '*' as const },
    { pattern: /^\//, type: '/' as const },
    { pattern: /^\(/, type: '(' as const },
    { pattern: /^\)/, type: ')' as const },
    { pattern: /^!/, type: '!' as const },
  ];
  let pos = 0;
  const steps: any[] = [];
  const rawTokens: any[] = [];
  while (pos < rawInput.value.length) {
    const sub = rawInput.value.slice(pos);
    let ok = false;
    for (const r of buggedRules) {
      const m = sub.match(r.pattern);
      if (m) {
        const txt = m[0];
        const tok = r.type === 'NOTYPE' ? undefined : { type: r.type, str: txt };
        steps.push({ pos, remaining: sub, matched: txt, ruleName: r.type, pattern: r.pattern.source.replace(/^\^/, ''), kept: r.type !== 'NOTYPE', token: tok });
        if (tok) rawTokens.push(tok);
        pos += txt.length;
        ok = true;
        break;
      }
    }
    if (!ok) return { ok: false, error: `位置 ${pos} 无法识别字符 "${rawInput.value[pos]}"`, steps, rawTokens };
  }
  return { ok: true, steps, rawTokens };
});

const scanSteps = computed(() => scanResult.value.steps);
const lexFailure = computed(() => {
  if (scanResult.value.ok) return '';
  if (curStep.value >= scanSteps.value.length) return scanResult.value.error;
  return '';
});
const maxStep = computed(() => scanSteps.value.length + 1); // 最后一步执行 disambiguate

const activeScan = computed(() => {
  if (scanSteps.value.length === 0) return null;
  const idx = Math.min(Math.max(curStep.value - 1, 0), scanSteps.value.length - 1);
  return curStep.value === 0 ? null : scanSteps.value[idx];
});

const shownTokens = computed(() => {
  const upto = Math.min(curStep.value, scanSteps.value.length);
  const raw = scanSteps.value.slice(0, upto).filter(s => s.kept && s.token).map(s => ({ ...s.token! }));
  if (curStep.value >= scanSteps.value.length) {
    return disambiguateTokens(raw);
  }
  return raw;
});

const disambigLogs = computed(() => {
  return shownTokens.value
    .map((t, idx) => ({ idx, str: t.str, note: t.disambigNote }))
    .filter(x => !!x.note);
});

function charClass(idx: number) {
  if (curStep.value === 0) return 'pending';
  const s = activeScan.value;
  if (!s) return 'done';
  if (curStep.value > scanSteps.value.length) return 'done';
  if (idx >= s.pos && idx < s.pos + s.matched.length) return s.kept ? 'cur' : 'skip';
  if (idx < s.pos) return 'done';
  return 'pending';
}
</script>

<style scoped>
.expr-input-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px; }
.expr-input {
  flex: 1 1 220px; padding: 6px 10px; border: 1px solid var(--line-2); border-radius: 6px;
  background: var(--paper); color: var(--ink); font-family: var(--vp-font-family-mono); font-size: 13px;
}

.char-tape { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.ch-box {
  min-width: 24px; height: 28px; display: inline-flex; align-items: center; justify-content: center;
  border-radius: 5px; border: 1px solid var(--line);
  font-family: var(--vp-font-family-mono); font-size: 13px; font-weight: 600;
  transition: all .15s;
}
.ch-box.pending { background: var(--paper); color: var(--ink-2); }
.ch-box.done { background: var(--bg2); color: var(--ink-3); text-decoration: line-through; opacity: 0.6; }
.ch-box.cur { background: var(--accent); color: #fff; border-color: var(--accent); transform: scale(1.06); }
.ch-box.skip { background: var(--warn-bg); color: var(--warn); border-color: var(--warn); }

.scan-info {
  margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--line);
  display: flex; flex-wrap: wrap; gap: 12px; font-size: 12.5px; color: var(--ink-2);
}
.bad-banner {
  margin-top: 8px; padding: 8px 10px; border-radius: 6px;
  background: var(--warn-bg); border: 1px solid var(--warn); color: var(--warn); font-size: 12.5px;
}

.tok-strip { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.tok-card {
  min-width: 64px; padding: 6px 9px; border-radius: 7px; border: 1px solid var(--line);
  background: var(--paper); font-family: var(--vp-font-family-mono); text-align: center;
  position: relative;
}
.tok-card.disambig { border-color: var(--accent); background: var(--accent-soft); }
.tok-idx { font-size: 10px; color: var(--ink-3); }
.tok-type { font-size: 11.5px; font-weight: 700; color: var(--prin); margin: 2px 0; }
.tok-str { font-size: 12px; color: var(--ink); }
.strike { text-decoration: line-through; color: var(--ink-3); margin-right: 4px; font-weight: 400; }
.tok-tag {
  position: absolute; top: -7px; right: 4px; font-size: 9.5px; padding: 0 5px;
  border-radius: 999px; background: var(--accent); color: #fff; font-weight: 700;
}

.disambig-list {
  margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line);
  display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; color: var(--ink-2);
}
</style>
