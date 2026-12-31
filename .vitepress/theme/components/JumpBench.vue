<script setup lang="ts">
import {ref,computed} from 'vue'
const at=ref('80485e7'),to=ref('8048549'),len=ref(6)
const bytes=ref('5c ff ff ff')
const decoded=computed(()=>{
 const h=bytes.value.replace(/\s+/g,'')
 if(!/^(0x)?[0-9a-f]{1,8}$/i.test(at.value)||!(/^[0-9a-f]+$/i.test(h))||h.length!==(len.value===2?2:8))return
 const val=parseInt(h.match(/../g)!.reverse().join(''),16)
 const rel=len.value===2?(val<<24)>>24:val|0
 return {rel,target:((parseInt(at.value,16)+len.value+rel)>>>0).toString(16)}
})
const result=computed(()=>{
 if(![at.value,to.value].every(x=>/^(0x)?[a-f\d]{1,8}$/i.test(x)))return
 const next=(parseInt(at.value,16)+len.value)>>>0
 const diff=(parseInt(to.value,16)-next)|0
 const data=(diff>>>0).toString(16).padStart(8,'0').match(/../g)!.reverse()
 return {next:next.toString(16),diff,bytes:len.value===2?(diff< -128||diff>127?'超过 rel8 范围':data[0]):data.join(' ')}
})
</script>
<template><div class="lab"><header>PC 相对位移 · 已链接的指令</header>
<div class="bar"><button @click="at='80485e7';to='8048549';len=6;bytes='5c ff ff ff'" >样卷 jg</button><button @click="at='8048456';to='804841d';len=5;bytes='c2 ff ff ff'" >2019 call</button><button @click="at='4f';to='c';len=2;bytes='bb'" >2023 jle</button></div>
<div class="bar"><label>首址 0x <input type="text" v-model.trim="at"></label><label>目标 0x <input type="text" v-model.trim="to"></label><select aria-label="指令长度" v-model.number="len"><option value="2">短跳 2 B</option><option value="5">call 5 B</option><option value="6">近条件跳转 6 B</option></select></div>
<div class="out" v-if="result">下一条 = 0x{{result.next}}<br>目标 − 下一条 = {{result.diff}}（十进制）<br>小端字段　{{result.bytes}}</div><div v-else>地址需为 1–8 位十六进制数。</div>
<div class="bar"><label>反推 · 输入小端字段 <input type="text" v-model="bytes"></label><span v-if="decoded">位移 {{decoded.rel}} → 目标 0x{{decoded.target}}</span><span v-else>请填写 {{len===2?1:4}} 个字节，首址也须有效。</span></div>
<div class="hint">字段在指令末尾。若用 ELF 的 P（位移字段首址）计算 rel32，下一条等于 P + 4。</div></div></template>