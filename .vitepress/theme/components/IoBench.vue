<script setup lang="ts">
import {ref,computed} from 'vue'
const speed=ref(128),b=ref(4),freq=ref(100),cost=ref(100)
const rate=computed(()=>speed.value*1000/b.value)
const part=computed(()=>rate.value*cost.value/(freq.value*1e4))
</script>
<template><div class="lab"><header>一次中断搬多少数据</header>
<div class="bar"><button @click="speed=128;b=4;freq=100;cost=100">2023 秋六.10</button><button @click="b=512">改为每块 512 B</button></div>
<div class="bar"><label>传输率 kB/s <input type="number" min="1" v-model.number="speed"></label><label>每次字节数 <input type="number" min="1" v-model.number="b"></label><label>主频 MHz <input type="number" min="1" v-model.number="freq"></label><label>每次周期数 <input type="number" min="1" v-model.number="cost"></label></div>
<template v-if="[speed,b,freq,cost].every(x=>x>0)">
<div class="out">{{speed}} × 1000 ÷ {{b}} = {{+rate.toFixed(3)}} 次/秒<br>{{+rate.toFixed(3)}} × {{cost}} ÷ ({{freq}} × 10⁶) = {{+part.toPrecision(5)}}%</div>
<div class="hint" v-if="part>100">所需周期超过 CPU 可用周期，无法持续按该速率处理。</div></template><div v-else>各参数应为正数。</div>
<div class="hint">按选项取 1 kB = 1000 B。切到块传输只改变粒度，实际 DMA 还要计入启动与结束开销。</div>
</div></template>