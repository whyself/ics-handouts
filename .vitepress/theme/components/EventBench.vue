<script setup lang="ts">
import {ref} from 'vue'
const cases=[
 ['合法页未驻留','故障','同步，#PF 14，硬件保存当前指令位置，内核补页，随后重试。'],
 ['int $0x80','陷阱','同步，向量 128，进入内核按系统调用号分派。通常返回下一条。'],
 ['磁盘 DMA 完成并发出 IRQ','外中断','异步，通常在指令边界受理，服务后从被打断的下一条继续。'],
 ['无权限写入只读页','故障','同步，分页保护触发 #PF，进内核。若不能合法修复，通常发 SIGSEGV，默认终止。'],
 ['Cache 读缺失','不必入内核','硬件从下级补块，单纯 Cache 缺失不会触发异常。'],
 ['不可恢复的硬件错误','终止','按课件的 abort 模型，不能保证精确断点，不再返回原程序。'],
 ['断点 int3','陷阱','同步，向量 3，保存断点指令之后的位置。调试器可调整恢复位置。'],
 ['整数除零','故障','同步，向量 0，断点指向除法指令，无法修复时通常收到 SIGFPE。']]
const k=ref(0),pick=ref('')
</script>
<template><div class="lab"><header>用户态执行时，谁接手</header>
<b>{{k+1}} / {{cases.length}}　{{cases[k][0]}}</b>
<div class="bar"><button v-for="x in ['故障','陷阱','终止','外中断','不必入内核']" :key="x" :aria-pressed="pick===x" @click="pick=x">{{x}}</button></div>
<div v-if="pick" class="out" aria-live="polite">{{pick===cases[k][1]?'正确':'再看触发条件'}} · {{cases[k][1]}}<br>{{cases[k][2]}}</div>
<div class="bar"><button @click="k=(k+1)%cases.length;pick=''">换一个事件 →</button></div></div></template>