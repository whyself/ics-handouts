<template>
  <Widget title="PA 2-1 vs PA 2-2 内存划分与启动装载仿真：不改链接地址会发生什么？ (P19–32, P53–62)">
    <div class="ctrl">
      <div class="tab-pills">
        <button :class="{ on: mode === 'pa21' }" @click="setMode('pa21')">模式 A：PA 2-1 直装 (.img)</button>
        <button :class="{ on: mode === 'pa22_ok' }" @click="setMode('pa22_ok')">模式 B：PA 2-2 Kernel 装载 (0x100000)</button>
        <button :class="{ on: mode === 'pa22_bug' }" @click="setMode('pa22_bug')">模式 C：踩坑演练（忘记改 -Ttext）</button>
      </div>
      <div style="margin-left:auto;display:flex;gap:6px">
        <button class="btn" :disabled="step === 0" @click="prev">上一步</button>
        <button class="btn primary" :disabled="step >= steps.length - 1" @click="next">单步推进</button>
        <button class="btn" @click="reset">重置</button>
      </div>
    </div>

    <!-- 物理内存布局可视化 (0x0 ~ 0x7FFFFFF) -->
    <div class="mem-wrap">
      <div class="mem-bar">
        <div class="m-slot ramdisk" :class="{ glow: cur.readFrom }">
          <div class="m-head">
            <span class="m-addr">0x000000</span>
            <span v-if="cur.readFrom" class="m-tag read">读取源</span>
          </div>
          <div class="m-title">RAM Disk</div>
          <div class="m-sub">{{ cur.ramdisk }}</div>
        </div>

        <div class="m-slot gap" title="中间未映射间隔">…</div>

        <div class="m-slot kzone" :class="{ active: cur.eipZone === 'kernel' && !cur.overwritten, write: cur.writeZone === 'kernel' && !cur.overwritten, crash: cur.overwritten }">
          <div class="m-head">
            <span class="m-addr">0x030000</span>
            <span v-if="cur.overwritten" class="m-tag bad">已覆写</span>
            <span v-else-if="cur.writeZone === 'kernel'" class="m-tag write">写入</span>
          </div>
          <div class="m-title">Kernel / 直装区</div>
          <div class="m-sub">{{ cur.zone30 }}</div>
          <div v-if="cur.eipZone === 'kernel'" class="eip-pill" :class="{ bad: cur.overwritten }">
            <span class="dot">&#9654;</span>
            <span>EIP {{ cur.eip }}</span>
          </div>
        </div>

        <div class="m-slot tzone" :class="{ active: cur.eipZone === 'testcase', write: cur.writeZone === 'testcase' }">
          <div class="m-head">
            <span class="m-addr">0x100000</span>
            <span v-if="cur.writeZone === 'testcase'" class="m-tag write">写入目标</span>
          </div>
          <div class="m-title">Testcase 运行区</div>
          <div class="m-sub">{{ cur.zone100 }}</div>
          <div v-if="cur.eipZone === 'testcase'" class="eip-pill">
            <span class="dot">&#9654;</span>
            <span>EIP {{ cur.eip }}</span>
          </div>
        </div>

        <div class="m-slot free">
          <div class="m-head">
            <span class="m-addr">~0x7FFFFFF</span>
          </div>
          <div class="m-title">空闲内存</div>
          <div class="m-sub">~128MB 可用空间</div>
        </div>
      </div>

      <div class="flow-hint" :class="{ bad: cur.overwritten }">
        <span class="flow-k">当前动作：</span>
        <span>{{ cur.flow }}</span>
      </div>
    </div>

    <div class="stats">
      <div class="stat"><div class="k">阶段 ({{ step + 1 }} / {{ steps.length }})</div><div class="v">{{ cur.phase }}</div></div>
      <div class="stat"><div class="k">当前执行主体</div><div class="v">{{ cur.actor }}</div></div>
      <div class="stat"><div class="k">CPU EIP</div><div class="v" :class="cur.statusCls">{{ cur.eip }}</div></div>
      <div class="stat"><div class="k">运行结果</div><div class="v" :class="cur.statusCls">{{ cur.statusText }}</div></div>
    </div>

    <div class="out prose" style="margin-top:10px">
      <div class="lbl">步骤详解</div>
      <p style="margin:0 0 6px">{{ cur.detail }}</p>
      <div class="console-box">
        <span class="lbl" style="display:inline-block;margin-right:8px">NEMU 终端日志:</span>
        <code>{{ cur.log }}</code>
      </div>
    </div>
  </Widget>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

