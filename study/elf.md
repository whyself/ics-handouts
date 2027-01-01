# ELF、符号解析与程序加载

<FirstPass />

<dl class="sources chapter-sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.1–5.3、5.7（纸书 P.184–204、222–227）</span>
    <span>第 5 章课件 P4–59、99–103</span>
    <span>复习课件 P22–26</span>
    <span>第 5 章作业答案</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">官方样卷七/八</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2014 秋九/十一</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2016 秋七/八</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋一.1/二.1/六.4</a></span>
  </dd>
  <dt class="ex-must">必考</dt>
  <dd class="ex-line">第 5 章核心（“1 个结构 ELF + 2 个操作”，<span class="ts">录1221 43:15</span>）：① <b>COMMON 统一口径</b>——<span class="tq">师言：“我可以明确告诉你，未初始化全局变量原则上应该答放在 COMMON，不放 .bss”</span><span class="ts">（教超 26:32）</span>，且<b>局部变量哪个节都不在</b>（<span class="ts">录1221 44:23</span>，P.188–201）；② <b>符号解析</b>重点考强符号 vs COMMON，且<span class="tq">师言：“不看类型，甚至不看你是函数还是变量”</span><span class="ts">（录1221 52:49）</span>。</dd>
  <dt class="ex-skip">不考</dt>
  <dd class="ex-line muted">*5.6 库打桩：<span class="tq">师言：“5.6 没讲，肯定也不考”</span><span class="ts">（思源 04:08）</span>（P.218–221）；5.7.3 CPU 组成：<span class="tq">师言：“直接考的概率很小”</span><span class="ts">（思源 04:53）</span>（P.225–226）。</dd>
</dl>

<div class="chips">
  <span class="chip">GCC 四阶段转换</span>
  <span class="chip">三种 ELF 与双视图</span>
  <span class="chip">节、段与虚拟内存映像</span>
  <span class="chip">execve 加载启动</span>
  <span class="chip">符号表与 COMMON/-fcommon</span>
  <span class="chip">静态库 E/U/D 扫描顺序</span>
</div>

一个真实的 C 程序通常拆成多个源文件（如 `main.c`、`sort.c`、`test.c`）外加标准库（`printf`、`fread`）。编译器每次只看一个 `.c` 文件——当 `main.c` 调用 `sort()` 时，编译器既不知道 `sort` 的代码最终会落在内存哪个地址，也不知道它究竟定义在哪个文件里。把一堆彼此独立的 `.o` 目标文件拼装成一个能让操作系统直接装载运行的可执行文件，正是<strong>链接（Linking）</strong>与 **ELF 目标文件格式**的核心使命。

---

## 一、从源程序到可执行文件：四道工序

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.184–188</b><span class="depth"><span class="tq">师言：“链接就三个核心：一个文件结构（ELF），加两个操作（符号解析、重定位）”</span><span class="ts">（录1221 43:15）</span></span></p>

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.1（纸书 P.184–188）</span>
    <span>第 5 章课件 P4–13</span>
    <span>复习课件 P23、P25</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋一.1</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2014 秋十一</a></span>
  </dd>
</dl>

在 IA-32/Linux 平台上执行 `gcc -m32 -o test main.c test.c`，GCC 编译驱动程序会按顺序调用四个独立工具（2023 秋一.1 满分 4 步）：

| 阶段 | 工具程序 | 输入 → 输出 | 核心工作内容 |
| --- | --- | --- | --- |
| **1. 预处理** | 预处理器 `cpp` | `.c` → `.i`（文本） | 处理 `#` 开头的预处理指令：把 `#include <stdio.h>` 头文件内容展开插入（使 `printf` 等函数原型可见，见 **2014 秋十一**）、替换 `#define` 宏定义、删除注释、条件编译 |
| **2. 编译** | 编译器 `cc1` | `.i` → `.s`（文本） | 词法分析、语法分析、语义检查、中间代码优化，翻译为目标机器的**汇编语言源程序** |
| **3. 汇编** | 汇编器 `as` | `.s` → `.o`（二进制） | 将汇编指令翻译为二进制机器码，生成**可重定位目标文件**（内含符号表与重定位条目，各节地址均从 `0` 开始） |
| **4. 链接** | 链接器 `ld` | 多个 `.o` + 库 → 可执行文件 | 合并同属性节、**① 符号解析**（把每个符号引用绑定到唯一定义）、**② 重定位**（分配最终虚拟地址并修补所有符号引用偏移，见[重定位与动态链接](/study/reloc)） |

::: prin 为什么要分模块编译再链接，而不是把所有代码写进一个文件？
1. **模块化与分工开发**：大项目可拆成独立源文件，用 `static` 隐藏内部实现；
2. **增量编译提效**：只修改 `test.c` 时只需重新编译 `test.c` 生成 `test.o`，再与未改动的 `main.o` 重新链接即可；
3. **代码复用（库机制）**：常用函数（如 `printf`、`sin`）预先打包成静态库/共享库，所有程序按需共享，避免重复造轮子。
:::

