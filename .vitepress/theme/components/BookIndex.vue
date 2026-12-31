<script setup lang="ts">
import {computed,ref} from 'vue'
import book from '../lib/book.json'
const q=ref(''),ch=ref(0)
const found=computed(()=>book.filter(([k,t])=>(!ch.value||Number(String(k)[0])===ch.value)&& (k+' '+t).toLowerCase().includes(q.value.trim().toLowerCase())))
</script>
<template><div class="lab"><header>教材小节定位</header>
<div class="bar"><select v-model.number="ch" aria-label="教材章"><option value="0">全部章节</option><option v-for="i in 9" :key="i" :value="i">第 {{i}} 章</option></select>
<input style="width:200px" type="text" v-model="q" placeholder="页表 / 栈 / 6.4 / Linux" aria-label="查找教材小节"><button @click="q='';ch=0">重置</button></div>
<div class="hint">{{found.length}} 条 · 左边是纸书小节号，右边为参考电子版页码。</div>
<div style="max-height:410px;overflow:auto"><div class="row" v-for="[k,t,p] in found" :key="k"><b>{{k}}</b>{{t}}<span>p.{{p}}</span></div></div>
</div></template>