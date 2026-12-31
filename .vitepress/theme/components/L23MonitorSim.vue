<template>
  <Widget title="NEMU 内建调试器 (Monitor) 启动链路与交互终端仿真 (P5–28)">
    <!-- 上半部分：启动参数开关与调用链 -->
    <div class="ctrl">
      <div class="tab-pills">
        <button :class="{ on: !useAutorun }" @click="toggleAutorun(false)">无 --autorun（交互调试态）</button>
        <button :class="{ on: useAutorun }" @click="toggleAutorun(true)">--autorun（批处理自动运行）</button>
      </div>
      <button
        class="btn flag-toggle"
        :class="{ on: hasKernel }"
        @click="hasKernel = !hasKernel"
      >
        {{ hasKernel ? '✓ --kernel (Kernel@0x30000)' : '✗ 无 --kernel (PA 2-1)' }}
      </button>
    </div>

    <div class="chain-row">
      <div class="c-node">
        <div class="cn-file">nemu/src/main.c</div>
        <div class="cn-fn">main() &rarr; single_run()</div>
        <div class="cn-desc">拷贝 ELF 到 0x0；{{ hasKernel ? '拷贝 kernel.img 到 0x30000' : '直接拷贝 *.img 到 0x30000' }}</div>
      </div>
      <div class="c-arr">&rarr;</div>
      <div class="c-node" :class="{ hi: !useAutorun }">
        <div class="cn-file">nemu/src/monitor/ui.c</div>
        <div class="cn-fn">ui_mainloop({{ useAutorun ? 'true' : 'false' }})</div>
        <div class="cn-desc">
          {{ useAutorun ? '跳过循环读命令，直接执行 cmd_c(NULL)' : '进入 while(true)，等待用户输入 (nemu) 命令并查 cmd_table[]' }}
        </div>
      </div>
      <div class="c-arr">&rarr;</div>
      <div class="c-node" :class="{ hi: useAutorun }">
        <div class="cn-file">nemu/src/cpu/cpu.c</div>
        <div class="cn-fn">exec(uint32_t n)</div>
        <div class="cn-desc">{{ useAutorun ? 'n = -1 (无符号最大值)，连续跑完直到 HIT TRAP' : 'si 10 -> exec(10)；c -> exec(-1)' }}</div>
      </div>
    </div>

    <!-- 下半部分：可实际输入的 (nemu) 终端 -->
    <div class="term-wrap">
      <div class="term-presets">
        <span class="lbl" style="margin:0">一键试运行命令:</span>
        <button
          v-for="ex in quickCmds"
          :key="ex"
          class="btn"
          style="padding:3px 9px;font-size:11.5px;font-family:var(--vp-font-family-mono)"
          @click="runCmd(ex)"
        >
          {{ ex }}
        </button>
        <button class="btn" style="margin-left:auto;padding:3px 9px;font-size:11.5px" @click="clearTerm">清屏</button>
      </div>

      <div class="term-screen">
        <div v-for="(line, i) in termLogs" :key="i" class="term-line" :class="line.cls">
          {{ line.text }}
        </div>
      </div>

      <div class="term-input-row">
        <span class="prompt">(nemu)</span>
        <input
          v-model="cmdInput"
          class="term-input"
          placeholder="输入 help / info r / si 5 / p test_data + 4 / x 4 test_data + 4 / c ..."
          @keyup.enter="runCmd(cmdInput)"
        />
        <button class="btn primary" @click="runCmd(cmdInput)">执行</button>
      </div>
    </div>
  </Widget>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { DEFAULT_ENV, lexExpression, disambiguateTokens, buildEvalTree } from '../lib/pa23';

const useAutorun = ref(false);
const hasKernel = ref(true);
const cmdInput = ref('p $edx + $eax * 4 + 0x30');

interface TermLine { text: string; cls?: string; }
const simEip = ref(0x00100105);
const termLogs = ref<TermLine[]>([
  { text: 'Execute ./kernel/kernel.img ./testcase/bin/add', cls: 'muted' },
  { text: '提示：点击上方快捷命令或在输入框敲入命令，体会 ui_mainloop() 如何查 cmd_table[] 与调 expr()', cls: 'muted' },
]);

const quickCmds = [
  'help',
  'info r',
  'si 5',
  'p 4 + 3 * (2 - 1)',
  'p $edx + $eax * 4 + 0x30',
  'x 3 test_data',
  'c',
];

