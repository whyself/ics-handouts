<script setup lang="ts">
import {ref,computed} from 'vue'
const props=defineProps<{vm?:boolean}>()
const page=ref(12),ways=ref(8),n=ref(24),w=ref(4)
const size=computed(()=>32-page.value)
const pins=computed(()=>Math.ceil(n.value/2))
</script>
<template><div class="lab" v-if="vm"><header>虚拟地址与 TLB · 32 位教学模型</header>
<div class="bar"><label>页大小 <select v-model.number="page"><option v-for="i in [10,12,14]" :value="i">{{2**(i-10)}} KiB</option></select></label><label>128 项 TLB <select v-model.number="ways"><option v-for="i in [1,2,4,8,16,128]" :value="i">{{i}} 路</option></select></label></div>
<div class="split"><div :style="{flex:size-Math.log2(128/ways)}">TLB 标记<small>{{size-Math.log2(128/ways)}} 位</small></div><div :style="{flex:Math.max(5,Math.log2(128/ways))}">组号<small>{{Math.log2(128/ways)}} 位</small></div><div :style="{flex:page}">页内偏移<small>{{page}} 位</small></div></div>
<div class="out">VPN = 32 − {{page}} = {{size}} 位<br>TLB 共 {{128/ways}} 组。平铺单级页表若每项 4 B，共 {{2**(size-18)}} MiB。</div>
<div class="hint">调整页大小用于练习位数划分。课内 IA-32 两级分页例题用 4 KiB 页。</div></div>
<div class="lab" v-else><header>DRAM 行列复用与位扩展</header>
<div class="bar"><label>容量规格 <select v-model.number="n"><option v-for="i in [20,22,24,26]" :value="i">{{2**(i-20)}} M</option></select></label><label>× <select v-model.number="w"><option v-for="i in [1,4,8,16]" :value="i">{{i}} 位</option></select></label></div>
<div class="split"><div>{{pins}}<small>行地址位</small></div><div>{{n-pins}}<small>列地址位</small></div><div>{{w}}<small>数据引脚</small></div></div>
<div class="out">均分行列并复用，地址引脚 {{pins}} 根。<br>单片 {{2**(n-20)*w/8}} MiB，拼 64 位数据总线需 {{64/w}} 片并联。</div>
<div class="hint">只按经典行列模型，忽略控制线、校验位和独立 Bank 地址脚。位扩展时各片接收相同地址。</div></div></template>