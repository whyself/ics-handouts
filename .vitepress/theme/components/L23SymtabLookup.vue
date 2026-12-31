<template>
  <Widget title="ELF 符号表四步解析追踪器：从文件名到 test_data = 0x00032020 (P69–75 & PA2-3 P85–95)">
    <div class="ctrl">
      <div class="tab-pills">
        <button
          v-for="s in syms"
          :key="s.idx"
          :class="{ on: selSym.idx === s.idx }"
          @click="selectSym(s)"
        >
          查符号: {{ s.name }}
        </button>
      </div>
      <div class="tab-pills" style="margin-left:auto">
        <button :class="{ on: step === 1 }" @click="step = 1">1. ELF 头</button>
        <button :class="{ on: step === 2 }" @click="step = 2">2. Section 表</button>
        <button :class="{ on: step === 3 }" @click="step = 3">3. .symtab</button>
        <button :class="{ on: step === 4 }" @click="step = 4">4. .strtab 字节对比</button>
      </div>
    </div>

    <div class="sym-stack">
      <!-- 上：2x2 四跳结构体链路卡片（窄容器自动单列） -->
      <div class="steps-grid">
        <div class="jump-card" :class="{ active: step === 1 }" @click="step = 1">
          <div class="jc-title">① 读取 Elf32_Ehdr（文件开头）</div>
          <div class="jc-body">
            <code>fread(&amp;elf, sizeof(Elf32_Ehdr), 1, fp)</code><br>
            取得节头表偏移 <code>e_shoff = 18276</code>，共 <code>e_shnum = 15</code> 项，节名表索引 <code>e_shstrndx = 14</code>。
          </div>
        </div>

        <div class="jump-card" :class="{ active: step === 2 }" @click="step = 2">
          <div class="jc-title">② 先读 .shstrtab，再遍历 Section Headers 定位 .symtab &amp; .strtab</div>
          <div class="jc-body">
            用 <code>sh[14]</code> (.shstrtab @ <code>0x46d4</code>) 解析每一项的 <code>shstrtab + sh[i].sh_name</code>：<br>
            &bull; <code>[12] .symtab</code>: <code>Off = 0x0044cc</code>, <code>Size = 0x190</code> (25 项)<br>
            &bull; <code>[13] .strtab</code>: <code>Off = 0x00465c</code>, <code>Size = 0x78</code>
          </div>
        </div>

        <div class="jump-card" :class="{ active: step === 3 }" @click="step = 3">
          <div class="jc-title">③ 遍历 .symtab[0..24] 检查类型与 st_name</div>
          <div class="jc-body">
            当前选定 <strong>symtab[{{ selSym.idx }}]</strong>：<br>
            &bull; <code>st_name</code> = <code>0x{{ selSym.st_name.toString(16) }}</code> (字符偏移)<br>
            &bull; <code>st_value</code> = <code>0x{{ selSym.st_value.toString(16).padStart(8, '0') }}</code> (目标返回值)<br>
            &bull; <code>ELF32_ST_TYPE(st_info)</code> = <span :class="isValidSymType ? 'ok-c' : 'bad-c'">{{ selSym.infoType }}</span>
            <span v-if="!isValidSymType">（look_up_symtab 只接收 OBJECT / FUNC，此处应跳过！）</span>
          </div>
        </div>

        <div class="jump-card" :class="{ active: step === 4 }" @click="step = 4">
          <div class="jc-title">④ strcmp(strtab + st_name, "{{ selSym.name }}") == 0</div>
          <div class="jc-body">
            计算真实文件位置：<code>0x465c + 0x{{ selSym.st_name.toString(16) }} = 0x{{ selSym.strtabAbs.toString(16) }}</code><br>
            {{ selSym.note }}
          </div>
        </div>
      </div>

      <!-- 右：hexdump -C add 真十六进制视图 -->
      <div class="hex-col">
        <div class="hex-title">
          <span>hexdump -C add (.strtab 起始于 0x465c = 0x00)</span>
          <span class="hl-badge">正在高亮 "{{ selSym.name }}\0" @ 0x{{ selSym.strtabAbs.toString(16) }}</span>
        </div>
        <div class="hex-dump">
          <div v-for="row in hexRows" :key="row.addr" class="h-row">
            <span class="h-addr">{{ row.addr }}</span>
            <span class="h-bytes">
              <span
                v-for="(b, idx) in row.bytes"
                :key="idx"
                class="hb"
                :class="byteCls(row.addr, idx)"
              >{{ b }}</span>
            </span>
            <span class="h-ascii">|{{ row.ascii }}|</span>
          </div>
        </div>
      </div>
    </div>
  </Widget>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { ELF_ADD_SYMS, STRTAB_HEX_LINES, type SymRow } from '../lib/pa23';

