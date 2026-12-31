<template>
  <Widget title="loader() 单步跟踪：PT_LOAD 拷贝与 .bss 清零机制 (P36–46)">
    <div class="ctrl">
      <div class="tab-pills">
        <button :class="{ on: preset === 'toy' }" @click="setPreset('toy')">教学直观例（含非LOAD段 + .bss脏数据）</button>
        <button :class="{ on: preset === 'p40' }" @click="setPreset('p40')">课件 P40 真实参数 (0x1d600 / 0x27240)</button>
      </div>
      <div style="margin-left:auto;display:flex;gap:6px">
        <button class="btn" :disabled="pcIdx === 0" @click="prev">上一步</button>
        <button class="btn primary" :disabled="pcIdx >= trace.length - 1" @click="next">单步执行</button>
        <button class="btn" @click="reset">重置</button>
      </div>
    </div>

    <div class="loader-stack">
      <!-- 上栏：全宽 loader() 源码，保证整行 memcpy / memset 无截断一眼看清 -->
      <div class="code-box">
        <div
          v-for="(line, i) in codeLines"
          :key="i"
          class="code-line"
          :class="{ active: cur.line === i + 1 }"
        >
          <span class="ln">{{ i + 1 }}</span>
          <span class="src">{{ line }}</span>
        </div>
      </div>

      <!-- 下栏：变量监视 + RAM Disk 与物理内存块 -->
      <div class="mem-panel">
        <div class="stats" style="margin-top:0">
          <div class="stat"><div class="k">当前表项 i</div><div class="v">{{ cur.phIdx }}</div></div>
          <div class="stat"><div class="k">p_type</div><div class="v" :class="cur.typeCls">{{ cur.pType }}</div></div>
          <div class="stat"><div class="k">p_filesz / p_memsz</div><div class="v">{{ cur.szPair }}</div></div>
          <div class="stat"><div class="k">返回值 entry</div><div class="v ok-c">{{ cur.ret }}</div></div>
        </div>

        <div class="out prose" style="margin-top:6px">
          <div class="mem-compare-grid">
            <div class="mem-side">
              <div class="lbl">源文件镜像 (RAM Disk @ 0x0)</div>
              <div class="byte-strip">
                <div
                  v-for="b in cur.srcCells"
                  :key="b.id"
                  class="b-cell"
                  :class="b.cls"
                  :title="b.tip"
                >
                  <span class="b-tag">{{ b.label }}</span>
                  <span class="b-val">{{ b.val }}</span>
                </div>
              </div>
            </div>
            <div class="mem-side">
              <div class="lbl">目标物理内存 (Testcase @ {{ cur.vaddrBase }})</div>
              <div class="byte-strip">
                <div
                  v-for="b in cur.dstCells"
                  :key="b.id"
                  class="b-cell"
                  :class="b.cls"
                  :title="b.tip"
                >
                  <span class="b-tag">{{ b.label }}</span>
                  <span class="b-val">{{ b.val }}</span>
                </div>
              </div>
            </div>
          </div>

          <p class="mem-explain">{{ cur.explain }}</p>
        </div>
      </div>
    </div>
  </Widget>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

type Preset = 'toy' | 'p40';
const preset = ref<Preset>('toy');
const pcIdx = ref(0);

const codeLines = [
  'uint32_t loader() {',
  '  Elf32_Ehdr *elf = (void *)0x0;',
  '  Elf32_Phdr *ph  = (void *)elf + elf->e_phoff;',
  '  Elf32_Phdr *eph = ph + elf->e_phnum;',
  '  for (; ph < eph; ph++) {',
  '    if (ph->p_type == PT_LOAD) {',
  '      memcpy((void *)ph->p_vaddr, (void *)elf + ph->p_offset, ph->p_filesz);',
  '      memset((void *)(ph->p_vaddr + ph->p_filesz), 0, ph->p_memsz - ph->p_filesz);',
  '    }',
  '  }',
  '  volatile uint32_t entry = elf->e_entry;',
  '  return entry;',
  '}',
];

interface Cell { id: string; label: string; val: string; cls: string; tip: string; }
interface StepItem {
  line: number;
  phIdx: string;
  pType: string;
  typeCls: string;
  szPair: string;
  ret: string;
  vaddrBase: string;
  srcCells: Cell[];
  dstCells: Cell[];
  explain: string;
}