function toggleAutorun(val: boolean) {
  if (useAutorun.value === val) return;
  useAutorun.value = val;
  if (val) {
    termLogs.value.push({ text: '[--autorun 模式] ui_mainloop(true) 自动调用 cmd_c(NULL) -> exec(-1)', cls: 'ok' });
    termLogs.value.push({ text: 'nemu: HIT GOOD TRAP at eip = 0x0010016a', cls: 'ok' });
  } else {
    termLogs.value.push({ text: '[交互模式] 等待 (nemu) 命令输入...', cls: 'muted' });
  }
}

function clearTerm() {
  simEip.value = 0x00100105;
  termLogs.value = [{ text: 'Execute ./kernel/kernel.img ./testcase/bin/add (已复位 EIP = 0x00100105)', cls: 'muted' }];
}

function evalExprString(exprStr: string): { ok: boolean; val?: number; err?: string } {
  const lex = lexExpression(exprStr);
  if (!lex.ok) return { ok: false, err: lex.error };
  const dis = disambiguateTokens(lex.rawTokens);
  const env = {
    ...DEFAULT_ENV,
    regs: { ...DEFAULT_ENV.regs, eip: simEip.value },
  };
  const tree = buildEvalTree(dis, env);
  if (!tree.ok || tree.root?.value === undefined) return { ok: false, err: tree.error };
  return { ok: true, val: tree.root.value >>> 0 };
}

function hex8(n: number) {
  return '0x' + (n >>> 0).toString(16).padStart(8, '0');
}

function runCmd(raw: string) {
  const s = raw.trim();
  if (!s) return;
  termLogs.value.push({ text: `(nemu) ${s}`, cls: 'cmd' });
  const parts = s.split(/\s+/);
  const cmd = parts[0];
  const rest = s.slice(cmd.length).trim();

  if (cmd === 'help') {
    [
      'help      - 打印所有可用调试命令 (cmd_table[])',
      'c         - 继续执行程序直到断点或结束 (cmd_c -> exec(-1))',
      'q         - 退出 NEMU (cmd_q)',
      'si [N]    - 单步执行 N 条指令，默认 1 条 (cmd_si -> exec(N))',
      'info r|w  - 打印寄存器状态 / 监视点信息 (cmd_info)',
      'p EXPR    - 调用 expr() 计算表达式 EXPR 的值',
      'x N EXPR  - 计算起始地址 EXPR，连续输出 N 个 4 字节字 (依赖 expr())',
      'b/w EXPR  - 设置断点 / 监视点 (均依赖 expr())',
    ].forEach(t => termLogs.value.push({ text: t }));
  } else if (cmd === 'info') {
    if (rest === 'r') {
      const r = DEFAULT_ENV.regs;
      termLogs.value.push({ text: `eax: ${hex8(r.eax)}   ebx: ${hex8(r.ebx)}   ecx: ${hex8(r.ecx)}   edx: ${hex8(r.edx)}` });
      termLogs.value.push({ text: `esp: ${hex8(r.esp)}   ebp: ${hex8(r.ebp)}   eip: ${hex8(simEip.value)}` });
    } else if (rest === 'w') {
      termLogs.value.push({ text: 'No watchpoints.' });
    } else {
      termLogs.value.push({ text: '用法: info r (寄存器) 或 info w (监视点)', cls: 'err' });
    }
  } else if (cmd === 'si') {
    const n = rest ? parseInt(rest, 10) : 1;
    if (Number.isNaN(n) || n <= 0) {
      termLogs.value.push({ text: `si 参数错误: "${rest}"`, cls: 'err' });
    } else {
      const prev = simEip.value;
      simEip.value = (simEip.value + n * 3) >>> 0;
      termLogs.value.push({ text: `调用 cmd_si -> exec(${n}): 0x${prev.toString(16)} -> 0x${simEip.value.toString(16)}` });
    }
  } else if (cmd === 'p') {
    if (!rest) {
      termLogs.value.push({ text: '用法: p EXPR', cls: 'err' });
    } else {
      const res = evalExprString(rest);
      if (res.ok && res.val !== undefined) {
        termLogs.value.push({ text: `= ${res.val} (${hex8(res.val)})`, cls: 'ok' });
      } else {
        termLogs.value.push({ text: `表达式求值失败 (*success = false): ${res.err}`, cls: 'err' });
      }
    }
  } else if (cmd === 'x') {
    const m = rest.match(/^(\d+)\s+(.+)$/);
    if (!m) {
      termLogs.value.push({ text: '用法: x N EXPR  (例: x 3 test_data)', cls: 'err' });
    } else {
      const count = Math.min(8, parseInt(m[1], 10));
      const res = evalExprString(m[2]);
      if (!res.ok || res.val === undefined) {
        termLogs.value.push({ text: `地址表达式 "${m[2]}" 求值失败: ${res.err}`, cls: 'err' });
      } else {
        let addr = res.val >>> 0;
        for (let i = 0; i < count; i++) {
          const word = DEFAULT_ENV.mem[addr] ?? 0;
          termLogs.value.push({ text: `${hex8(addr)}:  ${hex8(word)}  (dec: ${word})` });
          addr = (addr + 4) >>> 0;
        }
      }
    }
  } else if (cmd === 'c') {
    simEip.value = 0x0010016a;
    termLogs.value.push({ text: '调用 cmd_c -> exec(-1): 继续运行直至命中 TRAP...', cls: 'muted' });
    termLogs.value.push({ text: 'nemu: HIT GOOD TRAP at eip = 0x0010016a', cls: 'ok' });
  } else if (cmd === 'q') {
    termLogs.value.push({ text: 'cmd_q 返回 -1 -> ui_mainloop 退出，NEMU 正常关闭。', cls: 'muted' });
  } else {
    termLogs.value.push({ text: `Unknown command '${cmd}' (在 cmd_table[] 中未匹配，可输入 help)`, cls: 'err' });
  }

  if (raw === cmdInput.value) cmdInput.value = '';
}
</script>

