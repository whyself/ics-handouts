<script setup lang="ts">
import {lessons} from '../lib/learn'
import cards from '../lib/fast.json'
import {useRoute} from 'vitepress'
import {computed} from 'vue'
const route=useRoute()
function jump(which:string){
 const el=document.querySelector(which)
 if(el){el.scrollIntoView({block:'start'});window.scrollBy(0,-125)}
}
const i=computed(()=>lessons.findIndex(l=>route.path.endsWith('/'+l.id)))
</script>
<template><div v-if="cards[i]" class="leadcard"><small>首读　/　教材 {{cards[i][3]}}</small><strong>{{cards[i][0]}}</strong>
<details><summary>{{cards[i][1]}}</summary>{{cards[i][2]}}</details>
<div class="steps"><button @click="jump('.vp-doc h2')">01　读原理 ↓</button><button @click="jump('.vp-doc .lab')">02　动手算 ↓</button><button @click="jump('.vp-doc #practice')">03　做自测 ↓</button></div></div>
<div v-else-if="route.path.endsWith('/map')"><div v-for="(c,j) in cards" :key="j" class="line6"><a :href="'/ics-handouts/study/'+lessons[j].id">{{lessons[j].title}}</a><span>{{c[0]}}</span></div></div></template>
<style scoped>
.leadcard{margin:20px 0;background:var(--accent-soft);padding:14px 18px;border-radius:10px;font-size:15px;line-height:1.8}
strong{display:block;margin:4px 0}small{color:var(--accent);font-weight:700}
summary{font-weight:500;cursor:pointer}
.line6{display:grid;grid-template-columns:1fr 2fr;gap:14px;border-bottom:1px solid var(--line);padding:10px 0;font-size:15px}
.steps{display:flex;gap:6px 18px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:10px;margin-top:12px;font-size:13px}
.steps button{font-weight:600;color:var(--ink-2)}
.steps button:hover{color:var(--accent)}
</style>