const toySrcBase: Cell[] = [
  { id: 's0', label: '+0x000', val: 'Ehdr', cls: 'c-dim', tip: 'ELF Header' },
  { id: 's1', label: '+0x034', val: 'Phdr', cls: 'c-dim', tip: 'Program Headers (e_phoff=52)' },
  { id: 's2', label: '+0x1000', val: '.text', cls: 'c-code', tip: '指令机器码 (16KB)' },
  { id: 's3', label: '+0x2000', val: '.rodata', cls: 'c-code', tip: '只读常量' },
  { id: 's4', label: '+0x2800', val: '.data', cls: 'c-data', tip: '已初始化数组 ans[]' },
  { id: 's5', label: '(无)', val: '—', cls: 'c-empty', tip: '.bss 不在 ELF 文件内占用任何字节' },
];

const toyDstDirty: Cell[] = [
  { id: 'd0', label: '0x100000', val: '??', cls: 'c-dirty', tip: '开机残留数据' },
  { id: 'd1', label: '0x101000', val: '??', cls: 'c-dirty', tip: '残留数据' },
  { id: 'd2', label: '0x101800', val: '??', cls: 'c-dirty', tip: '残留数据' },
  { id: 'd3', label: '0x102000', val: '0xDE', cls: 'c-dirty', tip: '非零脏字节！(.bss 将落在此处)' },
  { id: 'd4', label: '0x102004', val: '0xAD', cls: 'c-dirty', tip: '非零脏字节！' },
];

function cloneCells(arr: Cell[], patches: Record<string, Partial<Cell>>): Cell[] {
  return arr.map(c => patches[c.id] ? { ...c, ...patches[c.id] } : { ...c });
}

