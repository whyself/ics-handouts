<script setup lang="ts">
import {computed,ref,watch} from 'vue'
const mode=ref(0),k=ref(10)
const scenarios=[
 ['样卷 · 已升序',64,2,510],['2023 · 行扫',32,8,2048],['2023 · 列扫',32,8,2048],['两路 · LRU',1,2,7]
] as const
const conf=computed(()=>scenarios[mode.value])
watch(mode,()=>k.value=[10,34,18,6][mode.value])
const trace=computed(()=>{
 const [,sets,ways,n]=conf.value
 const rows=Array.from({length:sets},()=>[] as number[])
 const log=[]
 let miss=0,repl=0
 for(let j=0;j<n;j++){
 const x=Math.floor(j/2)
 const off=[96+(x+j%2)*8,x*4+j%2*2,x*4096+j%2*2,[0,64,0,128,64,128,0][j]][mode.value]
 const block=Math.floor(off/64),set=block%sets,r=rows[set],pos=r.indexOf(block),hit=pos!==-1
 if(hit)r.splice(pos,1);else miss++
 const evict=r.length===ways?r.pop():undefined
 if(evict!=null)repl++
 r.unshift(block)
 log.push({j,off,block,set,hit,evict,miss,repl,r:[...r]})
 }
 return log
})
const now=computed(()=>trace.value[k.value-1])
</script>
<template><div class="lab"><header>逐次模拟 · 64 B 块与 LRU</header>
<div class="bar"><button v-for="(s,i) in scenarios" :key="i" :aria-pressed="mode===i" @click="mode=i">{{s[0]}}</button></div>
<div class="hint">{{['仅跟踪数组 key，页首为零点，初始 +96。每对先读 i 再读 i+1。','第一行，数组首块为零点，依次写两个 short。','第一列，每次跨 4096 B，写分配，首块按第 0 组计。','单组依次访问块 0、1、0、2、1、2、0。'][mode]}} 缓存初始为空。</div>
<div class="bar"><button @click="k=1">起点</button><button :disabled="k===1" @click="k--">上一步</button><button :disabled="k===conf[3]" @click="k++">下一步</button><button @click="k=conf[3]">跑完</button>{{k}} / {{conf[3]}}</div>
<input type="range" min="1" :max="conf[3]" v-model.number="k" aria-label="访问顺序">
<div class="split"><div>{{now.block}}<small>相对块号</small></div><div>{{now.set}} / {{conf[1]}} 组<small>组号从 0 起</small></div><div>+{{now.off%64}}<small>块内偏移</small></div></div>
<div class="row" v-for="r in trace.slice(Math.max(0,k-4),k)" :class="r.hit?'a3':'a1'" :key="r.j">#{{r.j+1}}　块 {{r.block}} → 组 {{r.set}}<span>{{r.hit?'命中':r.evict!=null?'淘汰 '+r.evict:'填入空行'}}</span></div>
<div class="out">本组 · 最近 → 最久　{{now.r.join(' → ')}}<br>缺失 {{now.miss}}　替换 {{now.repl}}　命中 {{k-now.miss}} / {{k}} = {{((k-now.miss)/k*100).toFixed(2)}}%</div>
<div class="hint">这里用相对块号区分块，未假设它就是物理标记。只统计题目关注的访问。行扫与列扫各演示一轮内循环。</div></div></template>