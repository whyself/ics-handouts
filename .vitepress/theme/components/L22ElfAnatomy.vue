<template>
  <Widget title="ELF 文件双视图透视：链接视图 vs 执行视图 (P8–15, P40, P72)">
    <div class="ctrl">
      <div class="tab-pills">
        <button :class="{ on: view === 'exec' }" @click="setView('exec')">执行视图 (Program Headers)</button>
        <button :class="{ on: view === 'link' }" @click="setView('link')">链接视图 (Section Headers)</button>
        <button :class="{ on: view === 'ehdr' }" @click="setView('ehdr')">ELF 头核心索引 (Elf32_Ehdr)</button>
      </div>
      <div class="tab-pills" style="margin-left:auto">
        <button
          v-for="cmd in readelfCmds"
          :key="cmd.flag"
          :class="{ on: activeCmd === cmd.flag }"
          @click="selectCmd(cmd.flag)"
        >
          readelf {{ cmd.flag }}
        </button>
      </div>
    </div>

    <div class="anat-grid">
      <!-- 左侧：ELF 文件结构块 -->
      <div class="elf-col">
        <div class="elf-hint muted">文件开头 (0x0000) &rarr; 点击区块查看字段与对应视图</div>
        <div class="elf-stack">
          <button
            v-for="blk in blocks"
            :key="blk.id"
            class="elf-blk"
            :class="[
              blk.cls,
              {
                active: selected === blk.id,
                dim: !isRelevant(blk.id),
                linkhi: isHighlighted(blk.id),
              }
            ]"
            @click="selected = blk.id"
          >
            <span class="blk-name">{{ blk.title }}</span>
            <span class="blk-meta">{{ blk.meta }}</span>
          </button>
        </div>
        <div class="elf-hint muted">文件末尾 (Section Header Table 在末尾)</div>
      </div>

      <!-- 右侧：索引链路与字段解析 -->
      <div class="detail-col">
        <div class="out prose" style="margin-top:0">
          <div class="lbl">{{ currentBlock.badge }}</div>
          <div class="blk-head">{{ currentBlock.title }}</div>
          <p class="blk-desc">{{ currentBlock.desc }}</p>
          <div class="kv-list">
            <div v-for="kv in currentBlock.fields" :key="kv.k" class="kv-row">
              <code>{{ kv.k }}</code>
              <span>{{ kv.v }}</span>
            </div>
          </div>
        </div>

        <div class="out prose" style="margin-top:10px">
          <div class="lbl">readelf {{ activeCmd }} 对照（课件 P8 / P35 / P71）</div>
          <div class="cmd-desc"><strong>作用：</strong>{{ currentCmd.desc }}</div>
          <pre class="mini-pre">{{ currentCmd.sample }}</pre>
        </div>

        <div class="legend-row">
          <span class="leg-item"><i class="dot r"></i>ELF 头索引 (e_phoff / e_shoff)</span>
          <span class="leg-item"><i class="dot p"></i>Program Header &rarr; PT_LOAD 装载段</span>
          <span class="leg-item"><i class="dot b"></i>Section Header &rarr; 节位置与 .shstrtab</span>
          <span class="leg-item"><i class="dot g"></i>.symtab.st_name &rarr; .strtab 字符偏移</span>
        </div>
      </div>
    </div>
  </Widget>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

type ViewType = 'exec' | 'link' | 'ehdr';
const view = ref<ViewType>('exec');
const selected = ref<string>('ehdr');
const activeCmd = ref<string>('-l');

function setView(v: ViewType) {
  view.value = v;
  if (v === 'exec') { selected.value = 'phdr'; activeCmd.value = '-l'; }
  else if (v === 'link') { selected.value = 'shdr'; activeCmd.value = '-S'; }
  else { selected.value = 'ehdr'; activeCmd.value = '-h'; }
}

function selectCmd(flag: string) {
  activeCmd.value = flag;
  if (flag === '-h') { view.value = 'ehdr'; selected.value = 'ehdr'; }
  else if (flag === '-l') { view.value = 'exec'; selected.value = 'phdr'; }
  else if (flag === '-S') { view.value = 'link'; selected.value = 'shdr'; }
  else if (flag === '-s') { view.value = 'link'; selected.value = 'symtab'; }
}

