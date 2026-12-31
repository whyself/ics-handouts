<script setup lang="ts">
import {ref,computed} from 'vue'
const disp=ref('-8'),base=ref('1000'),idx=ref('3'),scale=ref(4)
const ea=computed(()=>{
 const fields=[disp.value,base.value,idx.value]
 if(fields.some(x=>x&&!/^-?(0x[\da-f]+|\d+)$/i.test(x)))return
 const [d,b,i]=fields.map(x=>Number(x.replace(/^-/,'')||0)*(x.startsWith('-')?-1:1))
 if([d,b,i].some(x=>Math.abs(x)>0xffffffff))return
 const value=(d+b+i*scale.value)>>>0
 return {d,b,i,value}
})
</script>
<template><div class="lab"><header>自由组合 D(B, I, S)</header><div class="bar"><label>位移 D <input v-model.trim="disp" type="text"></label><label>基址 B <input v-model.trim="base" type="text"></label><label>下标 I <input v-model.trim="idx" type="text"></label><select v-model.number="scale" aria-label="比例 S"><option v-for="n in [1,2,4,8]" :value="n">× {{n}}</option></select></div>
<div class="out" v-if="ea">{{disp}}{{idx?'('+(base?'%ebp':'')+',%eax,'+scale+')':base?'(%ebp)':disp?'':'0'}}<br>{{ea.d}} + {{ea.b}} + {{ea.i}} × {{scale}} → 0x{{ea.value.toString(16).padStart(8,'0')}}</div>
<div class="hint">用十进制或 0x 十六进制填寄存器值，清空表示该项省略。只算低 32 位地址。</div></div></template>