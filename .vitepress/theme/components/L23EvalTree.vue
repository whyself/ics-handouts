<template>
  <Widget title="eval() BNF 递归拆解、括号陷阱与主运算符 (Dominant Operator) 步进器 (P73–80)">
    <div class="ctrl">
      <div class="tab-pills">
        <button
          v-for="p in presets"
          :key="p.expr"
          :class="{ on: exprText === p.expr }"
          @click="selectPreset(p.expr)"
        >
          {{ p.label }}
        </button>
      </div>
    </div>

    <div class="input-bar">
      <input v-model="exprText" class="expr-input" placeholder="输入表达式，如 (4+3)*(2-1) 或 *test_data + 4" />
      <div style="display:flex;gap:6px">
        <button class="btn" :disabled="activeStep <= 0" @click="activeStep--">上一步</button>
        <button class="btn primary" :disabled="activeStep >= traceSteps.length - 1" @click="activeStep++">
          {{ curTrace?.phase === 'down' ? '继续拆解 (↓)' : curTrace?.phase === 'up' ? '回溯求值 (↑)' : '完成' }}
        </button>
        <button class="btn" @click="activeStep = traceSteps.length - 1">看终局</button>
        <button class="btn" @click="activeStep = 0">重置</button>
      </div>
    </div>

    <div v-if="parseErr" class="err-box">
      <strong>解析/求值报错 (*success = false)：</strong>{{ parseErr }}
    </div>

    <template v-if="flatTree.length > 0">
      <!-- 主运算符定位条 -->
      <div v-if="curNode" class="out" style="margin-top:10px">
        <div class="lbl">当前焦点子区间 eval({{ curNode.p }}, {{ curNode.q }})</div>
        <div class="sub-tokens">
          <div
            v-for="(t, idx) in allTokens"
            :key="idx"
            class="sub-tok"
            :class="{
              inrange: idx >= curNode.p && idx <= curNode.q,
              dom: curNode.dominantIdx === idx,
              out: idx < curNode.p || idx > curNode.q,
            }"
          >
            <span class="ti">{{ idx }}</span>
            <span class="ts">{{ t.str }}</span>
            <span class="td">d={{ tokenDepths[idx] }}</span>
          </div>
        </div>
        <div class="paren-note" v-if="curNode.parenCheck">
          <strong>check_parentheses({{ curNode.p }}, {{ curNode.q }})：</strong>{{ curNode.parenCheck }}
        </div>
        <div class="rule-note">
          <strong>{{ curTrace?.phase === 'down' ? '① 自顶向下套用 BNF：' : '② 自底向上回溯求值：' }}</strong>
          <code>{{ curNode.ruleApplied }}</code>
        </div>
      </div>

      <!-- 递归调用树缩进视图 -->
      <div class="tree-box">
        <div class="tree-head">
          <span>BNF 递归调用树（&darr; 自顶向下分解 &rarr; &uarr; 自底向上计算）</span>
          <span v-if="finalVal !== undefined" class="ok-c">
            最终结果: {{ finalVal }} (0x{{ finalVal.toString(16).padStart(8, '0') }})
          </span>
        </div>
        <div
          v-for="item in flatTree"
          :key="item.node.id"
          class="tree-row"
          :class="{
            focus: curNode?.id === item.node.id,
            solved: isSolvedAtStep(item.node.id),
            hiddenNode: !isDiscoveredAtStep(item.node.id),
            errNode: !!item.node.error,
          }"
          :style="{ paddingLeft: (12 + item.depth * 22) + 'px' }"
          @click="jumpToNode(item.node.id)"
        >
          <span class="t-branch">{{ item.depth === 0 ? 'ROOT' : '└─' }}</span>
          <span class="t-range">[{{ item.node.p }}..{{ item.node.q }}]</span>
          <code class="t-expr">{{ item.node.exprText }}</code>
          <span v-if="item.node.dominantSym" class="t-op">主: {{ item.node.dominantSym }}</span>
          <span class="t-val">
            <template v-if="item.node.error">✗ {{ item.node.error }}</template>
            <template v-else-if="isSolvedAtStep(item.node.id) && item.node.value !== undefined">
              = {{ item.node.value }} (0x{{ item.node.value.toString(16) }})
            </template>
            <template v-else>待计算…</template>
          </span>
        </div>
      </div>
    </template>
  </Widget>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { DEFAULT_ENV, lexExpression, disambiguateTokens, buildEvalTree, type EvalNode } from '../lib/pa23';

const presets = [
  { label: 'P77: 4+3*(2- 1)', expr: '4+3*(2- 1)' },
  { label: '括号陷阱: (4+3)*(2-1)', expr: '(4+3)*(2-1)' },
  { label: '左结合: 10 - 3 - 2', expr: '10 - 3 - 2' },
  { label: '右结合单目: --5 + *test_data', expr: '--5 + *test_data' },
  { label: '综合: $edx + $eax * 4 + 0x30', expr: '$edx + $eax * 4 + 0x30' },
];

const exprText = ref('4+3*(2- 1)');
const activeStep = ref(0);

function selectPreset(s: string) {
  exprText.value = s;
  activeStep.value = 0;
}

const evalData = computed(() => {
  const lex = lexExpression(exprText.value);
  if (!lex.ok) return { err: lex.error, tokens: [], root: undefined };
  const tokens = disambiguateTokens(lex.rawTokens);
  const res = buildEvalTree(tokens, DEFAULT_ENV);
  return { err: res.ok ? '' : res.error, tokens, root: res.root };
});

