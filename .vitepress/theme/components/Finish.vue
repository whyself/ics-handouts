<script setup lang="ts">
import {lessons,saved} from '../lib/learn'
const props=defineProps<{id:string}>()
const done=saved<string[]>('done',[])
</script>
<template><div class="finish"><label><input type="checkbox" v-model="done" :value="id"> 我能独立完成本节练习</label><a href="/ics-handouts/">进度 {{done.length}} / {{lessons.length}} ↗</a></div></template>
<style scoped>.finish{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;border-top:1px solid var(--line);padding:18px 0;margin-top:32px;font-weight:600;font-size:14px}input{accent-color:var(--accent);width:17px;height:17px;vertical-align:middle}label{cursor:pointer}</style>