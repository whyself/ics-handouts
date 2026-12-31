<script setup lang="ts">
import {computed,ref} from 'vue'
const k=ref(0),mode=ref(0),index=ref(0)
const data=computed(()=>{
 const hw=mode.value===0,addr=mode.value===1?0x8048577:0x804a064+index.value*8
 const page=addr>>>12,o=addr&4095
 return hw?[
 ['拆虚拟地址','067AH ÷ 128 → 虚页 0CH，页内偏移 7AH。'],
 ['查 TLB','虚页号低 2 位选组 0，高 7 位标记 03H。相同标记那一路无效，未命中。'],
 ['查页表','0CH 项存在位为 1，得到页框 19H。补入 TLB，无须读盘。'],
 ['拼物理地址','19H × 80H + 7AH = CFAH。页内偏移保持不变。'],
 ['查 Cache','CFAH 分成 110011 | 1110 | 10。第 E 行有效且标记为 33H。'],
 ['取字节','从偏移 2 读出 4AH。若读小端 short，再取偏移 3 的 2DH，组成 2D4AH。']
 ]:[
 ['线性地址','平坦段基址为 0，'+(mode.value===1?'从 EIP 取指':'从旧 EAX 计算 0x804a064 + 8 × '+index.value)+' → 0x'+addr.toString(16)],
 ['切分地址','页号 0x'+page.toString(16)+'，页内偏移 0x'+o.toString(16)+'。'],
 ['查 TLB',mode.value===1?'第 17 行刚在同一页执行，按样卷无替换假设可命中。':'先检查有效、标记及权限。此前读过同条记录的 key，若翻译仍在，直接取页框。'],
 ['若翻译未命中','CR3 找页目录，目录项索引 '+(addr>>>22)+'，二级索引 '+((addr>>>12)&1023)+'，每项 4 B。若页不在，交内核判断能否补页重试。'],
 ['查物理 Cache','页框号拼低 12 位。组号 '+(o>>6)+'，块内偏移 '+(o&63)+'。页框号未知，不能写死物理标记。'],
 ['完成访问',mode.value===1?'17、18 行在同一 64 B 块，按题意 I-Cache 命中，取出 7 字节译码。':'检查 D-Cache 有效位和标记，未命中先取块。按小端读 4 B 的指针值，送 EAX。']
 ]
})
</script>
<template><div class="lab"><header>地址转换 · 一步一查</header><div class="bar"><button v-for="(x,i) in ['作业 7.4','样卷取指','样卷取数']" :aria-pressed="mode===i" @click="mode=i;k=0" :key="i">{{x}}</button></div>
<label v-if="mode===2">假设发生交换，i = {{index}}<input type="range" min="0" max="254" v-model.number="index"></label>
<div v-for="(s,i) in data" class="row" :class="k===i?'a1':''" :key="i"><b>{{i+1}}　{{s[0]}}</b><span>{{k>=i?s[1]:'···'}}</span></div>
<div class="bar"><button @click="k=0">重置</button><button :disabled="k===0" @click="k--">后退</button><button :disabled="k===5" @click="k++">下一步</button><button @click="k=5">看全程</button></div></div></template>