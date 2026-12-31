<template>
  <Widget title="核心疑难透视：为什么 elf = (void *)0x0 访问不会段错误？ (P47–51)">
    <div class="ctrl">
      <div class="tab-pills">
        <button :class="{ on: world === 'nemu' }" @click="setWorld('nemu')">情境 A：NEMU 中的 Kernel 访问 0x0</button>
        <button :class="{ on: world === 'linux' }" @click="setWorld('linux')">情境 B：普通 Linux 程序直接解引用 (void *)0x0</button>
      </div>
      <div style="margin-left:auto;display:flex;gap:6px">
        <button class="btn" :disabled="step === 0" @click="step--">上一步</button>
        <button class="btn primary" :disabled="step >= steps.length - 1" @click="step++">下一步</button>
        <button class="btn" @click="step = 0">重置</button>
      </div>
    </div>

    <div class="bridge-layers">
      <div class="layer" :class="{ active: cur.layer === 'guest' }">
        <div class="layer-head">
          <span class="badge">{{ world === 'nemu' ? '上层 · 模拟世界 (Guest Kernel)' : '用户进程虚拟地址空间' }}</span>
          <code>{{ cur.code }}</code>
        </div>
        <div class="layer-body">{{ cur.guestDesc }}</div>
      </div>

      <div class="arrow-row">
        <span class="arrow-pill" :class="cur.statusCls">{{ cur.bridgeLabel }}</span>
      </div>

      <div class="layer" :class="{ active: cur.layer === 'host', danger: cur.isCrash }">
        <div class="layer-head">
          <span class="badge">{{ world === 'nemu' ? '下层 · 现实世界 (Host ./nemu/nemu)' : '宿主机 OS 内核页表 / MMU' }}</span>
          <code>{{ cur.hostCode }}</code>
        </div>
        <div class="layer-body">{{ cur.hostDesc }}</div>
      </div>
    </div>

    <div class="out prose" style="margin-top:10px">
      <div class="lbl">一句话总结（课件 P49–51）</div>
      <p style="margin:0">{{ cur.takeaway }}</p>
    </div>
  </Widget>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

type World = 'nemu' | 'linux';
const world = ref<World>('nemu');
const step = ref(0);

interface BStep {
  layer: 'guest' | 'host';
  isCrash?: boolean;
  code: string;
  hostCode: string;
  guestDesc: string;
  bridgeLabel: string;
  hostDesc: string;
  statusCls: string;
  takeaway: string;
}

const scenarios: Record<World, BStep[]> = {
  nemu: [
    {
      layer: 'guest',
      code: 'Elf32_Ehdr *elf = (void *)0x0;  uint32_t off = elf->e_phoff;',
      hostCode: 'exec_inst() 正在模拟读取 0x0000001c ...',
      guestDesc: '在 kernel/src/elf/elf.c 中，编译器把 elf->e_phoff 编译成了一句 32 位 x86 访存指令，例如 mov 0x1c(%eax), %ebx（其中 %eax = 0）。',
      bridgeLabel: '模拟 CPU 译码 & 访存截获 (vaddr_read)',
      hostDesc: '这条 mov 指令并不是由你的物理电脑 CPU 直接作为宿主机指令去读宿主机地址 0x1c，而是作为一串字节静静躺在模拟内存数组里，被 NEMU 宿主进程的 exec_inst() 当作“数据”读出来解码。',
      statusCls: '',
      takeaway: 'Kernel 是跑在模拟世界里的程序，它的一举一动都被 NEMU 宿主程序当成数据来解释执行！',
    },
    {
      layer: 'host',
      code: 'mov 0x1c(%eax), %ebx   [模拟地址 0x0000001c]',
      hostCode: 'paddr_read(0x0000001c, 4) -> *(uint32_t *)(hw_mem + 0x0000001c)',
      guestDesc: '对 Kernel 而言，它好像真的从地址 0x0000001c 读出了数字 52（e_phoff）。',
      bridgeLabel: '映射到宿主机合法数组 hw_mem[]',
      hostDesc: 'NEMU 查出“模拟物理地址 0x0000001c”处于合法模拟物理内存范围 [0, 128MB) 内，于是转而去读宿主机里那个庞大的全局字节数组 hw_mem[0x1c]（对应宿主真虚拟地址如 0x55a8b420001c），完全合法！',
      statusCls: 'ok-c',
      takeaway: '模拟地址 0x0 对应宿主数组 hw_mem[0]，这片内存正是 NEMU 开机时把 testcase ELF 拷贝进去的 RAM Disk！',
    },
  ],
  linux: [
    {
      layer: 'guest',
      code: 'int *p = (int *)0x0;  int x = *p;',
      hostCode: 'CPU 直接执行用户态 mov (%rax), %eax',
      guestDesc: '在普通的宿主机 C 程序里写解引用 NULL (0x0)，CPU 直接把 0x0 当作当前进程的“宿主机虚拟地址”送上硬件 MMU。',
      bridgeLabel: '硬件 MMU 查询当前进程页表',
      hostDesc: '等待硬件页表转换结果……',
      statusCls: '',
      takeaway: '当没有虚拟机/模拟器隔在中间时，地址 0x0 会直接交给真实 CPU 和操作系统内核。',
    },
    {
      layer: 'host',
      isCrash: true,
      code: 'int x = *p;  [进程虚拟地址 0x0]',
      hostCode: 'Page Fault -> OS 发送 SIGSEGV (Segmentation fault)',
      guestDesc: '进程瞬间崩溃退出！',
      bridgeLabel: '0号虚拟页特意设为“不可访问/未映射”来捕获空指针',
      hostDesc: 'Linux 故意把每个进程虚拟地址 0x0 附近设为不可读不可写，一旦硬件 MMU 发现访问 0x0 就产生缺页异常，内核直接杀死进程报 Segmentation fault (core dumped)。',
      statusCls: 'bad-c',
      takeaway: '对比一目了然：普通 Linux 程序直接向真实硬件申请访问虚拟地址 0x0 会触发段错误；而 NEMU 的 0x0 只是“模拟硬件数组下标 0”。',
    },
  ],
};

const steps = computed(() => scenarios[world.value]);
const cur = computed(() => steps.value[Math.min(step.value, steps.value.length - 1)]);
function setWorld(w: World) { world.value = w; step.value = 0; }
</script>

<style scoped>
.bridge-layers { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.layer {
  padding: 12px 14px; border-radius: 9px; border: 1px solid var(--line);
  background: var(--bg2); transition: border-color .2s, background .2s;
}
.layer.active { border-color: var(--accent); background: var(--paper); box-shadow: 0 0 0 2px var(--accent-soft); }
.layer.danger.active { border-color: var(--warn); background: var(--warn-bg); box-shadow: none; }
.layer-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 6px; }
.badge {
  font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px;
  background: var(--paper); border: 1px solid var(--line-2); color: var(--ink-2);
}
.layer-head code { font-family: var(--vp-font-family-mono); font-size: 12px; color: var(--accent); font-weight: 600; word-break: break-word; max-width: 100%; }
.layer-body { font-size: 13px; color: var(--ink-2); line-height: 1.55; }

.arrow-row { display: flex; justify-content: center; }
.arrow-pill {
  font-size: 12px; font-weight: 600; padding: 3px 12px; border-radius: 999px;
  background: var(--bg2); border: 1px dashed var(--line-2); color: var(--ink-2);
}
.arrow-pill.ok-c { color: var(--ex); border-color: var(--ex); background: var(--ex-bg); }
.arrow-pill.bad-c { color: var(--warn); border-color: var(--warn); background: var(--warn-bg); }
</style>
