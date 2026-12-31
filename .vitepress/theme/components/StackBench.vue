<script setup lang="ts">
import {ref} from 'vue'
const k=ref(4)
const seq=[
 ['调用前',64,0,'原 EBP 指向调用者栈帧。'],
 ['call sort',60,0,'返回地址压栈。此刻才是题设中“尚未执行第一条”。'],
 ['push %ebp',56,0,'保存调用者 EBP。'],
 ['mov %esp,%ebp',56,56,'EBP 定位当前帧，ESP 没有移动。'],
 ['sub $0x10,%esp',40,56,'一次留出 16 B。下图标出用途，此时内容尚未初始化。'],
 ['leave',60,0,'ESP 先回到 EBP，再弹出旧 EBP。'],
 ['ret',64,0,'返回地址送入 EIP，ESP 恢复。']]
function addr(n:number|string){return '0xbffa00'+Number(n).toString(16)}
</script>
<template><div class="lab"><header>样卷 sort · 栈向低地址增长</header>
<div class="bar"><button @click="k=0">起点</button><button :disabled="k===0" @click="k--">上一步</button><button :disabled="k===6" @click="k++">下一步</button>{{k}} / 6　<b>{{seq[k][0]}}</b></div>
<div v-for="(x,i) in ['调用前的栈顶','返回地址','旧 EBP','i','swapped','temp.pdata','temp.key + 填充']" :key="x" class="row" :class="seq[k][1]===64-i*4?'a1':seq[k][1]<64-i*4?'a2':''"><b>{{addr(64-i*4)}}</b>{{seq[k][1]<=64-i*4?x:'—'}}<span>{{seq[k][2]===64-i*4?'EBP ':''}}{{seq[k][1]===64-i*4?'← ESP':''}}</span></div>
<div class="out">{{seq[k][3]}}</div></div></template>