type Mode = 'pa21' | 'pa22_ok' | 'pa22_bug';
interface SimStep {
  phase: string;
  actor: string;
  eip: string;
  eipZone: 'kernel' | 'testcase';
  readFrom?: boolean;
  writeZone: 'kernel' | 'testcase' | 'none';
  ramdisk: string;
  zone30: string;
  zone100: string;
  overwritten?: boolean;
  statusCls: string;
  statusText: string;
  flow: string;
  detail: string;
  log: string;
}

const mode = ref<Mode>('pa22_ok');
const step = ref(0);

const timelines: Record<Mode, SimStep[]> = {
  pa21: [
    {
      phase: '1. NEMU 初始化加载',
      actor: 'NEMU main.c (load_exec)',
      eip: '0x00030000',
      eipZone: 'kernel',
      writeZone: 'kernel',
      ramdisk: 'testcase/bin/add (ELF)',
      zone30: 'testcase/bin/add.img',
      zone100: '(未使用)',
      statusCls: '',
      statusText: '准备就绪',
      flow: '宿主机 load_exec() 把 add.img 直接拷入 0x030000，并将初始 EIP 指向这里',
      detail: 'PA 2-1 中并没有真正的操作系统内核，而是由 NEMU 宿主代码 load_exec() 直接把纯二进制 add.img 粗暴 memcpy 到物理内存 0x30000 处，并将 ELF 文件放到 0x0（主要供 PA2-3 解析符号表，暂时还没用）。',
      log: 'NEMU loading add.img -> 0x30000; init EIP = 0x30000',
    },
    {
      phase: '2. 跳过真实装载直跑指令',
      actor: '模拟 CPU (exec)',
      eip: '0x00030105',
      eipZone: 'kernel',
      writeZone: 'none',
      ramdisk: 'add (未被 Kernel 读取)',
      zone30: 'add 指令执行中',
      zone100: '(未使用)',
      statusCls: 'ok-c',
      statusText: 'HIT GOOD TRAP',
      flow: 'CPU 直接在 0x030000 区域取指运行 add.img，没有 Kernel 参与解析 ELF',
      detail: 'CPU 从 0x30000 开始取指执行测试用例。但这样有个缺陷：为什么需要 .img 文件？真实的机器磁盘里存的是可执行 ELF 文件，必须由软件自己解析 ELF 头和 Program Header 来装载（正是 PA 2-2 要补上的操作系统 Kernel 装载能力）。',
      log: 'nemu: HIT GOOD TRAP at eip = 0x00030105',
    },
  ],
  pa22_ok: [
    {
      phase: '1. NEMU 宿主机开机拷贝',
      actor: 'NEMU main.c (single_run)',
      eip: '0x00030000',
      eipZone: 'kernel',
      writeZone: 'kernel',
      ramdisk: 'testcase/bin/add (ELF)',
      zone30: 'kernel/kernel.img',
      zone100: '(空)',
      statusCls: '',
      statusText: 'Kernel 待启动',
      flow: 'NEMU 把 ELF 放入 0x000000，把 kernel.img 放入 0x030000 并设 EIP = 0x00030000',
      detail: '带着 --kernel 启动 NEMU：宿主机将 testcase ELF 拷贝进 0x0 (RAM Disk)，把 kernel/kernel.img 拷贝进 0x30000。init_cpu() 将模拟 CPU 的 EIP 设为 0x30000。',
      log: 'Execute ./kernel/kernel.img ./testcase/bin/add',
    },
    {
      phase: '2. Kernel 初始化跳转',
      actor: 'kernel/start/start.S -> main.c',
      eip: '0x00030040',
      eipZone: 'kernel',
      writeZone: 'none',
      ramdisk: 'add (ELF: entry=0x100000)',
      zone30: 'init() -> init_cond()',
      zone100: '(空)',
      statusCls: '',
      statusText: '打印问候语',
      flow: 'CPU 在 0x030000 区域运行 Kernel 初始化流程，准备调用 loader()',
      detail: 'start 跳转到 init()，设置完栈环境后跳转到 init_cond()。此时内核在模拟世界中运行，首先输出 "Hello, NEMU world!"（借助串口/输出模拟），接着调用 loader()。',
      log: '[init_cond] Hello, NEMU world!',
    },
    {
      phase: '3. loader() 装载 ELF 到 0x100000',
      actor: 'kernel/src/elf/elf.c (loader)',
      eip: '0x00030180',
      eipZone: 'kernel',
      readFrom: true,
      writeZone: 'testcase',
      ramdisk: '读取 Elf32_Ehdr & Phdr',
      zone30: 'loader() 正在安全运行',
      zone100: '拷贝 PT_LOAD + 清零 .bss',
      statusCls: '',
      statusText: '装载完成',
      flow: 'CPU 仍在 0x030000 执行 loader()，读取 0x000000 ELF 并装载写入 0x100000（互不冲突）',
      detail: 'loader() 从 (void *)0x0 读 ELF 头，遍历 PT_LOAD 段，按 p_vaddr = 0x100000 把代码与数据拷贝到位并把 .bss 区清零。由于修改了 testcase/Makefile (-Ttext=0x100000)，目标地址 0x100000 绝不会撞上 0x30000 处的内核！',
      log: '[loader] ELF loading from ram disk. entry = 0x00100000',
    },
    {
      phase: '4. 修改 EIP 跳转到 Testcase',
      actor: '((void(*)(void))eip)() -> Testcase',
      eip: '0x0010016a',
      eipZone: 'testcase',
      writeZone: 'none',
      ramdisk: 'add (ELF)',
      zone30: 'Kernel (功成身退)',
      zone100: 'Testcase 正常执行',
      statusCls: 'ok-c',
      statusText: 'HIT GOOD TRAP',
      flow: '通过 call *%eax 将 CPU EIP 切到 0x100000，Testcase 独立运行直至 GOOD TRAP',
      detail: 'init_cond() 执行函数指针跳转 ((void(*)(void))eip)()，本质上生成 call *%eax，使 EIP 变为 0x100000！测试用例从 0x100000 顺利跑完所有测试并遇到 GOOD_TRAP (0x82)。',
      log: 'nemu: HIT GOOD TRAP at eip = 0x0010016a',
    },
  ],
  pa22_bug: [
    {
      phase: '1. 忘记修改 testcase/Makefile 的后果',
      actor: 'NEMU main.c',
      eip: '0x00030000',
      eipZone: 'kernel',
      writeZone: 'kernel',
      ramdisk: 'add (旧链接地址: 0x30000!)',
      zone30: 'kernel/kernel.img (0x30000~)',
      zone100: '(空)',
      statusCls: '',
      statusText: '隐患已埋下',
      flow: 'Kernel 从 0x030000 启动，但 0x000000 里 ELF 记载的目标加载地址 p_vaddr 也是 0x030000！',
      detail: '如果你没把 testcase/Makefile 里的 -Ttext=0x30000 改为 0x100000（或改了之后忘了 make clean 重编 testcase），那么 0x0 处 ELF 文件头写着的 p_vaddr 和 e_entry 依然是 0x30000！',
      log: 'Execute ./kernel/kernel.img ./testcase/bin/add (Ttext 仍为 0x30000)',
    },
    {
      phase: '2. loader() 把自己脚下的地板拆了！',
      actor: 'kernel loader() 正在执行 memcpy',
      eip: '0x00030188',
      eipZone: 'kernel',
      readFrom: true,
      writeZone: 'kernel',
      ramdisk: 'p_vaddr = 0x30000',
      zone30: 'Kernel 正在被 Testcase 字节覆盖!!',
      zone100: '(空)',
      overwritten: true,
      statusCls: 'bad-c',
      statusText: '内存自毁覆盖!',
      flow: 'CPU 正在 0x030000 跑 loader()，同时向同一块 0x030000 覆写 Testcase，直接踩坏自身代码！',
      detail: '灾难发生：loader() 自己就住在 0x30000 附近并被模拟 CPU 逐条取指执行；此时它却听从 ELF 的 p_vaddr = 0x30000，把 Testcase 字节往 0x30000 覆盖写，直接把正在执行的 loader() 后续指令/栈/ret 返回指令覆盖成了别人的字节！',
      log: 'memcpy(0x00030000, ...) 正在覆写 Kernel 自身代码区！',
    },
    {
      phase: '3. 取指跑飞 / 触发异常崩溃',
      actor: '模拟 CPU 取到错乱指令',
      eip: '0x00030192',
      eipZone: 'kernel',
      writeZone: 'none',
      ramdisk: 'add (ELF)',
      zone30: '半截 Kernel + 半截 Testcase (已损坏)',
      zone100: '(空)',
      overwritten: true,
      statusCls: 'bad-c',
      statusText: 'INVALID OPCODE / BAD TRAP',
      flow: 'CPU 下一条从 0x00030192 继续取指，读到被踩乱的混杂字节，立即崩溃报错！',
      detail: '下一条取指从 0x30000+ 读到的不再是 Kernel 原本的循环或 ret 指令，而是半截 Testcase 字节，CPU 解码失败或跳转到未知地址报错。教训：改 -Ttext=0x100000 且必须 make clean 重新编译 testcase！',
      log: 'Assertion failed / invalid opcode at eip = 0x00030192 (Kernel 已被踩坏)',
    },
  ],
};