const blocks = [
  { id: 'ehdr', title: 'ELF Header（固定 52B）', meta: '偏移 0x0000', cls: 'c-red' },
  { id: 'phdr', title: 'Program Headers（程序头表）', meta: 'e_phoff = 52 (3 项 * 32B)', cls: 'c-purple' },
  { id: 'init', title: '.init 节', meta: '初始化代码', cls: 'c-sec' },
  { id: 'text', title: '.text 节（程序代码）', meta: 'OFFSET 0x1000 起 · 可执行', cls: 'c-sec' },
  { id: 'rodata', title: '.rodata 节（只读数据）', meta: '字符串常量等 · R', cls: 'c-sec' },
  { id: 'data', title: '.data 节（已初始化全局变量）', meta: '占文件空间 · RW', cls: 'c-sec' },
  { id: 'bss', title: '.bss 节（未初始化全局变量）', meta: '文件中不占字节！仅占内存 MemSiz', cls: 'c-warn' },
  { id: 'symtab', title: '.symtab 节（符号表）', meta: 'Off 0x44cc · 25 entries', cls: 'c-green' },
  { id: 'strtab', title: '.strtab 节（符号名称字符串表）', meta: 'Off 0x465c · Size 0x78', cls: 'c-green' },
  { id: 'shstrtab', title: '.shstrtab 节（节名称字符串表）', meta: 'Off 0x46d4 · e_shstrndx=14', cls: 'c-blue' },
  { id: 'shdr', title: 'Section Headers（节头表）', meta: 'e_shoff = 18276 (15 项 * 40B)', cls: 'c-blue' },
];