---

## 二、三种 ELF 目标文件与“双视图”结构

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.2.1–5.2.3（纸书 P.188–194）</span>
    <span>第 5 章课件 P14–26</span>
  </dd>
</dl>

Linux 等类 UNIX 系统采用 **ELF（Executable and Linkable Format）** 作为统一的目标文件格式（Windows 对应 PE 格式，二者皆源于 COFF）。ELF 统管三类二进制目标文件：

1. **可重定位目标文件（`.o`，对应 Windows `.obj`）**：由单个 `.c` 经编译汇编生成；代码和数据地址均从 `0` 起算，带有重定位节（`.rel.text` / `.rel.data`），不能直接运行，需与其他 `.o` 合并链接。
2. **可执行目标文件（无扩展名或默认 `a.out`，对应 Windows `.exe`）**：链接完成后的最终成品；所有符号已分配好最终虚拟地址、引用已重定位完毕，可以直接被操作系统加载执行。
3. **共享目标文件（`.so`，对应 Windows `.dll`）**：特殊的可重定位目标文件，在程序**加载时**或**运行时**被动态装入内存并完成链接（详见[重定位与动态链接](/study/reloc)）。

### 链接视图（节 Section） vs 执行视图（段 Segment）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.188–193</b><span class="depth"><span class="tq">师言：“文件头 + 节头表（.o 对应节）或段头表（可执行文件）”</span><span class="ts">（录1221 43:41）</span> · .bss 致 MemSiz &gt; FileSiz</span></p>

同一份 ELF 二进制文件，链接器和操作系统看它的角度完全不同：

- **链接视图（Linking View，面向 `ld` 与调试器）**：通过文件末尾的<strong>节头表（Section Header Table）</strong>把文件按逻辑功能切成许多**节（Section）**；可重定位 `.o` 文件**必须有节头表**，通常没有程序头表。
- **执行视图（Execution View，面向 OS 加载器）**：通过紧跟 ELF 头之后的**程序头表（Program Header Table，又称段头表）**，把访问权限（读/写/执行）相同的若干节合并打包成少数连续的**段（Segment）**；可执行文件**必须有程序头表**，而它的节头表与 `.symtab` 即使被 `strip` 删去也照常能运行（只是无法调试）。

### 核心 ELF 节与结构速查表

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.189–193</b><span class="depth"><span class="tq">师言：“必须清楚符号定义在哪个节，局部变量哪个节都不在（不是符号）”</span><span class="ts">（教超 01:27 / 录1221 44:05–44:39）</span></span></p>

| 节名 / 头结构 | 存放内容 | 所属执行段 / 特性 |
| --- | --- | --- |
| **ELF 头**（`Elf32_Ehdr`，固定在文件偏移 `0`） | 魔数（`7f 45 4c 46`，即 `\x7fELF`）、32/64 位、小端/大端、文件类型、入口地址 **`e_entry`**（`.o` 中为 `0`，可执行文件指向 `_start`）、程序头表与节头表偏移及表项数 | 与代码段一同映射至 `0x08048000` 开头 |
| **`.init`** | 可执行文件启动时的初始化代码 `_init`（`.o` 中一般无） | 只读代码段（`r-x`） |
| **`.text`** | 已编译函数的机器指令代码 | 只读代码段（`r-x`） |
| **`.rodata`** | **只读数据**：字符串字面量（如 `"%d\n"`）、浮点常数（如 `-19.5`）、`const` 全局常量（如样卷 `rec_num`）、`switch` 跳转表 | **只读代码段（`r-x`）** |
| **`.data`** | **已初始化且初值非零**的全局变量和 `static` 静态变量 | 可读可写数据段（`rw-`），**占磁盘空间** |
| **`.bss`** | **未初始化的 `static` 变量**、**初始化为 `0` 的全局/静态变量**（在可执行文件中还包含已分配位置的未初始化全局变量） | 可读可写数据段（`rw-`），**在磁盘文件中不占实际空间（仅占位符）**，加载进内存时清零。 |
| **`.symtab`** | 符号表（记录本模块定义与引用的函数、全局/静态变量符号） | 无需装入内存（仅链接/调试用） |
| **`.strtab` / `.shstrtab`** | 符号名字符串表 / 节名字符串表 | 无需装入内存 |
| **`.rel.text` / `.rel.data`** | `.text` 节和 `.data` 节中待修补的重定位条目表（可执行文件通常已清除） | 仅存在于 `.o`（及动态链接的 `.rel.dyn`/`.rel.plt`） |

::: qa 第 5 章习题 8 · 为什么可读可写数据段的 `MemSiz = 0x104` 比 `FileSiz = 0xe8` 大了 28 字节？
程序头表中的 `p_filesz`（`FileSiz`）表示该段在磁盘可执行文件中占据的字节数，`p_memsz`（`MemSiz`）表示装入进程虚拟地址空间后占据的字节数。可读可写数据段由 `.data` 和 `.bss` 合并而成：`.data` 中非零初始值必须保存在磁盘文件里，占 `0xe8` 字节；紧随其后的 `.bss` 全为 0，无需在磁盘存一堆 `0x00` 浪费空间，因此 `0x104 - 0xe8 = 0x1c = 28` 字节正是 **`.bss` 节的大小**——操作系统加载该段时，会先映射前 `0xe8` 字节，再把多出的 `28` 字节自动清零。
:::

