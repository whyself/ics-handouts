<script setup lang="ts">
import {computed,ref} from 'vue'
const props=defineProps<{compare?:boolean}>()
const a=ref(props.compare?127:248),b=ref(props.compare?255:8),sub=ref(!!props.compare)
function enter(e:Event,j:number){
 const x=e.target as HTMLInputElement
 if(x.value!==''&&Number.isInteger(+x.value)&&+x.value>=-128&&+x.value<=255){
  if(j)b.value=+x.value&255
  else a.value=+x.value&255
 }
 x.value=String(j?b.value:a.value)
}
const signed=(x:number)=>x>127?x-256:x
const raw=computed(()=>a.value+(sub.value?-b.value:b.value))
const r=computed(()=>raw.value&255)
const cf=computed(()=>raw.value<0||raw.value>255)
const of=computed(()=>signed(a.value)+(sub.value?-signed(b.value):signed(b.value))!==signed(r.value))
const hex=(x:number)=>x.toString(16).toUpperCase().padStart(2,'0')+'H'
</script>
<template>
<div class="lab"><header>8 位加减器 · 点击翻转任意位</header>
<div class="bar"><button @click="a=127;b=1;sub=false">127 + 1</button><button @click="a=0;b=1;sub=true">0 − 1</button><button @click="a=127;b=255;sub=true">127 − (−1)</button><button @click="a=248;b=8;sub=false">F8 + 08</button></div>
<div v-for="(x,j) in [a,b]" :key="j">
<b>{{j?'B · 源':'A · 目的'}}　{{hex(x)}}</b>　无符号 {{x}}　补码 {{signed(x)}}
<input type="number" min="-128" max="255" :value="x" :aria-label="j?'B 十进制':'A 十进制'" @change="enter($event,j)" @keydown.enter="enter($event,j)">
<div class="cells"><button v-for="k in 8" :key="k" :aria-label="(j?'B':'A')+' 位 '+(8-k)" :aria-pressed="!!(x&(256>>k))" @click="j?b^=256>>k:a^=256>>k"><small>{{k===1?'±128':256>>k}}</small>{{x>>(8-k)&1}}</button></div>
</div>
<div class="bar"><button :aria-pressed="!sub" @click="sub=false">A + B</button><button :aria-pressed="sub" @click="sub=true">A − B</button> → {{r.toString(2).padStart(8,'0')}} = {{hex(r)}}</div>
<div class="split"><div>CF {{+cf}}<small>{{sub?'借位':'进位'}}</small></div><div>OF {{+of}}<small>有符号溢出</small></div><div>SF {{r>>7}}<small>最高位</small></div><div class="a2">ZF {{+(r===0)}}<small>全零</small></div></div>
<div class="out" aria-live="polite">低 8 位按无符号读作 {{r}}，按补码读作 {{signed(r)}}。<template v-if="sub"><br>若为 cmp B,A，jb {{cf?'跳':'不跳'}}，jl {{signed(a)<signed(b)?'跳':'不跳'}}，jle {{signed(a)<=signed(b)?'跳':'不跳'}}。</template></div>
</div>
</template>