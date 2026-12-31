<script setup lang="ts">
import {ref,computed,onMounted,onUnmounted} from 'vue'
import {saved} from '../lib/learn'
const props=defineProps<{id:string}>()
const notes=saved('paper-'+props.id,'')
const seconds=ref(0),running=ref(false)
let t=0,start=0,last=0
function toggle(){
 if(running.value)last=seconds.value
 else start=Date.now()
 running.value=!running.value
}
onMounted(()=>{t=window.setInterval(()=>{if(running.value)seconds.value=last+Math.floor((Date.now()-start)/1000)},250)})
onUnmounted(()=>clearInterval(t))
</script>
<template><div class="lab"><header>只用纸书做一遍</header>
<div class="bar"><b>{{Math.floor(seconds/60)}} 分 {{seconds%60}} 秒</b><button @click="toggle">{{running?'暂停':seconds?'继续':'开始计时'}}</button><button @click="running=false;last=seconds=0">计时归零</button></div>
<textarea rows="3" aria-label="本卷错题" v-model="notes" placeholder="记下题号、遗漏的条件和重算结果。例：九，忘了数组首址偏移 32 B。"></textarea>
<div class="hint">笔记保存在当前浏览器的<a href="/ics-handouts/study/check">错题本</a>。离开本页会结束计时。</div></div></template>