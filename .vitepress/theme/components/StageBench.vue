<script setup lang="ts">
import {computed,ref} from 'vue'
const props=defineProps<{topic:string}>()
const k=ref(0)
const sets:Record<string,string[][]>={
 start:[
 ['源程序','main.c 与 sort.c','C 语言中的 sort() 是函数调用。头文件给出声明，另一个模块给出实现。'],
 ['预处理','main.i 与 sort.i','展开头文件、宏和条件编译。现在仍可读到 C 语句。'],
 ['编译','main.s 与 sort.s','调用可变成 call sort。汇编文本可以含有符号名。'],
 ['汇编','main.o 与 sort.o','机器字节已经生成。位置尚未确定，跨模块引用留给链接器修补。'],
 ['链接','bubsort','找到 sort 定义，分配地址并填写引用。可执行文件仍在磁盘上。'],
 ['装载','进程映像','按程序头建立映射，准备初始栈，控制转到入口。所需的页可以按需调入。']
 ],
 elf:[
 ['rec_idx','main.o → .bss 或 COMMON → 可写段','文件作用域、未显式初始化。按传统 -fcommon 可先是 COMMON。最终由运行映像提供零初始化空间。'],
 ['rec_num','main.o → .rodata → 只读区域','文件作用域的 const int，样卷确实有从内存读取它的指令。'],
 ['sort','main.o 引用 UND → sort.o 定义 .text','main 里的声明不分配代码，sort.c 中的函数定义提供机器指令。'],
 ['i、temp','sort 的自动变量 → 当前栈帧','这道题的反汇编有相对 EBP 的偏移。一般经过优化也可能留在寄存器。'],
 ['局部 static 数组','局部链接符号 → .bss → 可写段','若改成函数内未显式初始化的静态数组，名字作用域变小，存储期仍覆盖整个程序。']
 ],
 io:[
 ['fread','用户态 · 查 FILE 缓冲','若已有足够数据即可交给调用者。下面沿缓冲不足且确实需要磁盘读取的情况继续。'],
 ['read','用户态 · 设置寄存器','旧式 IA-32 Linux 约定下，EAX 置系统调用号 3，EBX、ECX、EDX 依次传 fd、缓冲区地址、字节数。'],
 ['int 0x80','进入内核 · 系统调用入口','向量 128 用于找到入口。系统调用号 3 再用于选择读服务，两个编号用途不同。'],
 ['sys_read','内核态 · 文件与页缓存','查文件描述符、权限和位置，经文件系统查询页缓存。缓存命中时可省去向设备请求。'],
 ['设备驱动','内核态 · 提交磁盘请求','驱动设置控制器，DMA 可把数据送入主存。进程等待时 CPU 可以做别的事。'],
 ['完成中断','内核态 → 用户态','中断服务完成收尾并唤醒等待者。read 返回字节数，fread 整理缓冲并返回完整元素个数。']
 ]}
const steps=computed(()=>sets[props.topic])
</script>
<template><div class="lab"><header>{{topic==='elf'?'样卷中每个名字在哪里':topic==='io'?'一次需要读盘的 fread':'从源文件到进程'}}</header>
<div class="bar"><button v-for="(s,i) in steps" :key="i" :aria-pressed="i===k" @click="k=i">{{s[0]}}</button></div>
<div class="out" aria-live="polite"><b>{{steps[k][1]}}</b><br>{{steps[k][2]}}</div>
<div class="bar"><button @click="k=(k+1)%steps.length">{{k+1===steps.length?'回到开头':'继续 →'}}</button>{{k+1}} / {{steps.length}}</div>
</div></template>