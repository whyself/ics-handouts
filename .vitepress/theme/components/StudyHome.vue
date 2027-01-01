<script setup lang="ts">
import {ref,computed} from 'vue'
import {modules,lessons,saved} from '../lib/learn'
const done=saved<string[]>('done',[])
const next=computed(()=>lessons.find(l=>!done.value.includes(l.id)))
const focus=ref(0)
const steps=[
 ['C 语言','rec_idx[i].key','一条记录占 8 字节。要看第 i 条的关键字，先跳过前面 i 条。','layout'],
 ['汇编','8 × i + 基址','令 i = 2。从首址 0x804a060 前进 16 字节，到 0x804a070。','asm'],
 ['地址转换','页号 + 偏移','4 KiB 一页。查表替换页号 0x804a，保留页内偏移 0x070。','vm'],
 ['Cache','第 1 组','样卷每块 64 字节、64 组。偏移 112 落在第 1 组，块内第 48 字节（从 0 数）。','cache']
]
</script>
<template>
<main class="home6">
<section class="opening">
<div>
<div class="eyeline">NJU &nbsp; / &nbsp; ICS &nbsp; &nbsp; IA-32 + LINUX</div>
<h1>计算机系统基础<br/><em>期末交互讲义</em></h1>
<p>从一个字节读到一次系统调用。跟着样卷中的排序程序学完第 1–9 章，再用历年卷练习跨章推导。</p>
<div class="links"><a class="solid" :href="next?'/ics-handouts/study/'+next.id:'/ics-handouts/study/check'">{{done.length?next?'继续学习':'回看错题':'从零开始'}}　→</a><a href="/ics-handouts/study/audio-review">复习课划重点</a><a href="/ics-handouts/study/map">历年考点对照</a></div>
</div>
<div class="circuit">
<div class="eyeline">样卷演示 &nbsp; / &nbsp; 读取第 3 条记录</div>
<div class="pathway">
<button v-for="(s,i) in steps" :key="i" @click="focus=i" :aria-pressed="focus===i"><span>0{{i+1}}　{{s[0]}}</span><b>{{s[1]}}</b></button>
</div>
<div aria-live="polite">{{steps[focus][2]}} <a :href="'/ics-handouts/study/'+steps[focus][3]">看推导 ↗</a></div>
</div>
</section>
<div class="planhead"><h2>章节目录</h2><span>{{done.length}} / 19 已完成</span><progress :value="done.length" max="19"/></div>
<section class="grids">
<article v-for="(group,i) in modules.slice(0,6)" :key="i" :class="{papers:i===5}">
<small>0{{i+1}}　/　{{['第 1–2 章','第 3–4 章','第 4–5 章','第 6–7 章','第 8–9 章','综合训练'][i]}}</small><h3>{{group.name.split(' · ')[1]}}</h3>
<a v-for="l in group.items" :key="l.id" :href="'/ics-handouts/study/'+l.id"><span :class="{ok:done.includes(l.id)}">{{done.includes(l.id)?'✓':'○'}}</span>{{l.title}}<small>→</small></a>
</article>
</section>
<footer>学习进度保存在本浏览器。<a href="/ics-handouts/study/library">参考资料 →</a></footer>
</main>
</template>
<style scoped>
.home6{max-width:1180px;padding:48px 36px 80px;margin:auto}
.opening{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:6%;padding:12px 0 48px}
.eyeline,small{font:600 12px/1.6 var(--vp-font-family-mono);letter-spacing:.06em;color:var(--accent)}
h1{font-size:clamp(34px,4.2vw,57px);line-height:1.2;font-weight:800;letter-spacing:-.04em;margin:16px 0}
em{font-style:normal;color:var(--accent)}
p,footer{line-height:1.85;color:var(--ink-2)}
.links{display:flex;gap:24px;align-items:center;font-weight:600;margin-top:24px}
.solid{background:var(--vp-c-brand-3);color:white;border-radius:9px;padding:11px 20px}
.solid:hover{background:var(--vp-c-brand-2)}
.circuit{background-color:var(--paper);background-image:radial-gradient(var(--line) .8px,transparent .8px);background-size:14px 14px;border:1px solid var(--line);padding:26px;border-radius:20px;box-shadow:var(--shadow);line-height:1.75;font-size:14px}
.circuit>div:last-child{min-height:76px;background:var(--paper);padding:6px}
.circuit a,footer a,.links a:not(.solid):hover{color:var(--accent);white-space:nowrap}
.pathway{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin:20px 0;position:relative}
button{display:grid;text-align:left;gap:4px;border-radius:10px;background:var(--vp-c-bg);border:1px solid var(--line);padding:12px 15px;position:relative}
button span{color:var(--ink-2);font-size:13px}
button b{font:600 16px/1.5 var(--vp-font-family-mono)}
button[aria-pressed=true],button:hover{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}
button:nth-child(3){grid-area:2/2}
button:after{position:absolute;color:var(--accent);font-size:18px}
button:first-child:after{content:'→';right:-21px;top:30%}
button:nth-child(2):after{content:'↓';bottom:-27px;left:50%}
button:nth-child(3):after{content:'←';left:-21px;top:30%}
.planhead{display:flex;align-items:center;gap:14px;margin-bottom:20px;border-top:1px solid var(--line);padding-top:28px}
h2{font-size:23px;font-weight:700;margin-right:auto}
.planhead span,footer{font-size:13px}
progress{width:16%;height:7px;accent-color:var(--accent)}
.grids{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
article{border:1px solid var(--line);border-radius:14px;padding:22px;background:var(--paper)}
h3{font-size:20px;font-weight:700;margin:8px 0 16px}
article a{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line-2);font-size:15px}
article a span,article a small{color:var(--ink-2)}
article a .ok{color:var(--ex)}
article a:hover{color:var(--accent)}
article a small{margin-left:auto}
.papers{background:var(--bg2)}

.papers h3{margin:0}
.papers p{font-size:14px}
footer{margin-top:24px}
@media(max-width:900px){.opening{grid-template-columns:1fr;gap:30px}.grids{grid-template-columns:1fr 1fr}.home6{padding:26px 20px}}
@media(max-width:640px){.grids{grid-template-columns:1fr}.circuit{padding:14px}button{padding:9px}button b{font-size:12px}}
</style>