<script setup lang="ts">
import {computed,ref} from 'vue'
const wide=ref(false),fields=ref(['char','指针'])
const types=['char','short','int','float','指针','double']
const bytes=computed(()=>{
 let a:string[]=[],align=1
 for(const [i,f] of fields.value.entries()){
 const w=[1,2,4,4,wide.value?8:4,8][types.indexOf(f)],k=Math.min(w,wide.value?8:4)
 align=Math.max(k,align)
 while(a.length%k)a.push('填')
 a.push(...Array(w).fill(String.fromCharCode(65+i)))
 }
 while(a.length%align)a.push('尾')
 return {a,align,pad:a.filter(x=>x==='填'||x==='尾').length}
})
</script>
<template><div class="lab"><header>结构体在内存中占几格</header>
<div class="bar"><button :aria-pressed="!wide" @click="wide=false">IA-32</button><button :aria-pressed="wide" @click="wide=true">x86-64</button><button @click="fields=['char','指针']">样卷 INDEX</button><button @click="fields=['char','int','short','float']">2023 T</button></div>
<div class="bar"><label v-for="(f,i) in fields" :key="i">{{String.fromCharCode(65+i)}} <select v-model="fields[i]"><option v-for="x in types" :key="x">{{x}}</option></select></label><button :disabled="fields.length===6" @click="fields.push('char')">＋</button><button :disabled="fields.length===1" @click="fields.pop()">−</button></div>
<div class="cells"><div v-for="(c,i) in bytes.a" :key="i" :class="c==='填'||c==='尾'?'':'a'+(c.charCodeAt(0)%3+1)"><small>+{{i}}</small>{{c}}</div></div>
<div class="out">sizeof = {{bytes.a.length}} B　对齐 {{bytes.align}} B　含填充 {{bytes.pad}} B</div>
<div class="hint">Linux 默认布局。每格 1 B，填为成员间空隙，尾为末尾补齐。改变成员类型或顺序，观察第二个数组元素会从哪一格开始。</div>
</div></template>