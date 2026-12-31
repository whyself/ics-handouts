<script setup lang="ts">
import {computed,ref} from 'vue'
const value=ref('-3.75'),mode=ref(false)
const v=computed(()=>{
 const d=new DataView(new ArrayBuffer(4))
 if(mode.value){
 if(!/^(0x)?[0-9a-f]{1,8}$/i.test(value.value))return null
 d.setUint32(0,parseInt(value.value,16))
 }else{if(!value.value.trim()||Number.isNaN(+value.value))return null;d.setFloat32(0,+value.value)}
 const x=d.getUint32(0),s=x>>>31,e=x>>>23&255,f=x&8388607,h=x.toString(16).padStart(8,'0').toUpperCase()
 const kind=e===255?(f?'NaN':'无穷'):e?'规格化':f?'非规格化':'零'
 return {s,e,f,h,kind,num:Object.is(d.getFloat32(0),-0)?'-0':String(d.getFloat32(0)),le:h.match(/../g)!.reverse().join(' ')}
})
function toggle(){value.value=(mode.value?v.value?.num:v.value?.h)||'0';if(value.value==='NaN')value.value='0';mode.value=!mode.value}
</script>
<template><div class="lab"><header>单精度拆位器</header>
<div class="bar"><button v-for="x in ['-3.75','0.1','16777217','00000001','7F800000','7FC00000']" :key="x" @click="mode=x.startsWith('00')||x.startsWith('7F');value=x">{{x}}</button></div>
<div class="bar"><label>{{mode?'十六进制':'十进制'}} <input v-model.trim="value" type="text"></label><button @click="toggle">转到{{mode?'十进制':'位串'}}输入</button></div>
<template v-if="v"><div class="split"><div style="flex:1">{{v.s}}<small>符号</small></div><div style="flex:3">{{v.e.toString(2).padStart(8,'0')}}<small>E = {{v.e}}</small></div><div style="flex:6">{{v.f.toString(2).padStart(23,'0')}}<small>小数字段 F = {{v.f}}</small></div></div>
<div class="out">{{v.kind}} · {{v.h}}<br><template v-if="v.e!==255">{{v.s?'−':'+'}}({{v.e?1:0}} + {{v.f}} / 2²³) × 2^{{(v.e||1)-127}} = </template>{{v.num}}<br>小端　{{v.le}}</div></template><div v-else>请填{{mode?'不超过 8 位的十六进制数':'有效十进制数'}}。</div></div></template>