---

## 三、进程虚拟地址空间映像与程序加载

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.2.4、5.7（纸书 P.194–195、222–227）</span>
    <span>第 5 章课件 P27–30、99–100</span>
    <span>复习课件 P24</span>
  </dd>
</dl>

### 1. IA-32/Linux 进程的 4 GB 虚拟地址空间映像

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.194–195</b><span class="depth"><span class="tq">师言：“普通全局在 0x8049/a，加 const 的只读全局可能在 0x8048 与代码同页”</span><span class="ts">（录1221 48:17, 1:23:15）</span></span></p>

i386 System V ABI 规定了每个 32 位 Linux 进程统一看到的虚拟地址空间布局（高地址在上，低地址在下）：

```text
0xFFFFFFFF ┌───────────────────────────────────────────┐
           │      内核虚拟地址空间（1 GB，用户不可访问）  │
0xC0000000 ├───────────────────────────────────────────┤
           │  用户栈（User Stack）    ↓ 向低地址增长    │  ← %esp（典型地址 0xbfffxxxx）
           │  （存放局部变量、实参、返址、旧 EBP）        │
           ├ · · · · · · · · · · · · · · · · · · · · · ┤
           │          共享库内存映射区（.so）            │
           ├ · · · · · · · · · · · · · · · · · · · · · ┤
           │  堆区（Heap，malloc 动态分配） ↑ 向高地址增长│  ← brk 指针
           ├───────────────────────────────────────────┤
           │  可读可写数据段（rw-）：.data + .bss       │  ← 紧跟代码段后按 4KB 页对齐（如 0x08049000 / 0x0804a000）
           ├───────────────────────────────────────────┤
           │  只读代码段（r-x）：ELF头+.init+.text+.rodata│
0x08048000 ├───────────────────────────────────────────┤
           │      保留未使用区（约 128 MB，防 NULL 解引用）│
0x00000000 └───────────────────────────────────────────┘
```

::: prin 考场根据符号地址反推“两段起始地址”的铁律（样卷七、2016 秋七）
1. **只读代码段起始地址**：IA-32/Linux 下固定从 **`0x08048000`** 开始（含 ELF 头与程序头表）。
2. **可读可写数据段起始地址**：因为分页保护按 **4 KB（`0x1000`）页边界**设置权限（不能把只读代码和可读写数据混在同一个页面里），可读可写数据段必须从代码段末尾之后的**下一个 4 KB 对齐地址**起算。
   - 例 1（**2016 秋七**）：`main`/`i_max`/格式串都在 `0x08048xxx`（只占 1 个 4KB 页），全局变量 `inval` 在 `0x080497b0` $\Rightarrow$ 只读代码段起始 **`0x08048000`**，可读可写数据段起始 **`0x08049000`**。
   - 例 2（**官方样卷七 & 八**）：`sort` 和 `rec_num`（`0x08048680`）在 `0x08048xxx`，而 `rec_idx` 在 `0x0804a060` $\Rightarrow$ 只读代码段起始 **`0x08048000`**，可读可写数据段起始可能是 **`0x08049000` 或 `0x0804a000`**（若只读代码段未超过 `0x08049000` 且数据段从 `0x08049000` 开始延伸到 `a060`，或是代码段略超 `0x08049000` 导致数据段推到 `0x0804a000`）。符号归属上：`main.c` 定义了 `rec_idx`（`main.o` 中按复习课统一口径答 **`COMMON`** 伪节，链接进可执行文件后落入可读可写数据段的 `.bss`）、`rec_num`（`.rodata`，属只读代码段）和 `main`（`.text`，属只读代码段），`sort.c` 定义了 `sort`（`.text`，属只读代码段）。若按**样卷八**把 `rec_idx` 改为 `main` 内局部数组，非静态定义时它不进符号表、存于用户栈区的 `main` 栈帧中；加 `static` 后变为 `main.o` 的本地符号，仍驻于可执行文件的可读可写数据段。
:::

### 2. 可执行文件是如何加载并启动的？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.222–225</b><span class="depth"><span class="tq">师言：“5.7.1 加载过程重点看看，5.7.2 执行周期末尾查中断心里要清楚”</span><span class="ts">（思源 04:17–04:51）</span></span></p>

当你在终端敲下 `./test` 并回车，操作系统按如下链条把磁盘文件变成活进程（课件 P99，教材 5.7.1（纸书 P.222））：

