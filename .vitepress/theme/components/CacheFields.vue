<script setup lang="ts">
import {ref,computed,watch} from 'vue'
const c=ref(8),w=ref(2),b=ref(64),addr=ref('08048680'),back=ref(false)
const lines=computed(()=>c.value*1024/b.value)
const choices=computed(()=>[...new Set([1,2,4,8,lines.value])])
watch(lines,()=>{if(!choices.value.includes(w.value)) w.value=lines.value})
const fields=computed(()=>{
 if(!/^(0x)?[0-9a-f]{1,8}$/i.test(addr.value))return
 const a=parseInt(addr.value,16),sets=lines.value/w.value,s=Math.log2(sets),off=Math.log2(b.value),t=32-s-off
 const bits=a.toString(2).padStart(32,'0')
 return {sets,s,off,t,tag:bits.slice(0,t),group:bits.slice(t,t+s),offset:bits.slice(-off),index:Math.floor(a/b.value)%sets,data:a%b.value,total:lines.value*(t+1+Number(back.value)+b.value*8)}
})
</script>
<template><div class="lab"><header>32 位物理地址怎样切分</header>
<div class="bar"><label>数据区 <select v-model.number="c"><option v-for="a in [4,8,16,32,64]" :value="a">{{a}} KiB</option></select></label><label>块 <select v-model.number="b"><option v-for="a in [16,32,64,128]" :value="a">{{a}} B</option></select></label><label>相联度 <select v-model.number="w"><option v-for="a in choices" :value="a">{{a===lines?'全相联':a===1?'直接映射':a+' 路'}}</option></select></label></div>
<div class="bar"><label>物理地址 0x <input type="text" v-model.trim="addr"></label><button :aria-pressed="back" @click="back=!back">{{back?'写回，有脏位':'直写，无脏位'}}</button></div>
<template v-if="fields"><div class="split"><div style="flex:2.3">{{fields.tag}}<small>标记 {{fields.t}} 位</small></div><div>{{fields.group||'—'}}<small>组 {{fields.s}} 位</small></div><div>{{fields.offset}}<small>偏移 {{fields.off}} 位</small></div></div>
<div class="out">{{lines}} 行 ÷ {{w}} 路 = {{fields.sets}} 组<br>组号 {{fields.index}}　块内偏移 {{fields.data}}<br>数据、标记、有效{{back?'、脏':''}}位合计 {{fields.total}} bit<template v-if="w===2"><br>LRU 每组 1 位 → {{fields.total+fields.sets}} bit<br>LRU 每行 1 位 → {{fields.total+lines}} bit</template></div>
<div class="hint">按物理地址演示。{{fields.s+fields.off<=12?'4 KiB 页的低 12 位足以选组，样卷中的虚址可以这样算组号，但物理标记仍未知。':'4 KiB 页内偏移不足以选组，物理组号还需要页框信息。'}}{{w>2?'此处未计替换元数据。':''}}</div>
</template><div v-else>请填 1–8 位十六进制地址。</div></div></template>