<script setup lang="ts">
import {saved,modules} from '../lib/learn'
const pads=modules[5].items.map(x=>({...x,note:saved('paper-'+x.id,'')}))
</script>
<template><div class="lab" v-for="p in pads" :key="p.id"><a :href="'/ics-handouts/study/'+p.id">{{p.title}} ↗</a><textarea rows="3" :aria-label="p.title+'错题'" placeholder="题号 · 原因 · 订正" v-model="p.note.value"></textarea></div></template>