const traces: Record<Preset, StepItem[]> = {
  toy: [
    {
      line: 2, phIdx: '—', pType: '—', typeCls: '', szPair: '—', ret: '待定', vaddrBase: '0x100000',
      srcCells: cloneCells(toySrcBase, { s0: { cls: 'c-hi' } }),
      dstCells: cloneCells(toyDstDirty, {}),
      explain: '第 2~4 行：令 elf 指向 RAM Disk 起始 0x0，沿 e_phoff=52 定位程序头表数组 ph[0..2]，设好循环上界 eph。注意此时物理内存 0x100000 之后可能残存着随机值或上次运行的脏数据（比如 0xDE, 0xAD）。',
    },
    {
      line: 6, phIdx: '0 / 3', pType: 'PT_PHDR (6)', typeCls: 'bad-c', szPair: '0x60 / 0x60', ret: '待定', vaddrBase: '0x100000',
      srcCells: cloneCells(toySrcBase, { s1: { cls: 'c-hi' } }),
      dstCells: cloneCells(toyDstDirty, {}),
      explain: '第 6 行：检查第 0 项 Program Header，发现 p_type == PT_PHDR（不是 PT_LOAD），if 条件不成立，直接跳过，不往业务内存拷贝。',
    },
    {
      line: 7, phIdx: '1 / 3', pType: 'PT_LOAD (1)', typeCls: 'ok-c', szPair: '0x2000 / 0x2000', ret: '待定', vaddrBase: '0x100000',
      srcCells: cloneCells(toySrcBase, { s2: { cls: 'c-hi' }, s3: { cls: 'c-hi' } }),
      dstCells: cloneCells(toyDstDirty, {
        d0: { val: '.text', cls: 'c-ok' },
        d1: { val: '.rodata', cls: 'c-ok' },
      }),
      explain: '第 7 行：第 1 项是只读/可执行 LOAD 段（.text + .rodata）。执行 memcpy(0x100000, elf + p_offset, p_filesz)，将机器指令和常量精准搬入内存；此时 p_memsz == p_filesz，清零长度为 0。',
    },
    {
      line: 7, phIdx: '2 / 3', pType: 'PT_LOAD (1)', typeCls: 'ok-c', szPair: '0x800 / 0x1800', ret: '待定', vaddrBase: '0x100000',
      srcCells: cloneCells(toySrcBase, { s4: { cls: 'c-hi' }, s5: { cls: 'c-warn' } }),
      dstCells: cloneCells(toyDstDirty, {
        d0: { val: '.text', cls: 'c-ok' },
        d1: { val: '.rodata', cls: 'c-ok' },
        d2: { val: '.data', cls: 'c-ok' },
      }),
      explain: '第 7 行：第 2 项是读写 LOAD 段（包含 .data 和 .bss）。先执行 memcpy 将文件里真实存在的 .data (p_filesz=0x800) 拷贝到 0x101800。但注意后面紧挨着的两个单元依然是 0xDE 和 0xAD！',
    },
    {
      line: 8, phIdx: '2 / 3', pType: 'PT_LOAD (1)', typeCls: 'ok-c', szPair: '0x800 / 0x1800', ret: '待定', vaddrBase: '0x100000',
      srcCells: cloneCells(toySrcBase, { s5: { cls: 'c-warn' } }),
      dstCells: cloneCells(toyDstDirty, {
        d0: { val: '.text', cls: 'c-ok' },
        d1: { val: '.rodata', cls: 'c-ok' },
        d2: { val: '.data', cls: 'c-ok' },
        d3: { val: '0x00', cls: 'c-zero', tip: '已清零！' },
        d4: { val: '0x00', cls: 'c-zero', tip: '已清零！' },
      }),
      explain: '第 8 行（易漏点！）：调用 memset((void *)(p_vaddr + p_filesz), 0, p_memsz - p_filesz)，把多余出来的 [0x102000, 0x103000) 彻底清零！C 语言标准承诺“未初始化全局变量初值为 0”，就是靠 loader() 这一行保证的！',
    },
    {
      line: 12, phIdx: '循环结束', pType: '—', typeCls: '', szPair: '—', ret: '0x00100000', vaddrBase: '0x100000',
      srcCells: cloneCells(toySrcBase, { s0: { cls: 'c-hi' } }),
      dstCells: cloneCells(toyDstDirty, {
        d0: { val: '.text', cls: 'c-ok' },
        d1: { val: '.rodata', cls: 'c-ok' },
        d2: { val: '.data', cls: 'c-ok' },
        d3: { val: '0x00', cls: 'c-zero' },
        d4: { val: '0x00', cls: 'c-zero' },
      }),
      explain: '第 11~12 行：从 ELF 头读取入口地址 elf->e_entry = 0x100000（注意用 volatile 防止极端编译器优化重排）并返回给 init_cond()，随后跳入测试用例主入口。',
    },
  ],
  p40: [
    {
      line: 6, phIdx: 'P40 LOAD 项', pType: 'PT_LOAD', typeCls: 'ok-c', szPair: '0x1d600 / 0x27240', ret: '待定', vaddrBase: '0x00100000',
      srcCells: [
        { id: 'p0', label: '0x000000', val: 'Ehdr+Phdr', cls: 'c-dim', tip: '偏移 0 处' },
        { id: 'p1', label: '0x001000', val: '0x1d600 B', cls: 'c-code', tip: 'Offset=0x1000, FileSiz=0x1d600' },
        { id: 'p2', label: '(文件结束)', val: '无', cls: 'c-empty', tip: 'MemSiz 比 FileSiz 多出的 0x9c40 B 在文件中不存在' },
      ],
      dstCells: [
        { id: 'q0', label: '0x00100000', val: '等待拷贝', cls: 'c-dirty', tip: 'VirtAddr 起' },
        { id: 'q1', label: '+0x1d600', val: '未清零', cls: 'c-dirty', tip: '0x0011d600 ~ 0x00127240 之间需要清零！' },
      ],
      explain: '对照课件 P40：程序头表给出 Offset = 0x001000, VirtAddr = 0x00100000, FileSiz = 0x1d600, MemSiz = 0x27240。问：红框里多出的 0x27240 - 0x1d600 = 0x9c40 字节到底是什么？',
    },
    {
      line: 7, phIdx: 'memcpy', pType: 'PT_LOAD', typeCls: 'ok-c', szPair: '0x1d600 / 0x27240', ret: '待定', vaddrBase: '0x00100000',
      srcCells: [
        { id: 'p0', label: '0x000000', val: 'Ehdr+Phdr', cls: 'c-dim', tip: '' },
        { id: 'p1', label: '0x001000', val: '0x1d600 B', cls: 'c-hi', tip: '正在读出' },
        { id: 'p2', label: '(文件结束)', val: '无', cls: 'c-empty', tip: '' },
      ],
      dstCells: [
        { id: 'q0', label: '0x00100000~0x11d600', val: '已拷贝 0x1d600 B', cls: 'c-ok', tip: '含 .text / .rodata / .data' },
        { id: 'q1', label: '0x0011d600~0x127240', val: '待清零 (0x9c40 B)', cls: 'c-dirty', tip: '.bss 段位置' },
      ],
      explain: '先拷贝有实体字节的部分：从文件偏移 0x001000 复制 FileSiz (0x1d600) 字节到虚拟/物理地址 0x00100000，占据 [0x00100000, 0x0011d600)。',
    },
    {
      line: 8, phIdx: 'memset', pType: 'PT_LOAD', typeCls: 'ok-c', szPair: '0x1d600 / 0x27240', ret: '0x00100000', vaddrBase: '0x00100000',
      srcCells: [
        { id: 'p0', label: '0x000000', val: 'Ehdr+Phdr', cls: 'c-dim', tip: '' },
        { id: 'p1', label: '0x001000', val: '0x1d600 B', cls: 'c-code', tip: '' },
        { id: 'p2', label: '全0(.bss)', val: '0 字节占位', cls: 'c-warn', tip: 'SHT_NOBITS' },
      ],
      dstCells: [
        { id: 'q0', label: '0x00100000~0x11d600', val: '代码与已初始化数据', cls: 'c-ok', tip: '' },
        { id: 'q1', label: '0x0011d600~0x127240', val: '全部清 0 (0x9c40 B)', cls: 'c-zero', tip: '对应未初始化全局变量 .bss！' },
      ],
      explain: '答案揭晓（P40–41）：P40 红框里的全 0 块对应 .bss 等未初始化节（或大数组），在内存中紧跟在 FileSiz 之后，范围 [0x100000+0x1d600, 0x100000+0x27240)，由 memset 填 0！',
    },
  ],
};