const steps = computed(() => timelines[mode.value]);
const cur = computed(() => steps.value[Math.min(step.value, steps.value.length - 1)]);

function setMode(m: Mode) { mode.value = m; step.value = 0; }
function prev() { if (step.value > 0) step.value--; }
function next() { if (step.value < steps.value.length - 1) step.value++; }
function reset() { step.value = 0; }
</script>

<style scoped>
.mem-wrap { margin-top: 14px; display: flex; flex-direction: column; gap: 8px; }

.mem-bar {
  display: grid; grid-template-columns: minmax(0, 22%) minmax(0, 4%) minmax(0, 31%) minmax(0, 27%) minmax(0, 16%);
  border: 1px solid var(--line-2); border-radius: 9px; overflow: hidden;
  background: var(--bg2);
}
@container (max-width: 600px) {
  .mem-bar { grid-template-columns: minmax(0, 1fr); }
  .m-slot { border-right: none; border-bottom: 1px solid var(--line); }
  .m-slot.gap { padding: 4px 8px; font-size: 11px; }
  .m-slot:last-child { border-bottom: none; }
}
.m-slot {
  display: flex; flex-direction: column; gap: 4px;
  padding: 9px 10px; border-right: 1px solid var(--line);
  transition: background .2s, box-shadow .2s; min-width: 0;
}
.m-slot:last-child { border-right: none; }