const details: Record<string, { badge: string; title: string; desc: string; fields: { k: string; v: string }[] }> = {
  ehdr: {
    badge: '固定位于文件偏移 0x0',
    title: 'Elf32_Ehdr — 整份 ELF 的总目录',
    desc: '无论是操作系统 loader 还是调试器符号表解析，第一步都是先把文件头读出来：确认魔数 0x7f ELF、拿到入口 e_entry，并顺着 e_phoff / e_shoff 找到两个头表。',
    fields: [
      { k: 'e_ident[16]', v: '7f 45 4c 46 ... (ELF 魔数与 32 位小端标识)' },
      { k: 'e_entry', v: '0x100000 (PA 2-2 修改链接脚本后的入口地址)' },
      { k: 'e_phoff / e_phentsize / e_phnum', v: '52 B 偏移 / 32 B 每项 / 3 项 (exec 视图核心)' },
      { k: 'e_shoff / e_shentsize / e_shnum', v: '18276 B 偏移 / 40 B 每项 / 15 项 (link 视图核心)' },
      { k: 'e_shstrndx', v: '14 (第 14 项节头即 .shstrtab，用于查所有节名)' },
    ],
  },
  phdr: {
    badge: '执行视图核心 · PA 2-2 loader() 用',
    title: 'Elf32_Phdr — 告诉加载器“把哪些字节搬到哪”',
    desc: '操作系统装载程序时根本不关心函数名或节划分，只按 Segment 权限装载。遍历 ph[0..e_phnum-1]，遇到 p_type == PT_LOAD 就把 [p_offset, p_offset+p_filesz) 拷贝到 p_vaddr，再把多余部分清零。',
    fields: [
      { k: 'p_type', v: 'PT_LOAD (值为 1) 才需要装载；如 GNU_STACK/NOTE 则跳过' },
      { k: 'p_offset', v: 'Segment 在 ELF 文件中的起始偏移 (例: 0x001000)' },
      { k: 'p_vaddr / p_paddr', v: '目标内存虚拟地址 / 物理地址 (例: 0x00100000)' },
      { k: 'p_filesz', v: '在 ELF 文件中实际占据的字节数 (例: 0x1d600)' },
      { k: 'p_memsz', v: '在内存中需要占据的字节数 (>= p_filesz，例: 0x27240)' },
    ],
  },
  init: {
    badge: '代码段组成部分',
    title: '.init 节',
    desc: '程序启动初始化指令，随同 .text 一并被合并进只读/可执行 LOAD Segment，装载到内存对应偏移。',
    fields: [
      { k: '所属 Segment', v: 'PT_LOAD (R E 权限)' },
      { k: '在目标文件 (.o)', v: '以 Section 形式存在；经 ld 链接后才拥有运行虚拟地址' },
    ],
  },
  text: {
    badge: '代码节 · 可执行',
    title: '.text 节（机器指令）',
    desc: '存放编译生成的全部 x86 机器指令（如 start、main）。在 PA 2-2 中必须通过 -Ttext=0x100000 把它的运行地址从 0x30000 移到 0x100000，避开 Kernel。',
    fields: [
      { k: 'sh_type / flags', v: 'PROGBITS / AX (Alloc + Exec)' },
      { k: 'PA 2-2 关键改动', v: 'testcase/Makefile: LDFLAGS += -Ttext=0x100000' },
    ],
  },
  rodata: {
    badge: '只读数据节',
    title: '.rodata 节',
    desc: '存放字符串字面量、const 常量表等不可改写的数据。在链接脚本合并后，通常放在相邻的可装载段中。',
    fields: [
      { k: '典型内容', v: '格式化字符串、只读查找表等' },
      { k: '是否占文件字节', v: '是，包含在对应 PT_LOAD 的 FileSiz 内' },
    ],
  },
  data: {
    badge: '读写数据节',
    title: '.data 节（已初始化全局变量）',
    desc: '例如 int ans[] = { ... }; —— 因为需要记住初始值，所以必须真实保存在 ELF 文件中，计入 p_filesz。',
    fields: [
      { k: '典型例子 (P41)', v: 'testcase/src/add.c 中的 int ans[] = { 0, 1, 0, ... }' },
      { k: '内存位置', v: '位于 FileSiz 覆盖范围内，loader() 直接 memcpy 搬过去' },
    ],
  },
  bss: {
    badge: '高频考点 · FileSiz < MemSiz 的真因',
    title: '.bss 节（未初始化全局变量，文件里啥也没存！）',
    desc: '如 int test_data[8]; —— 全局未初始化变量全为 0，没必要在磁盘 ELF 文件里存一万个 0 字节占体积。所以在 ELF 头里记类型为 NOBITS，只把 p_memsz 加大；loader 必须负责把多出的 [p_vaddr + p_filesz, p_vaddr + p_memsz) 清零！',
    fields: [
      { k: 'sh_type', v: 'SHT_NOBITS（不占文件空间）' },
      { k: '为何必须手动清零', v: '物理内存里可能残留着内核/上一个程序的非零脏数据！' },
      { k: 'PPT P40 示例', v: 'FileSiz=0x1d600, MemSiz=0x27240 -> 多出 0x9c40 字节需清零' },
    ],
  },
  symtab: {
    badge: '链接视图 · PA 2-3 调试器用',
    title: '.symtab 节（Symbol Table，25 个表项）',
    desc: '记录变量名和函数名对应的运行时地址（st_value）、大小（st_size）及类型（STT_OBJECT / STT_FUNC）。但它不直接存名字字符串，只存一个整数偏移 st_name！',
    fields: [
      { k: 'Section [12] .symtab', v: 'Off=0x0044cc, Size=0x190, ES=0x10 (16B/项, 共25项), Lk=13' },
      { k: 'Elf32_Sym.st_name', v: '名字在 .strtab 节起始地址后的字节偏移量 (例: 0x6d)' },
      { k: 'Elf32_Sym.st_value', v: '符号运行时地址 (例: test_data -> 0x00032020)' },
      { k: 'ELF32_ST_TYPE(st_info)', v: '区分数据对象 (STT_OBJECT=1) 或函数 (STT_FUNC=2)' },
    ],
  },
  strtab: {
    badge: '字符池 · 配合 .symtab 使用',
    title: '.strtab 节（String Table）',
    desc: '所有符号名连续紧凑地排列在一块内存里，每个名字用 \\0 结尾。第 24 号符号 test_data 的 st_name = 0x6d，从 .strtab 偏移 0x465c + 0x6d = 0x46c9 处读到 \\0 即可还原 "test_data"。',
    fields: [
      { k: 'Section [13] .strtab', v: 'Off=0x00465c, Size=0x000078' },
      { k: '地址计算公式', v: 'strtab + symtab[i].st_name (字符串首地址)' },
    ],
  },
  shstrtab: {
    badge: '元字符池 · 查找各节自己的名字',
    title: '.shstrtab 节（Section Header String Table）',
    desc: 'Section Header 自己也只存整数 sh_name，它去查的是第 e_shstrndx(=14) 号节 .shstrtab！这是 PA 2-3 nemu/src/monitor/elf.c 初始化时区分 .symtab 和 .strtab 的关键。',
    fields: [
      { k: 'Section [14] .shstrtab', v: 'Off=0x0046d4, Size=0x000090' },
      { k: '识别节名条件', v: 'strcmp(shstrtab + sh[i].sh_name, ".symtab") == 0' },
    ],
  },
  shdr: {
    badge: '链接视图核心 · 文件末尾',
    title: 'Elf32_Shdr — 节头表（15 项 × 40B）',
    desc: '可重定位文件 (.o) 可以没有程序头表，但必须有节头表给链接器 ld 和调试器 GDB/NEMU 使用。通过 e_shoff 定位到这里，遍历找到 SHT_SYMTAB 和 .strtab 的文件偏移与大小。',
    fields: [
      { k: '位置计算', v: 'sh = fseek 到 e_shoff (18276)，读入 e_shnum (15) 项' },
      { k: '关键字段', v: 'sh_name (节名偏移)、sh_offset (文件偏移)、sh_size (节大小)' },
    ],
  },
};

