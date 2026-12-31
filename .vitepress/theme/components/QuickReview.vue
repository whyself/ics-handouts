<script setup lang="ts">
import {computed,ref} from 'vue'
import {saved,lessons} from '../lib/learn'
const qs:[string,string[],number,string][]=[
 ['哪一步首次产生可重定位目标文件？',['预处理','编译成汇编文本','汇编','装载'],2,'汇编器生成 .o，之后链接器把多个目标与库连起来。'],
 ['signed char c = -1，unsigned short b = 1。比较 b > c 得？',['真','假','必须看端序'],0,'两个操作数都提升为 int，比较的是 1 与 −1。'],
 ['单精度 0x00000001 的值？',['零','2⁻¹²⁶','2⁻¹⁴⁹'],2,'E 为零且 F 非零，没有隐藏的 1。最低位权 2⁻²³ 乘以 2⁻¹²⁶。'],
 ['EAX=3，leal 4(,%eax,8),%edx 的结果？',['24','28','地址 28 的内容'],1,'lea 只计算 4 + 3×8。'],
 ['cmp %al,%dl 后，DL=FFH，AL=01H。哪个跳转成立？',['jb','jl','je'],1,'补码 −1 小于 1，无符号 255 大于 1。'],
 ['struct {char a; int b; char c;} 默认占多少字节？',['6','9','12'],2,'偏移 0、4、8，最后补齐到 4 的倍数。'],
 ['IA-32 标准建帧后，第一项普通整型参数在哪？',['EBP+8','EBP+4','EBP−4'],0,'旧 EBP 占 4，返回地址占 4。省略帧指针时应重新跟踪。'],
 ['函数里的未初始化静态数组通常在哪？',['栈','堆','.bss'],2,'静态生存期，初值为零。'],
 ['E8 指令在 0x100，目标 0x120。rel32 值是？',['0x20','0x1b','0x1c'],1,'顺序 PC 是 0x105，目标减它得 0x1b。'],
 ['7200 rpm 磁盘平均旋转等待？',['4.17 ms','8.33 ms','2.08 ms'],0,'一分钟 60000 ms，除以 7200 得一圈，再取一半。'],
 ['8 KiB、两路、64 B 块。组索引宽？',['7 位','6 位','12 位'],1,'8192 ÷ 64 ÷ 2 = 64 组。'],
 ['128 项、8 路 TLB，VPN 长 20 位。标记宽？',['13 位','17 位','16 位'],2,'16 组占 4 位，VPN 剩下 16 位。'],
 ['TLB 未命中且页表项存在、允许访问。下一步？',['必然缺页','取页框并继续','直接访问磁盘'],1,'页内偏移保持不变。是否 Cache 命中要另判。'],
 ['哪个事件通常可以重试当前指令？',['合法页未驻留','系统调用正常完成','定时器中断'],0,'故障处理成功后重试。后两项通常按下一条继续。'],
 ['终端行缓冲的 stdout 输出 A 无换行，随后无缓冲 stderr 输出 B，正常返回。通常看到？',['AB','BA','仅 B'],1,'B 先输出，正常退出时才刷新 stdout。'],
 ['每次中断传 4 B，设备 128 kB/s，100 周期/次，100 MHz。占用率？',['0.32%','32%','3.2%'],2,'每秒 32000 次，每秒占 320 万周期，除以 1 亿。']
]
const picks=saved<Record<number,number>>('quiz-v1',{})
const i=ref(0)
const wrong=computed(()=>qs.map((_,j)=>j).filter(j=>picks.value[j]!=null&&picks.value[j]!==qs[j][2]))
const q=computed(()=>qs[i.value])
</script>
<template><div class="lab"><header>章节自测 · 已答 {{Object.keys(picks).length}} / 16</header>
<div class="bar"><button v-for="(_,j) in qs" :key="j" :class="picks[j]==null?'':wrong.includes(j)?'a1':'a3'" @click="i=j" :aria-pressed="i===j">{{j+1}}{{picks[j]==null?'':wrong.includes(j)?' ×':' ✓'}}</button></div>
<p><b>{{i+1}}. {{q[0]}}</b></p>
<div class="bar"><button v-for="(x,j) in q[1]" :key="x" :aria-pressed="picks[i]===j" @click="picks[i]=j">{{x}}</button></div>
<div v-if="picks[i]!=null" class="out" aria-live="polite">{{picks[i]===q[2]?'正确。':'再想想。'}}{{q[3]}} <a :href="'/ics-handouts/study/'+lessons[i].id">回看讲义</a></div>
<div class="bar"><button @click="i=(i+1)%qs.length">下一题 →</button><button :disabled="!wrong.length" @click="i=wrong.find(j=>j>i)??wrong[0]">查漏 {{wrong.length}} 题</button><button @click="delete picks[i]">重做本题</button></div>
</div></template>