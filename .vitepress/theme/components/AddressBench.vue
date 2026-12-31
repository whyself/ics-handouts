<script setup lang="ts">
import {computed,ref} from 'vue'
const i=ref(2),field=ref(0)
const addr=computed(()=>0x804a060+8*i.value+field.value)
</script>
<template><div class="lab"><header>样卷 · 寻址式里的 8 和 4</header>
<div class="bar"><button @click="field=0" :aria-pressed="field===0">第 8 行 key</button><button @click="field=4" :aria-pressed="field===4">第 18 行 pdata</button>i = {{i}}</div>
<input type="range" aria-label="记录下标" min="0" max="255" v-model.number="i">
<div class="cells"><div v-for="k in 8" :key="k" :class="(field?k>4:k===1)?'a1':k>1&&k<5?'':'a2'"><small>+{{k-1}}</small>{{k===1?'K':k>4?'P':'·'}}</div></div>
<div class="out">EA = 0x{{(0x804a060+field).toString(16)}} + {{i}} × 8 = 0x{{addr.toString(16)}}<br>从此处读 {{field?4:1}} B → {{field?'EAX（指针本身）':'EDX（零扩展）'}}</div>
<div class="hint">橙色是本次读取范围。K 为关键字，P 为指针，中间三格是填充。拖到 i = 4 观察块边界。</div></div></template>