.m-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap; }
.m-addr { font-family: var(--vp-font-family-mono); font-size: 10.5px; font-weight: 600; color: var(--ink-3); }
.m-tag {
  font-size: 10px; font-weight: 600; padding: 1px 5px; border-radius: 4px; white-space: nowrap;
}
.m-tag.read { background: var(--prin-bg); color: var(--prin); }
.m-tag.write { background: var(--ex-bg); color: var(--ex); }
.m-tag.bad { background: var(--warn-bg); color: var(--warn); border: 1px solid color-mix(in srgb, var(--warn) 35%, transparent); }

.m-title { font-size: 12px; font-weight: 700; color: var(--ink); line-height: 1.25; }
.m-sub { font-family: var(--vp-font-family-mono); font-size: 11px; color: var(--ink-2); line-height: 1.35; word-break: break-word; }

.m-slot.gap { align-items: center; justify-content: center; color: var(--ink-3); font-weight: 700; padding: 8px 2px; }
.m-slot.glow { background: var(--prin-bg); box-shadow: inset 0 0 0 1.5px var(--prin); }
.m-slot.write { background: var(--ex-bg); box-shadow: inset 0 0 0 1.5px var(--ex); }
.m-slot.active { background: var(--accent-soft); box-shadow: inset 0 0 0 2px var(--accent); }
.m-slot.crash { background: var(--warn-bg); box-shadow: inset 0 0 0 2px var(--warn); }

.eip-pill {
  margin-top: auto; align-self: flex-start; max-width: 100%;
  display: inline-flex; align-items: center; gap: 4px;
  padding: 2px 7px; border-radius: 5px;
  background: var(--paper); border: 1px solid var(--accent); color: var(--accent);
  font-family: var(--vp-font-family-mono); font-size: 10.5px; font-weight: 700;
  white-space: nowrap;
}
.eip-pill .dot { font-size: 9px; line-height: 1; }
.eip-pill.bad { border-color: var(--warn); color: var(--warn); }

.flow-hint {
  display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap;
  padding: 7px 11px; border-radius: 7px;
  background: var(--bg2); border: 1px solid var(--line);
  font-size: 12px; color: var(--ink-2); line-height: 1.45;
}
.flow-hint .flow-k { font-weight: 700; color: var(--ink); white-space: nowrap; }
.flow-hint.bad { background: var(--warn-bg); border-color: color-mix(in srgb, var(--warn) 40%, transparent); color: var(--warn); }
.flow-hint.bad .flow-k { color: var(--warn); }

.console-box {
  margin-top: 6px; padding: 6px 10px; border-radius: 6px;
  background: var(--paper); border: 1px solid var(--line);
  font-size: 12px;
}
</style>