const readelfCmds = [
  {
    flag: '-h',
    desc: '只查看 ELF Header（验证文件类型、入口点 e_entry、两张表的偏移与项数）',
    sample: `Entry point address:       0x30000 (PA2-2后 0x100000)
Start of program headers:  52 (bytes into file)
Start of section headers:  18276 (bytes into file)
Size of program headers:   32 (bytes)  Num: 3
Size of section headers:   40 (bytes)  Num: 15
Section header strtab idx: 14`,
  },
  {
    flag: '-l',
    desc: '查看 Program Headers（执行视图：loader 需要重点检查 PT_LOAD 段）',
    sample: `Type Offset   VirtAddr   PhysAddr   FileSiz MemSiz Flg Align
LOAD 0x001000 0x00100000 0x00100000 0x1d600 0x27240 RWE 0x1000`,
  },
  {
    flag: '-S',
    desc: '查看 Section Headers（链接视图：核对 .bss NOBITS、.symtab、.strtab 偏移）',
    sample: `[12] .symtab   SYMTAB 00000000 0044cc 000190 10 13 21 4
[13] .strtab   STRTAB 00000000 00465c 000078 00  0  0 1
[14] .shstrtab STRTAB 00000000 0046d4 000090 00  0  0 1`,
  },
  {
    flag: '-s',
    desc: '查看 Symbol Table（符号名、运行地址 st_value、对象/函数类型）',
    sample: `Num:   Value Size Type   Bind   Vis    Ndx Name
 22: 00032000  28 OBJECT GLOBAL DEFAULT  3 ans
 24: 00032020  32 OBJECT GLOBAL DEFAULT  4 test_data`,
  },
  {
    flag: '-a',
    desc: '查看以上全部信息（等价于 -h -l -S -s -r -d 等全部选项的组合）',
    sample: `$ readelf -a testcase/bin/add | less`,
  },
];

const currentBlock = computed(() => details[selected.value] || details.ehdr);
const currentCmd = computed(() => readelfCmds.find(c => c.flag === activeCmd.value) || readelfCmds[0]);

function isRelevant(id: string) {
  if (view.value === 'ehdr') return ['ehdr', 'phdr', 'shdr'].includes(id);
  if (view.value === 'exec') return ['ehdr', 'phdr', 'init', 'text', 'rodata', 'data', 'bss'].includes(id);
  return ['ehdr', 'shdr', 'symtab', 'strtab', 'shstrtab', 'text', 'data', 'bss'].includes(id);
}