const parseErr = computed(() => evalData.value.err || '');
const allTokens = computed(() => evalData.value.tokens);

const tokenDepths = computed(() => {
  let d = 0;
  return allTokens.value.map(t => {
    if (t.type === '(') { const cur = d; d++; return cur; }
    if (t.type === ')') { d--; return Math.max(0, d); }
    return Math.max(0, d);
  });
});

interface FlatRow { node: EvalNode; depth: number; }
const flatTree = computed<FlatRow[]>(() => {
  const out: FlatRow[] = [];
  function walk(n: EvalNode | undefined, depth: number) {
    if (!n) return;
    out.push({ node: n, depth });
    for (const c of n.children) walk(c, depth + 1);
  }
  walk(evalData.value.root, 0);
  return out;
});

interface TraceStep { phase: 'down' | 'up'; nodeId: number; }
const traceSteps = computed<TraceStep[]>(() => {
  const steps: TraceStep[] = [];
  function dfs(n: EvalNode | undefined) {
    if (!n) return;
    steps.push({ phase: 'down', nodeId: n.id });
    for (const c of n.children) dfs(c);
    steps.push({ phase: 'up', nodeId: n.id });
  }
  dfs(evalData.value.root);
  return steps;
});

const curTrace = computed(() => {
  if (traceSteps.value.length === 0) return null;
  const idx = Math.min(activeStep.value, traceSteps.value.length - 1);
  return traceSteps.value[idx];
});

const curNode = computed(() => {
  const id = curTrace.value?.nodeId;
  return flatTree.value.find(r => r.node.id === id)?.node || flatTree.value[0]?.node;
});

const finalVal = computed(() => {
  const r = evalData.value.root;
  if (!r || r.error) return undefined;
  return r.value;
});

function isDiscoveredAtStep(id: number) {
  const limit = Math.min(activeStep.value, traceSteps.value.length - 1);
  for (let i = 0; i <= limit; i++) {
    if (traceSteps.value[i].nodeId === id) return true;
  }
  return false;
}

function isSolvedAtStep(id: number) {
  const limit = Math.min(activeStep.value, traceSteps.value.length - 1);
  for (let i = 0; i <= limit; i++) {
    if (traceSteps.value[i].phase === 'up' && traceSteps.value[i].nodeId === id) return true;
  }
  return false;
}

function jumpToNode(id: number) {
  const idx = traceSteps.value.findIndex(s => s.nodeId === id && s.phase === 'up');
  if (idx >= 0) activeStep.value = idx;
}
</script>

<style scoped>
.input-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; align-items: center; }
.expr-input {
  flex: 1 1 220px; padding: 6px 10px; border: 1px solid var(--line-2); border-radius: 6px;
  background: var(--paper); color: var(--ink); font-family: var(--vp-font-family-mono); font-size: 13px;
}
.err-box {
  margin-top: 10px; padding: 8px 12px; border-radius: 8px;
  border: 1px solid var(--warn); background: var(--warn-bg); color: var(--warn); font-size: 12.5px;
}

.sub-tokens { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.sub-tok {
  min-width: 44px; padding: 4px 8px; border-radius: 6px; border: 1px solid var(--line);
  background: var(--paper); text-align: center; font-family: var(--vp-font-family-mono);
  display: flex; flex-direction: column; gap: 1px;
}
.sub-tok.out { opacity: 0.28; }
.sub-tok.inrange { border-color: var(--prin); background: var(--prin-bg); }
.sub-tok.dom { border-color: var(--accent); background: var(--accent); color: #fff; transform: scale(1.06); }
.sub-tok.dom .ti, .sub-tok.dom .td { color: rgba(255,255,255,0.85); }
.ti { font-size: 9.5px; color: var(--ink-3); }
.ts { font-size: 12.5px; font-weight: 700; }
.td { font-size: 9.5px; color: var(--ink-3); }

.paren-note { margin-top: 8px; font-size: 12.5px; color: var(--ink-2); }
.rule-note { margin-top: 4px; font-size: 12.5px; color: var(--ink); }

.tree-box {
  margin-top: 10px; border: 1px solid var(--line); border-radius: 9px; overflow: hidden; background: var(--paper);
}
.tree-head {
  display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 8px 12px; background: var(--bg2); border-bottom: 1px solid var(--line);
  font-size: 12px; font-weight: 600; color: var(--ink-2);
}
.tree-row {
  display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; padding: 6px 12px; border-bottom: 1px solid var(--line);
  font-size: 12.5px; cursor: pointer; transition: background .12s, opacity .15s; min-width: 0;
}
.tree-row:last-child { border-bottom: none; }
.tree-row:hover { background: var(--bg2); }
.tree-row.hiddenNode { opacity: 0.25; }
.tree-row.focus { background: var(--accent-soft); }
.tree-row.errNode { background: var(--warn-bg); }
.t-branch { font-family: var(--vp-font-family-mono); font-size: 11px; color: var(--ink-3); }
.t-range { font-family: var(--vp-font-family-mono); font-size: 11px; color: var(--ink-3); }
.t-expr { font-family: var(--vp-font-family-mono); color: var(--ink); font-weight: 600; }
.t-op {
  font-size: 11px; padding: 1px 6px; border-radius: 4px;
  background: var(--accent-soft); color: var(--accent); font-weight: 600;
}
.t-val { margin-left: auto; font-family: var(--vp-font-family-mono); font-size: 12px; color: var(--ex); font-weight: 600; }
.tree-row.errNode .t-val { color: var(--warn); }
</style>