const syms = ELF_ADD_SYMS;
const selSym = ref<SymRow>(syms[3]); // 默认选中 test_data
const step = ref(4);
const hexRows = STRTAB_HEX_LINES;

function selectSym(s: SymRow) {
  selSym.value = s;
  step.value = 4;
}

const isValidSymType = computed(() => selSym.value.infoType === 'STT_OBJECT' || selSym.value.infoType === 'STT_FUNC');

function byteCls(rowAddrHex: string, colIdx: number) {
  const absAddr = parseInt(rowAddrHex, 16) + colIdx;
  if (absAddr === 0x465c) return 'strtab-start';
  const targetStart = selSym.value.strtabAbs;
  const targetLen = selSym.value.name.length + 1; // 包含结尾 '\0'
  if (absAddr >= targetStart && absAddr < targetStart + targetLen) {
    return absAddr === targetStart + targetLen - 1 ? 'hit-nul' : 'hit-name';
  }
  return '';
}
</script>

<style scoped>
.sym-stack { display: flex; flex-direction: column; gap: 12px; margin-top: 10px; min-width: 0; }
.steps-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; }
@container (max-width: 580px) { .steps-grid { grid-template-columns: minmax(0, 1fr); } }

.jump-card {
  min-width: 0; padding: 9px 11px; border-radius: 8px; border: 1px solid var(--line);
  background: var(--bg2); cursor: pointer; transition: border-color .15s, background .15s;
}
.jump-card:hover { border-color: var(--accent); }
.jump-card.active { border-color: var(--accent); background: var(--paper); box-shadow: 0 0 0 2px var(--accent-soft); }
.jc-title { font-size: 12.5px; font-weight: 700; color: var(--ink); margin-bottom: 3px; }
.jc-body { font-size: 12px; color: var(--ink-2); line-height: 1.5; word-break: break-word; }

.hex-col { border: 1px solid var(--line); border-radius: 9px; overflow: hidden; background: var(--paper); min-width: 0; }
.hex-title {
  display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 8px 12px; background: var(--bg2); border-bottom: 1px solid var(--line);
  font-family: var(--vp-font-family-mono); font-size: 11.5px; color: var(--ink-2);
}
.hl-badge { color: var(--accent); font-weight: 700; }
.hex-dump { padding: 10px 12px; font-family: var(--vp-font-family-mono); font-size: 12px; line-height: 1.7; overflow-x: auto; max-width: 100%; }
.h-row { display: flex; gap: 10px; white-space: nowrap; }
.h-addr { color: var(--ink-3); }
.h-bytes { display: inline-flex; gap: 5px; }
.hb { padding: 0 2px; border-radius: 3px; color: var(--ink-2); }
.hb.strtab-start { background: var(--prin-bg); color: var(--prin); font-weight: 700; border: 1px dashed var(--prin); }
.hb.hit-name { background: var(--accent); color: #fff; font-weight: 700; }
.hb.hit-nul { background: var(--ex); color: #fff; font-weight: 700; }
.h-ascii { color: var(--ink-3); margin-left: 6px; }
</style>
