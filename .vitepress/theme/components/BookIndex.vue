<script setup lang="ts">
import { computed, ref } from 'vue'
import book from '../lib/book.json'

type Row = [string, string, string, string, string, string]
const rows = book as Row[]

const q = ref('')
const ch = ref(0)
const scope = ref<'all' | 'focus' | 'active' | 'skip'>('all')

const labels: Record<string, string> = {
  must: '必考',
  high: '常考',
  weak: '弱化',
  skip: '不考',
}

const found = computed(() => {
  const kw = q.value.trim().toLowerCase()
  return rows.filter(([sec, title, page, st, , note]) => {
    const num = Number(sec.replace(/^\*/, '')[0])
    if (ch.value && num !== ch.value) return false
    if (scope.value === 'focus' && st !== 'must') return false
    if (scope.value === 'active' && st === 'skip') return false
    if (scope.value === 'skip' && st !== 'skip') return false
    if (!kw) return true
    return (sec + ' ' + title + ' ' + page + ' ' + note + ' ' + (labels[st] || '')).toLowerCase().includes(kw)
  })
})
</script>

<template>
  <div class="lab book-finder">
    <header>第 1 版纸书页码实时检索（P.1–P.423）</header>
    <div class="bar">
      <select v-model.number="ch" aria-label="教材章节">
        <option :value="0">全部 1–9 章</option>
        <option v-for="i in 9" :key="i" :value="i">第 {{ i }} 章</option>
      </select>
      <input
        style="width: 240px; flex: 1 1 180px"
        type="text"
        v-model="q"
        placeholder="搜知识点/页码：x86-64 / COMMON / IDT / 341"
        aria-label="查找教材知识点或页码"
      />
      <button @click="q = ''; ch = 0; scope = 'all'">重置</button>
    </div>
    <div class="bar scope-bar">
      <button :class="{ on: scope === 'all' }" @click="scope = 'all'">全部 ({{ rows.length }})</button>
      <button :class="{ on: scope === 'focus' }" @click="scope = 'focus'">只看必考核心</button>
      <button :class="{ on: scope === 'active' }" @click="scope = 'active'">隐藏明确不考</button>
      <button :class="{ on: scope === 'skip' }" @click="scope = 'skip'">仅看不考剪枝</button>
    </div>
    <div class="hint">
      命中 <b>{{ found.length }}</b> 条 · 左侧为机械工业出版社《计算机系统：基于 x86+Linux 平台》第 1 版（2024–2026 同版印次）<b>真实纸书页码</b>，右侧可直达本站讲义。
    </div>
    <div class="b-list">
      <div class="b-row" v-for="r in found" :key="r[0] + r[2]" :class="'st-' + r[3]">
        <div class="b-page">
          <span class="pg">{{ r[2] }}</span>
          <small>{{ r[0] }}</small>
        </div>
        <div class="b-main">
          <div class="b-title">{{ r[1] }}</div>
          <div class="b-note">{{ r[5] }}</div>
        </div>
        <div class="b-side">
          <span class="b-tag" :class="'t-' + r[3]">{{ labels[r[3]] || r[3] }}</span>
          <a class="b-link" :href="'/ics-handouts/study/' + r[4]">讲义 ↗</a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.book-finder header::before { content: '翻书查'; }
.scope-bar { margin-top: 6px; }
.b-list { max-height: 480px; overflow: auto; margin-top: 10px; border-top: 1px solid var(--line); }
.b-row {
  display: grid;
  grid-template-columns: 98px minmax(0, 1fr) auto;
  gap: 10px 12px;
  align-items: start;
  padding: 10px 6px;
  border-bottom: 1px solid var(--line-2);
}
.b-row.st-skip { opacity: 0.72; }
.b-page { display: flex; flex-direction: column; gap: 2px; font-family: var(--vp-font-family-mono); }
.b-page .pg {
  display: inline-block;
  font-weight: 700;
  font-size: 13px;
  color: var(--accent);
  background: var(--accent-soft);
  padding: 2px 7px;
  border-radius: 6px;
  text-align: center;
  white-space: nowrap;
}
.b-page small { font-size: 11.5px; color: var(--ink-3); text-align: center; }
.b-title { font-weight: 600; font-size: 14px; color: var(--ink); line-height: 1.5; }
.b-note { font-size: 12.5px; color: var(--ink-2); line-height: 1.55; margin-top: 2px; }
.b-side { display: flex; flex-direction: column; align-items: flex-end; gap: 5px; white-space: nowrap; }
.b-tag { font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 5px; }
.t-must { background: var(--exam-bg); color: var(--exam); }
.t-high { background: var(--prin-bg); color: var(--prin); }
.t-weak { background: var(--bg2); color: var(--ink-3); }
.t-skip { background: var(--warn-bg); color: var(--warn); }
.b-link { font-size: 12.5px; font-weight: 600; color: var(--accent); text-decoration: none; }
.b-link:hover { text-decoration: underline; }
@media (max-width: 600px) {
  .b-row { grid-template-columns: 82px minmax(0, 1fr); }
  .b-side { grid-column: 1 / -1; flex-direction: row; align-items: center; justify-content: space-between; padding-top: 2px; }
}
</style>