const trace = computed(() => traces[preset.value]);
const cur = computed(() => trace.value[Math.min(pcIdx.value, trace.value.length - 1)]);

function setPreset(p: Preset) { preset.value = p; pcIdx.value = 0; }
function prev() { if (pcIdx.value > 0) pcIdx.value--; }
function next() { if (pcIdx.value < trace.value.length - 1) pcIdx.value++; }
function reset() { pcIdx.value = 0; }
</script>

<style scoped>
.loader-stack { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }

.code-line { padding: 2px 6px; font-size: 12px; }
.src { white-space: pre; }
.mem-panel { display: flex; flex-direction: column; min-width: 0; }
.mem-compare-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
@container (max-width: 600px) { .mem-compare-grid { grid-template-columns: minmax(0, 1fr); } }
.mem-side { min-width: 0; }

.byte-strip { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.b-cell {
  flex: 1 1 78px; min-width: 72px;
  border: 1px solid var(--line); border-radius: 6px; padding: 6px 8px;
  display: flex; flex-direction: column; gap: 2px; background: var(--paper);
  font-family: var(--vp-font-family-mono); transition: all .2s;
}
.b-tag { font-size: 10px; color: var(--ink-3); }
.b-val { font-size: 11.5px; font-weight: 700; color: var(--ink); }

.b-cell.c-dim { opacity: 0.65; }
.b-cell.c-code { background: var(--bg2); }
.b-cell.c-data { background: var(--prin-bg); border-color: var(--prin); }
.b-cell.c-empty { border-style: dashed; opacity: 0.7; }
.b-cell.c-warn { background: var(--warn-bg); border-color: var(--warn); border-style: dashed; }
.b-cell.c-dirty { background: var(--warn-bg); border-color: var(--warn); }
.b-cell.c-dirty .b-val { color: var(--warn); }
.b-cell.c-hi { background: var(--accent-soft); border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
.b-cell.c-ok { background: var(--ex-bg); border-color: var(--ex); }
.b-cell.c-ok .b-val { color: var(--ex); }
.b-cell.c-zero { background: var(--prin-bg); border-color: var(--prin); }
.b-cell.c-zero .b-val { color: var(--prin); }

.mem-explain { font-size: 13px; color: var(--ink-2); line-height: 1.55; margin: 12px 0 0; padding-top: 8px; border-top: 1px solid var(--line); }
</style>