function isHighlighted(id: string) {
  if (selected.value === 'ehdr') return ['phdr', 'shdr'].includes(id);
  if (selected.value === 'phdr') return ['init', 'text', 'rodata', 'data', 'bss'].includes(id);
  if (selected.value === 'shdr') return ['shstrtab', 'symtab', 'strtab', 'init', 'text', 'rodata', 'data', 'bss'].includes(id);
  if (selected.value === 'symtab') return id === 'strtab';
  return false;
}
</script>

<style scoped>
.anat-grid { display: grid; grid-template-columns: minmax(0, 0.83fr) minmax(0, 1.17fr); gap: 14px; margin-top: 12px; align-items: start; }
@container (max-width: 660px) { .anat-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 780px) { .anat-grid { grid-template-columns: minmax(0, 1fr); } }

.elf-col, .detail-col { display: flex; flex-direction: column; min-width: 0; max-width: 100%; }
.elf-col { gap: 6px; }
.elf-hint { font-size: 11.5px; color: var(--ink-3); text-align: center; }
.elf-stack { display: flex; flex-direction: column; gap: 4px; padding: 8px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg2); }

.elf-blk {
  display: flex; flex-direction: column; align-items: flex-start; gap: 2px;
  padding: 6px 10px; border-radius: 7px; border: 1px solid var(--line);
  background: var(--paper); cursor: pointer; text-align: left; font-family: inherit;
  transition: transform .12s, border-color .15s, opacity .15s, box-shadow .15s;
}
.elf-blk:hover { border-color: var(--accent); transform: translateX(2px); }
.elf-blk.active { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
.elf-blk.linkhi { border-style: dashed; border-color: var(--prin); background: var(--prin-bg); }
.elf-blk.dim { opacity: 0.42; }

.blk-name { font-size: 12.5px; font-weight: 600; color: var(--ink); line-height: 1.3; }
.blk-meta { font-family: var(--vp-font-family-mono); font-size: 11px; color: var(--ink-3); line-height: 1.3; }

.c-red { border-left: 4px solid #c43c2b; }
.c-purple { border-left: 4px solid #7a42a8; }
.c-blue { border-left: 4px solid #2b6cb0; }
.c-green { border-left: 4px solid #2e7d32; }
.c-warn { border-left: 4px solid var(--warn); }
.c-sec { border-left: 4px solid var(--line-2); }

.blk-head { font-size: 15px; font-weight: 700; color: var(--ink); margin-bottom: 4px; }
.blk-desc { font-size: 13px; color: var(--ink-2); line-height: 1.55; margin: 0 0 8px; }
.kv-list { display: flex; flex-direction: column; gap: 6px; border-top: 1px solid var(--line); padding-top: 8px; }
.kv-row { display: flex; flex-direction: column; gap: 1px; font-size: 12px; }
.kv-row code { font-family: var(--vp-font-family-mono); color: var(--accent); font-weight: 600; font-size: 11.5px; width: fit-content; }
.kv-row span { color: var(--ink-2); line-height: 1.45; }

.cmd-desc { font-size: 12.5px; color: var(--ink-2); margin-bottom: 6px; }
.mini-pre {
  margin: 0; padding: 7px 8px; border-radius: 6px; max-width: 100%;
  background: var(--bg2); border: 1px solid var(--line);
  font-family: var(--vp-font-family-mono); font-size: 9.8px; line-height: 1.45;
  overflow-x: auto; color: var(--ink);
}

.legend-row { display: flex; flex-wrap: wrap; gap: 8px 12px; margin-top: 10px; font-size: 11.5px; color: var(--ink-3); }
.leg-item { display: inline-flex; align-items: center; gap: 5px; }
.dot { width: 9px; height: 9px; border-radius: 2px; display: inline-block; }
.dot.r { background: #c43c2b; }
.dot.p { background: #7a42a8; }
.dot.b { background: #2b6cb0; }
.dot.g { background: #2e7d32; }
</style>