1. **Shell 调用 `fork()`** 创建一个子进程；
2. **子进程调用 `execve("./test", argv, envp)`** 陷入内核，触发内核**加载器（Loader）**；
3. **建立虚存映射（并非立刻暴力全盘拷贝）**：加载器读取 ELF 头和程序头表，把 `PT_LOAD` 段的虚拟地址区间登记到该进程的页表和虚拟内存区域链表（`vm_area_struct`）中，建立磁盘文件到虚拟地址空间的映射关系（按**请求调页**机制，真正访问到某一页触发缺页异常时才从磁盘读入物理主存）；
4. **移交控制权至 `_start`（不是直接跳 `main`）**：加载器把 `%eip` 设为 ELF 头的入口地址 `e_entry`（即启动代码符号 **`_start`**），接着依次执行运行库初始化 `__libc_init_first` → `_init` → `atexit` → 调用用户的 **`main(argc, argv, envp)`** → `main` 返回后调用 `_exit` 终止进程。

::: qa 2023 秋六.4 & 2021 秋四.(1) · 全局/静态变量与局部自动变量的“初始化时间点”有何不同？
- **全局变量与 `static` 局部变量**（如 `struct Record *st_head = ST;`、`static int *p = &n;`）：初始值在**编译/链接阶段**就已写入可执行文件的 `.data` 节（含重定位修补地址常量），在**程序加载（装入内存映像）时**直接随 `.data` 段就位完成初始化，**绝不是**在函数第一次执行时靠机器指令赋值的。（未初始化的 `.bss` 变量则在加载映射时由 OS 自动清零）
- **非静态局部变量**（如 `getbyte` 中的 `char b = 0xff;`）：初始值作为立即数编码在 `.text` 节的指令里（`movb $0xff, -0x9(%ebp)`），直到**运行时每次调用该函数并执行到对应赋值指令时**才写入栈帧。
:::

---

## 四、符号表与符号解析（含 `COMMON` 与 `-fcommon`）

<StageBench topic="elf" />

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.3.1–5.3.2（纸书 P.195–201）</span>
    <span>第 5 章课件 P33–49</span>
    <span>复习课件 P26</span>
  </dd>
</dl>

### 1. 符号的三大分类与“进不进 `.symtab`”判断秘诀

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.195–198</b><span class="depth"><span class="tq">师言：“只有函数名、全局变量、static 变量是符号；static 为 local，extern 为声明”</span><span class="ts">（录1221 45:06, 51:50）</span></span></p>

每个 `.o` 模块都有自己的符号表 `.symtab`（由 `Elf32_Sym` 结构体数组构成）。从模块 `m` 的视角看，符号表里只收录三类符号：

1. **全局符号（`GLOBAL`）**：本模块 `m` 定义且可供其他模块引用的符号——包括所有**非 `static` 的函数**和**非 `static` 的全局变量**。
2. **外部符号（`UND` / `extern`）**：本模块 `m` **引用了**但定义在其他模块的全局符号（例如 `swap.c` 里的 `extern int buf[];`，或 `main.c` 调用的 `swap()`、`printf()`）。
3. **本地符号（`LOCAL`）**：带 **`static`** 属性、只在本模块内可见的符号——包括 **`static` 函数**、**`static` 全局变量**以及**函数内部的 `static` 局部静态变量**（编译器会为同模块内不同函数中同名的静态局部变量加上后缀如 `count.1`、`count.2` 以免冲突）。

::: warn 考场解答填表题：哪四类标识符“绝不出现在 `.symtab` 中”？
1. **非静态局部变量（`auto`）**：如 `int i, temp, sum;` —— 它们在运行时由栈帧或寄存器动态管理，链接器完全不管。
2. **函数形参**：如 `int i_max(unsigned inval)` 中的形参 `inval` —— 同样属于运行时栈/寄存器参数，**就算和别的文件的全局变量同名，只要函数里没真正引用那个全局变量，它就不进本模块 `.symtab`。**（**2016 秋八**头号陷阱）
3. **`#define` 宏名**：如 `#define N 4` —— 早在第 1 步预处理阶段就被替换成常数 `4` 消失了，汇编器根本没见过 `N`。（**2014 秋九**经典考点）
4. **`typedef` 类型别名**以及**只声明却从未在模块中被使用过的 `extern` 声明**。
:::

### 2. `Elf32_Sym` 字段与三种伪节（`ABS` / `UND` / `COMMON`）

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.196–201</b><span class="depth"><span class="tq">师言：“我可以明确告诉你，未初始化全局变量原则上应该答放在 COMMON，不放 .bss”</span><span class="ts">（教超 26:32–27:08）</span></span></p>