<style scoped>
.flag-toggle { font-size: 12.5px; padding: 5px 11px; }
.flag-toggle.on {
  background: var(--ex-bg); border-color: var(--ex); color: var(--ex);
}
.flag-toggle.on:hover { color: var(--ex); filter: brightness(0.97); }
.chain-row {
  display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr); gap: 8px; align-items: center;
  margin-top: 12px;
}
@container (max-width: 600px) { .chain-row { grid-template-columns: minmax(0, 1fr); } .c-arr { text-align: center; transform: rotate(90deg); } }
.c-node {
  min-width: 0; padding: 9px 11px; border-radius: 8px; border: 1px solid var(--line);
  background: var(--bg2); transition: border-color .15s, background .15s;
}
.c-node.hi { border-color: var(--accent); background: var(--accent-soft); }
.cn-file { font-family: var(--vp-font-family-mono); font-size: 11px; color: var(--accent); font-weight: 600; }
.cn-fn { font-family: var(--vp-font-family-mono); font-size: 12.5px; font-weight: 700; color: var(--ink); margin: 2px 0; }
.cn-desc { font-size: 12px; color: var(--ink-2); line-height: 1.45; }
.c-arr { font-weight: 700; color: var(--ink-3); font-size: 16px; }

.term-wrap { margin-top: 12px; border: 1px solid var(--line); border-radius: 9px; overflow: hidden; background: var(--bg2); }
.term-presets {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px 10px;
  border-bottom: 1px solid var(--line); background: var(--paper);
}
.term-screen {
  padding: 10px 12px; font-family: var(--vp-font-family-mono); font-size: 12px; line-height: 1.55;
  max-height: 185px; overflow-y: auto; background: var(--paper);
}
.term-line { white-space: pre-wrap; word-break: break-all; color: var(--ink-2); }
.term-line.cmd { color: var(--ink); font-weight: 700; margin-top: 4px; }
.term-line.ok { color: var(--ex); font-weight: 600; }
.term-line.err { color: var(--warn); font-weight: 600; }
.term-line.muted { color: var(--ink-3); }

.term-input-row {
  display: flex; align-items: center; gap: 8px; padding: 8px 10px;
  border-top: 1px solid var(--line); background: var(--bg2);
}
.prompt { font-family: var(--vp-font-family-mono); font-size: 13px; font-weight: 700; color: var(--accent); }
.term-input {
  flex: 1; min-width: 0; padding: 6px 10px; border: 1px solid var(--line-2); border-radius: 6px;
  background: var(--paper); color: var(--ink);
  font-family: var(--vp-font-family-mono); font-size: 12.5px;
}
</style>