::: exam [复习课统一阅卷口径 · 必看] 未初始化全局变量一律答 COMMON！
南大教超复习课明确统一考试口径：**未初始化全局变量所在节原则上答 `COMMON`，不要答 `.bss`！** 同时牢记：① 普通局部变量不是符号，**哪个节都不在**；② **符号解析不看类型**，甚至函数名与全局变量名撞名也视为同一个符号；③ 地址以 `0x08048...` 开头的数据可能是 `const` 只读全局变量。[查看十大阅卷口径 →](/study/audio-review#grading-rules)
:::

符号表表项包含：`st_name`（名在 `.strtab` 偏移）、`st_value`（`.o` 中是节内偏移，可执行文件中是最终虚拟地址）、`st_size`（所占字节数）、`st_info`（高 4 位绑定 `LOCAL/GLOBAL/WEAK`，低 4 位类型 `OBJECT/FUNC/SECTION/NOTYPE`）和 `st_shndx`（所在节在节头表中的索引）。有三个特殊<strong>伪节（Pseudosection）</strong>在节头表里并不存在，只通过特殊 `st_shndx` 标记：

- **`ABS`**：不该被重定位的绝对符号；
- **`UND`（`UNDEF`）**：未定义符号，即本模块引用但在其他模块定义的外部符号；
- **`COMMON`**：**未初始化的全局变量**（传统 `-fcommon` 模式下）。因为编译器此时还不知道别的模块里有没有同名的强定义，所以先不把它放进 `.bss`，而是标为 `COMMON` 符号留给链接器裁决；此时 **`st_value` 存的是对齐要求，而 `st_size` 存的是最小长度**。

::: warn 细节口径辨析：`int val = 0;` 在 `.bss` 还是 `.data`？
- **现代 GCC 与 教材 5.3.2（纸书 P.199–201）、课件 P18 标准口径**：为省磁盘空间，**显式初始化为 `0` 的全局/静态变量（如 `int val = 0;`）归入 `.bss` 节**，且因为带有显式初始化，它属于**强符号**（不同于未初始化的 `COMMON` 符号）。
- **历年旧卷/旧题口径提醒**：在 **2014 秋九** 和 第 5 章习题 3 的参考答案中，出题人按“已显式赋初值就放 `.data`”的简化口径把 `int val = 0;` 写成了 `.data`；而在同份作业习题 4 里又把 `static int count = 0;` 写成了 `.bss`。考试作答时记住：**未初始化的 `static` 变量一定在 `.bss`；未初始化的全局变量在 `.o` 中是 `COMMON` 伪节（合并进可执行文件后落入 `.bss`）；显式 `= 0` 按新教材与 GCC 实测归 `.bss`（且为强符号），必要时括号注明即可。**
:::

### 3. 多重定义全局符号的 5 条解析规则与 `-fcommon`

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.199–201</b><span class="depth"><span class="tq">师言：“重点考强符号 vs COMMON”“符号解析不看类型，甚至不看你是函数还是变量”</span><span class="ts">（教超 01:57 / 录1221 52:49）</span></span></p>

当多个 `.o` 文件里出现同名的全局符号时，链接器按 **强符号**（函数、`.data` 中非零初始化全局变量、`.bss` 中显式初始化为 `0` 的全局变量）、**`COMMON` 符号**（未初始化全局变量）和 **弱符号**（`__attribute__((weak))`）区分优先级，严格执行 教材 5.3.2（纸书 P.199–201） 的 **5 条规则**：

| 规则编号 | 多重定义组合 | 链接器处理结果 |
| --- | --- | --- |
| **规则 1** | 2 个及以上**强符号**同名 | **直接报链接错误**（`multiple definition`） |
| **规则 2** | 1 个**强符号** + 若干 `COMMON` 或弱符号 | **不报错，以强符号为准**（所有模块对该符号的引用都绑到强符号地址与大小上） |
| **规则 3** | `COMMON` 符号 + `__attribute__((weak))` 弱符号 | **以 `COMMON` 符号为准** |
| **规则 4** | 多个同名 **`COMMON` 符号** | **以其中占空间最大（`st_size` 最大）的为准**（因为符号表不记类型只记长度，取最大能保证装得下所有模块声明的尺寸） |
| **规则 5** | 开启编译选项 **`-fno-common`** | 不再产生 `COMMON` 符号，所有未初始化全局变量直接进 `.bss` 当作**强符号**处理——一旦多文件重名立刻触发规则 1 报错。 |

> **工程与版本注记**：GCC 10 之前默认采用 **`-fcommon`**（因此才会产生下面讲的 2023 真题与跨类型踩内存现象）；从 GCC 10 起已将 **`-fno-common`** 设为默认。ICS 考试分析 C 语言多文件重名（如 2023 秋二.1）时，默认按传统的 `-fcommon` 规则考查；养成良好习惯应做到：**全局变量尽量加 `static`，必须跨文件共享的只在一处定义并初始化、其余文件用 `extern` 声明，编译加 `-fno-common` 或 `-Werror`**。

::: exam 2023 秋二.1 & 教材踩内存经典案例 · 为什么同名不同类型不报错还会踩坏邻居？
1. **2023 秋二.1**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋第 3 页</a>）：
   - `main.c`：`float ar[0x100000] = { 1.0 };` → 已初始化全局变量，在 `main.o` 的 **`.data` 节**，是**强符号**（占 $2^{20} \times 4 = 4\text{ MB}$）；
   - `test.c`：`struct R ar[1024][1024];` → 未初始化全局变量，在 `test.o` 的 **`COMMON` 伪节**，是 **COMMON（弱）符号**；
   - 根据**规则 2**，强符号胜出，不报链接错误。可执行文件 `test` 中 `ar` 位于**可读可写数据段（`.data`）**，共占 **4 MB（`0x400000` B）**。当 2023 秋三.2 把 `struct R` 成员改为两个 `int` 后，`test()` 按 8 MB 往只分配了 4 MB 的 `ar` 里狂写，立刻越界触发 `Segmentation fault`。
2. **教材 5.3.2 跨类型覆盖相邻变量**（课件 P46–47）：
   - `main.c`：`int d = 100; int x = 200;`（均在 `.data` 紧邻存放，各占 4B）；
   - `p1.c`：`double d; void p1() { d = 1.0; }`（`d` 是 `COMMON` 符号，被强符号 `int d` 吃掉，链接后 `p1.c` 的 `d` 指向 `main.c` 只有 4B 的 `&d`）。
   - 执行 `p1()` 时，汇编指令 `fstpl &d` 按 8 字节 `double` 写入 `1.0` 的机器数 `0x3ff00000_00000000`（小端）：低 4B `0x00000000` 覆盖了 `d`，**高 4B `0x3ff00000`（$= 1072693248$）直接越界覆盖了紧挨在后面的 `x`**。程序零警告打印出诡异的 `d=0, x=1072693248`。
:::

### 4. 真题符号表填表对照（2014 秋九 & 2016 秋八）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.195–201</b><span class="depth">历年高频 · 练熟逐符号填表（模块/大小/节）与跨类型同名踩内存</span></p>

- **2014 秋九**（`test.c`：`extern int a[]; #define N 4; int val=0; int sum(){ int i; for(i=0;i<N;i++) val+=a[i]; return val; }`）：
  - `a`：在 `test.o` 符号表中，定义于 `main.o`，**外部**符号（`UND`）；
  - `val`：在，定义于 `test.o`，**全局**符号（原卷答案写 `.data`，现代 GCC 实测 `.bss`）；
  - `sum`：在，定义于 `test.o`，**全局**符号，`.text` 节；
  - `i`：**不在**（非静态局部变量）；`N`：**不在**（宏在预处理阶段已被替换）。
- **2016 秋八**（`main.c` 定义全局变量 `int inval;`；`test.c` 定义 `ret_type i_max(unsigned inval) { ret_type sum, tmp; ... }`）：
  - `i_max`：在 `test.o` 符号表中，定义于 `test.o`，**全局**符号，`.text` 节；
  - `inval`：**不在** `test.o` 符号表中。（`i_max` 里的 `inval` 是**形参**，把同名全局变量遮蔽了，`test.c` 根本没有引用 `main.c` 的全局 `inval`）
  - `sum`：**不在**（非静态局部变量）。

---

## 五、静态库（`.a`）与命令行链接顺序算法

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.3.3（纸书 P.202–204）</span>
    <span>第 5 章课件 P51–59</span>
    <span>第 5 章习题 9</span>
  </dd>
</dl>

把一组相关 `.o` 文件用归档器 `ar rcs mylib.a myproc1.o myproc2.o` 打包，就得到**静态库（Archive，`.a`）**。标准 C 库 `libc.a` 是默认静态库，GCC 链接时会自动附在命令行最末端。

### 链接器单趟扫描算法（`E`、`U`、`D` 三集合）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.202–204</b><span class="depth">课件重点 · 命令行调用者在前、静态库在后，循环依赖须重复库名</span></p>

链接器维护三个集合，按命令行参数**严格从左到右扫描一遍**：
- **`E`**：最终将被合并进可执行文件的 `.o` 模块集合；
- **`U`**：当前**尚未解析**的外部引用符号集合；
- **`D`**：当前 `E` 中已**定义**的符号集合。

扫描每个命令行输入文件 `f` 时的动作截然不同：
1. **若 `f` 是 `.o` 目标文件**：**无条件把 `f` 加入 `E`**；把 `f` 定义的符号加入 `D`（并从 `U` 中消去）；把 `f` 引用但不在 `D` 中的符号加入 `U`。
2. **若 `f` 是 `.a` 静态库文件**：链接器**绝不会**把库里所有 `.o` 全拉进来，而是拿当前 **`U`** 里的未解析符号去匹配 `.a` 里的每个成员 `.o`——只有定义了 `U` 中某个符号的成员 `m.o` 才会被拷贝加入 `E`（并随之更新 `U` 和 `D`），接着在同一个 `.a` 内反复迭代直到 `U`、`D` 不再变化；**其余没被 `U` 命中过的成员 `.o` 直接丢弃**。
3. **扫描结束判定**：若所有文件扫完后 `U` 仍非空，链接器报错终止（`undefined reference to ...`）。

::: prin 静态库命令行排序两条铁律
1. **调用者永远放在前面，被调用的静态库放在后面**。如果写反成 `gcc -static libmine.a libtest.o`，扫描 `libmine.a` 时 `U` 还是空的，库里一个模块都不会被选中；后面扫到 `libtest.o` 才把 `libfun` 放进 `U`，此时链接器**绝不回头重新扫描前面的库**，立刻报 `undefined reference`。
2. **静态库之间有依赖 `A → B` 时，`A` 必须在 `B` 之前；若存在互相循环依赖 `A ↔ B`，则必须在命令行中重复出现库名。**
   - 例（第 5 章习题 9）：
     - `p.o → libx.a → liby.a → p.o`：因为 `p.o` 是 `.o` 文件，扫描第一个 `p.o` 时其定义已进 `D`。等扫到 `liby.a` 引用 `p.o` 中的符号时，已在 `D` 中直接解析。（注：若教材参考答案保守写 `p.o libx.a liby.a p.o`，需留意实际工程里重复放同一 `.o` 会触发强符号重定义错误，而只写 `gcc -static -o p p.o libx.a liby.a` 反而完全合法——因为 `.o` 里的符号早已全部载入 `D`；**只有静态库 `.a` 才可能因为前期未选中成员而需要重复。**）
     - `p.o → libx.a → liby.a` 且 `liby.a → libx.a`：最短合法命令为 **`gcc -static -o p p.o libx.a liby.a libx.a`**；
     - `p.o → libx.a → liby.a → libz.a` 且 `liby.a → libx.a → libz.a`：最短合法命令为 **`gcc -static -o p p.o libx.a liby.a libx.a libz.a`**。
:::

---

## 六、本节速记与自测 {#practice}

::::: recap

::: card ELF 双视图与 `.bss`
链接视图用**节头表**（`.o` 必有），执行视图用**程序头表**（可执行文件必有）。`.rodata` 归只读代码段（`0x08048000` 起）；`.data` + `.bss` 归可读可写数据段（按 4KB 对齐），`.bss` 不占磁盘文件（造成 `MemSiz > FileSiz`）。
:::

::: card 符号表与四不进
`.symtab` 收录 `GLOBAL`、`UND` 和 `LOCAL`（含 `static` 局部变量）。**绝不进符号表**：非静态局部变量、函数形参、`#define` 宏、`typedef` 类型别名。
:::

::: card 强弱与 COMMON/-fcommon
强符号（函数、`.data`、显式 `=0`）不可重名；1 强 + 多 `COMMON`/弱 → 选强；`COMMON` + 弱 → 选 `COMMON`；多 `COMMON` → 选**空间最大**者；`-fno-common` 把未初始化全局变量当强符号报错。
:::

::: card 加载与静态库 E/U/D
`execve` 按程序头表建映射、跳 `e_entry`（`_start` → `main`）。静态库按需拉取命中 `U` 的 `.o`，命令行遵循**调用者在前、库在后**，库间循环依赖需**重复库名**。
:::

:::::

### 自测练习

**自测 1（多文件符号表填表，改编自 第 5 章习题 4）**
`main.c` 定义了 `int buf[2] = {1, 2};` 并调用 `swap()`；`swap.c` 如下：
```c
#define STEP 1
extern int buf[];
int *bufp0 = &buf[0];
static int *bufp1;

static void incr(int buf) {
    static int count = 0;
    count += buf + STEP;
}

void swap() {
    int temp;
    incr(1);
    bufp1 = &buf[1];
    temp = *bufp0; *bufp0 = *bufp1; *bufp1 = temp;
}
```
请判断标识符 `buf`、`bufp0`、`bufp1`、`incr`、`count`、`swap`、`temp`、`STEP` 是否出现在 `swap.o` 的 `.symtab` 中，若是，写出其定义模块、符号类型（全局/外部/本地）与在 `swap.o` 中的节。

::: details 点击查看逐步解答
| 标识符 | 在 `swap.o` 的 `.symtab` 中？ | 定义模块 | 符号类型 | 所在节（`swap.o`） |
| --- | --- | --- | --- | --- |
| `buf` | **是**（`swap()` 与 `bufp0` 引用了全局 `buf`） | `main.o` | 外部（`UND`） | `UND`（定义在 `main.o` 的 `.data`） |
| `bufp0` | **是** | `swap.o` | 全局（`GLOBAL`） | `.data` |
| `bufp1` | **是**（`static` 全局未初始化） | `swap.o` | 本地（`LOCAL`） | `.bss`（注意：带 `static` 进 `.bss`，**不进 `COMMON`**） |
| `incr` | **是** | `swap.o` | 本地（`LOCAL`） | `.text` |
| `count` | **是**（`static` 局部变量，仍入符号表） | `swap.o` | 本地（`LOCAL`） | `.bss` |
| `swap` | **是** | `swap.o` | 全局（`GLOBAL`） | `.text` |
| `temp` | **否**（非静态 `auto` 局部变量） | — | — | — |
| `STEP` | **否**（`#define` 宏，预处理阶段已替换） | — | — | — |

> **小陷阱**：`incr(int buf)` 中的形参 `buf` 虽然遮蔽了全局 `buf`，但本文件其他位置（`bufp0 = &buf[0]`、`bufp1 = &buf[1]`）仍引用了外部的 `buf`，所以 `buf` 依然作为外部符号出现在 `swap.o` 的符号表中。
:::

**自测 2（强符号与 COMMON 跨类型踩内存，改编自 第 5 章习题 5）**
在 IA-32/Linux（`-fcommon` 模式）下有两个源文件：
```c
/* main.c */                        /* proc1.c */
#include <stdio.h>                  double x;
unsigned x = 257;                   void proc1() {
short y = 1, z = 2;                     x = -1.5;
void proc1(void);                   }
int main() {
    proc1();
    printf("x=%u, z=%d\n", x, z);
    return 0;
}
```
1. 链接是否报错？`x`、`y`、`z` 分配在哪个节？
2. 执行 `proc1()` 后屏幕打印的 `x` 和 `z` 分别是多少？（提示：`-1.5` 的 IEEE 754 `double` 编码为 `0xbff80000_00000000`）
3. 如何在不改变量名和类型的前提下彻底修复 `proc1.c`？

::: details 点击查看逐步解答
1. **不报错**。`main.c` 中 `x, y, z` 均带非零初值，全为 `.data` 节强符号；`proc1.c` 中 `double x;` 未初始化，是 `COMMON` 符号。根据规则 2，以 `main.c` 中的 4 字节强符号 `x` 为准。`.data` 节连续排布：`&x`（4B，`+0..+3`）→ `&y`（2B，`+4..+5`）→ `&z`（2B，`+6..+7`）。
2. 执行 `proc1()` 时，按 8 字节 `double` 往 `&x` 起始的 8 字节按小端序写入 `0xbff80000_00000000`：
   - `+0..+3`（`x`）：`00 00 00 00` $\Rightarrow$ **`x = 0`**；
   - `+4..+5`（`y`）：`00 00`；
   - `+6..+7`（`z`）：`f8 bf` $\Rightarrow$ 小端拼回 16 位有符号 `short` 为 **`0xbff8`**。
   - 计算 `0xbff8` 的十进制补码真值：取反加一得 `0x4008` $= 16384 + 8 = 16392$，故 **`z = -16392`**。
   - 屏幕输出：`x=0, z=-16392`。
3. **修复方法**：在 `proc1.c` 中将第 1 行改为 **`static double x;`**，使其成为 `proc1.o` 的本地符号（放进 `proc1.o` 自己的 `.bss`），不再与 `main.c` 的全局 `x` 发生符号合并。
:::

**自测 3（静态库循环依赖的最短命令行）**
设依赖关系为：`main.o → libA.a`，`libA.a → libB.a`，`libB.a → libC.a`，且 `libC.a → libA.a`。在不使用 `--start-group` 选项的情况下，写出能够成功静态链接的**最短** `gcc -static` 命令行，并追踪三集合 `U` 的变化说明原因。

::: details 点击查看逐步解答
最短命令行：
```bash
gcc -static -o app main.o libA.a libB.a libC.a libA.a
```
**逐步验证**：
1. 扫 `main.o`：`U` 加入对 `libA` 的引用；
2. 扫第 1 个 `libA.a`：拉取对应模块解析该引用，同时把对 `libB` 的引用加入 `U`；
3. 扫 `libB.a`：拉取模块解析对 `libB` 的引用，把对 `libC` 的引用加入 `U`；
4. 扫 `libC.a`：拉取模块解析对 `libC` 的引用，把对 `libA` 的新引用加入 `U`（如果该符号恰好未在第 2 步拉进 `E`）；
5. 扫第 2 个 `libA.a`：拉取剩余所需模块解析 `U`（若该模块又依赖 `libB`/`libC` 中尚未拉入的符号，则需继续补写；在仅单向回指且不再触发新下游依赖的最简情形下，到第二个 `libA.a` 时 `U` 已清空）。
:::

**自测 4（程序头表与加载机制）**
判断正误并说明理由：
1. 可执行文件通过 `execve()` 加载启动时，内核加载器会立即把整个可执行文件的所有代码和数据字节一次性全部读入物理内存，然后将 `EIP` 指向 `main` 函数入口。
2. 删除可执行文件中的 `.symtab` 节和节头表后，程序将无法运行。

::: details 点击查看逐步解答
1. **错误（两处错）**：① 加载器按程序头表建立虚拟地址空间与磁盘文件的映射（请求调页），并不是一开始就把整个文件全拷进物理主存；② `EIP` 首先指向的是 ELF 头中的 `e_entry`（即启动代码 `_start`），由 `_start` 完成运行库初始化后再调用 `main`。
2. **错误**：操作系统装载运行可执行文件只依赖 **ELF 头**和**程序头表（Program Header Table）**，无需节头表和 `.symtab`（`strip` 工具正是利用这一点减小发布体积，仅失去调试符号）。
:::

> **纸上练习**：完成教材第 5 章第 3、4、5、6(3)、8、9 题，对照 第 5 章作业答案 核对每个细节。

<Finish id="elf" />
