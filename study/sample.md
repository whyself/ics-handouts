# 官方样卷深练：bubsort 综合题

<div class="lec-kicker">真题深练　·　官方样卷（bubsort）　·　全卷 100 分（另含 10 分附加）</div>

<dl class="sources chapter-sources">
  <dt>资料</dt>
  <dd>
    <span><a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">学长全解 第 16 章（P284–292）</a></span>
    <span>配套教材（纸书第 1 版 P.1–423）</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">官方样卷与答案（P1–4）</a></span>
  </dd>
  <dt class="ex-high">考情</dt>
  <dd class="ex-line high-line"><span class="tq">师言：“样卷难度属于偏低 / 中等偏低，近几年真题会再稍微绕一些”</span><span class="ts">（录1221 12:30, 1:30:00）</span>，且<span class="tq">师言：“几乎没考第 8 章，实际期末一定会考细”</span><span class="ts">（教超 33:56）</span>；但三、六、七、八、九、十题仍是全卷母题骨架。</dd>
  <dt class="ex-skip">提示</dt>
  <dd class="ex-line muted">第七题 rec_idx 按师言统一口径答 <b>COMMON</b>（<span class="ts">教超 26:32</span>）；各题下方仅标无剧透纸书页码，方便模拟开卷翻书。</dd>
</dl>

<PaperPad id="sample" />

这份官方样卷以一个双文件冒泡排序索引程序 `bubsort`（`main.c` + `sort.c`）贯穿全书主线：从汇编读码、Cache 划分与容量、单条指令的完整访存链路，一直打通到结构体对齐、PC 相对寻址与大小端、函数栈帧、ELF 节/段与符号、局部数组改造、Cache 冲突替换命中率以及 `fread` 系统调用。

::: prin 考前自测用法（防泄题）
1. 建议严格计时 **90–120 分钟**，先仅看题干、代码和十道题，在纸上完整写下每一小问的计算步骤、栈帧图和文字论述。
2. 所有解答与易错复盘均已放入折叠块，**写完一题再展开校对一题**，切忌先看答案再倒推。
3. 样卷中有若干**相互独立的题目假定**（尤其是第三题与第九题对输入数据的不同前提），审题时务必逐句划出条件。
:::

## 全卷结构与分值分布

| 题号 | 考查核心模块 | 分值 | 对应讲义 | 原卷位置 |
|---|---|---:|---|---|
| 一 | 汇编读码与 C 语句对应 | 4 分 | [条件码与控制流](/study/flow) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2</a> |
| 二 | Cache 地址划分与总容量位数 | 7 分 | [Cache 映射与命中率](/study/cache) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2</a> |
| 三 | 寻址、取指/读数全链路与地址转换 | 25 分（+10 附加） | [分段、分页与 TLB](/study/vm)、[从取指到写回](/study/walk) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2</a> |
| 四 | 结构体大小与边界对齐 | 4 分 | [数组、结构体与对齐](/study/layout) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2–3</a> |
| 五 | PC 相对寻址、小端序与补码偏移 | 7 分 | [寄存器与寻址](/study/asm)、[二进制、补码与类型](/study/bits) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a> |
| 六 | IA-32 函数栈帧绘制 | 6 分 | [函数调用与栈帧](/study/stack) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a> |
| 七 | 虚拟地址、ELF 节/段与符号定义 | 10 分 | [ELF、符号与加载](/study/elf) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a> |
| 八 | 局部数组传参改造与存储期区分 | 10 分 | [函数调用与栈帧](/study/stack)、[ELF、符号与加载](/study/elf) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a> |
| 九 | Cache 组映射、冲突替换、栈帧范围与命中率 | 17 分 | [Cache 映射与命中率](/study/cache)、[函数调用与栈帧](/study/stack) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P4</a> |
| 十 | 陷入内核与 `fread` 系统调用全过程 | 10 分 | [文件与系统调用](/study/io)、[进程、异常与中断](/study/exception) | <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P4</a> |

---

## 公共背景：源码、完整反汇编与系统参数

某生写了一个 C 语言程序，用于对一个数据索引文件按关键字进行排序。该程序有两个源文件：`main.c` 和 `sort.c`，源码见下方代码块（注：取消了写文件部分）。

假设在 IA-32/Linux 平台上用 GCC 编译驱动程序处理，`main.c` 和 `sort.c` 的可重定位目标文件名分别是 `main.o` 和 `sort.o`，生成的可执行文件名为 `bubsort`。使用 `objdump -d sort`（注：由反汇编中已重定位的虚拟地址 `0x08048530`、`0x0804a060` 可知，实际是对可执行文件 `bubsort` 反汇编，原卷写 `sort` 系笔误）得到反汇编部分结果如下。

为便于逐行核对字节与地址，下面补全**文字版源码**、**原卷第 2 页第 40–48 行反汇编**以及**系统体系结构参数**：

```c
/* main.c */
#include <stdio.h>
#include <stdlib.h>

typedef struct record {
    ......
} RECORD;

typedef struct index {
    unsigned char key;
    RECORD *pdata;
} INDEX;

extern void sort();
INDEX rec_idx[256];
const int rec_num = 256;

void main(int argc, char *argv[])
{
    FILE *fp = fopen(argv[1], "rb");
    if (fp) {
        fread(rec_idx, sizeof(INDEX), rec_num, fp);
        fclose(fp);
    } else exit(1);
    sort();
}
```

```c
/* sort.c: bubble sort */
extern INDEX rec_idx[];
extern const int rec_num;

void sort()
{
    int i, swapped;
    INDEX temp;
    do {
        swapped = 0;
        for (i = 0; i < rec_num - 1; i++)
            if (rec_idx[i].key > rec_idx[i + 1].key) {
                temp.key = rec_idx[i].key;
                temp.pdata = rec_idx[i].pdata;
                rec_idx[i].key = rec_idx[i + 1].key;
                rec_idx[i].pdata = rec_idx[i + 1].pdata;
                rec_idx[i + 1].key = temp.key;
                rec_idx[i + 1].pdata = temp.pdata;
                swapped = 1;
            }
    } while (swapped);
}
```

```text
/* 第 1 页：第 0–39 行反汇编 */
0  08048530 <sort>:
1  8048530: 55                      push   %ebp
2  8048531: 89 e5                   mov    %esp,%ebp
3  8048533: 83 ec 10                sub    $0x10,%esp
4  8048536: c7 45 f8 00 00 00 00    movl   $0x0,-0x8(%ebp)
5  804853d: c7 45 fc 00 00 00 00    movl   $0x0,-0x4(%ebp)
6  8048544: e9 93 00 00 00          jmp    80485dc <sort+0xac>
7  8048549: 8b 45 fc                mov    -0x4(%ebp),%eax
8  804854c: 0f b6 14 c5 60 a0 04 08 movzbl 0x804a060(,%eax,8),%edx
9  8048554: 8b 45 fc                mov    -0x4(%ebp),%eax
10 8048557: 83 c0 01                add    $0x1,%eax
11 804855a: 0f b6 04 c5 60 a0 04 08 movzbl 0x804a060(,%eax,8),%eax
12 8048562: 38 c2                   cmp    %al,%dl
13 8048564: 76 72                   jbe    80485d8 <sort+0xa8>
14 8048566: 8b 45 fc                mov    -0x4(%ebp),%eax
15 8048569: 0f b6 04 c5 60 a0 04 08 movzbl 0x804a060(,%eax,8),%eax
16 8048571: 88 45 f0                mov    %al,-0x10(%ebp)
17 8048574: 8b 45 fc                mov    -0x4(%ebp),%eax
18 8048577: 8b 04 c5 64 a0 04 08    mov    0x804a064(,%eax,8),%eax
19 804857e: 89 45 f4                mov    %eax,-0xc(%ebp)
   ………      ………………                    …………………………
38 80485d1: c7 45 f8 01 00 00 00    movl   $0x1,-0x8(%ebp)
39 80485d8: 83 45 fc 01             addl   $0x1,-0x4(%ebp)

/* 第 2 页补全：第 40–48 行反汇编 */
40 80485dc: a1 80 86 04 08          mov    0x8048680,%eax
41 80485e1: 83 e8 01                sub    $0x1,%eax
42 80485e4: 3b 45 fc                cmp    -0x4(%ebp),%eax
43 80485e7: 0f 8f 5c ff ff ff       jg     8048549 <sort+0x19>
44 80485ed: 83 7d f8 00             cmpl   $0x0,-0x8(%ebp)
45 80485f1: 0f 85 3f ff ff ff       jne    8048536 <sort+0x6>
46 80485f7: 90                      nop
47 80485f8: c9                      leave
48 80485f9: c3                      ret
```

::: def [系统参数] 第 2 页题干约束条件
- **体系结构与分页**：IA-32 平台（小端方式，按字节编址），页大小为 **4 KB**（4096 B），主存地址位数为 **32 位**。
- **Cache 组织**：代码 Cache 和数据 Cache 各自独立，数据区大小皆为 **8 KB**，均采用 **2 路组相联**映射、**LRU** 替换算法和<strong>直写（Write Through）</strong>策略，主存块大小为 **64 B**。
- **运行环境**：系统中**没有其他用户进程**在执行。
:::

---

## 一、指令功能与源码对应（4 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.105–110, 143–150</b><span class="depth">教材 3.3.4、4.2（控制流指令与选择/循环语句）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2</a>）：第 7~13 行指令实现什么功能？对应 `sort.c` 中哪条语句？第 40~41 行指令实现什么功能？（4 分）

::: details 展开逐步解答（4 分）
**参考结论与分值**
1. **第 7~13 行（3 分）**：实现对 `rec_idx[i].key` 和 `rec_idx[i+1].key` 进行无符号比较（若不大于则跳过交换体），对应 `sort.c` 中的语句：`if (rec_idx[i].key > rec_idx[i+1].key) { ... }`。
2. **第 40~41 行（1 分）**：实现 `rec_num - 1` 的计算，结果存放在 `%eax` 寄存器中。

**逐步推导（为什么要这样读）**
先通过第 4、5、38、39 行确认两个局部变量的栈槽：
- 第 4 行 `movl $0x0,-0x8(%ebp)`、第 38 行 `movl $0x1,-0x8(%ebp)`、第 44 行 `cmpl $0x0,-0x8(%ebp)` → `-0x8(%ebp)` 是 `swapped`。
- 第 5 行 `movl $0x0,-0x4(%ebp)`、第 39 行 `addl $0x1,-0x4(%ebp)` → `-0x4(%ebp)` 是循环变量 `i`。

再逐条拆解第 7~13 行：
- 第 7 行 `mov -0x4(%ebp),%eax`：取 `i` 送入 `%eax`。
- 第 8 行 `movzbl 0x804a060(,%eax,8),%edx`：从 `rec_idx` 首址 `0x804a060` 偏移 `8*i` 处读取 1 字节无符号数 `rec_idx[i].key`，零扩展到 `%edx`（低 8 位在 `%dl`）。
- 第 9~11 行：再取 `i` 加 1 得 `i+1`，从 `0x804a060 + 8*(i+1)` 读取 1 字节 `rec_idx[i+1].key`，零扩展到 `%eax`（低 8 位在 `%al`）。
- 第 12 行 `cmp %al,%dl`：AT&T 语法下是**目的减源**，即计算 `%dl - %al` = `rec_idx[i].key - rec_idx[i+1].key`。
- 第 13 行 `jbe 80485d8`：`jbe` 是**无符号小于等于**跳转（因为 `key` 类型是 `unsigned char`）。当 `rec_idx[i].key <= rec_idx[i+1].key` 时跳过第 14~38 行的交换体，直接跳到第 39 行执行 `i++`；否则顺次进入交换体。这正是 `if (rec_idx[i].key > rec_idx[i+1].key) { ... }` 的反条件跳转翻译。

再看第 40~41 行：
- 第 40 行 `mov 0x8048680,%eax`：直接寻址读取只读全局常量 `rec_num`（值为 256）到 `%eax`。
- 第 41 行 `sub $0x1,%eax`：`%eax = rec_num - 1`（供紧接着第 42 行 `cmp -0x4(%ebp),%eax` 计算 `(rec_num - 1) - i`，配合第 43 行 `jg` 判断是否继续 `for` 循环）。

关联阅读：[条件码与控制流](/study/flow) · 教材 4.2.1–4.2.2（纸书 P.143–150） · 第 4 章课件 P45–52。
:::

---

## 二、Cache 地址划分与总容量（7 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.254–261, 264–266</b><span class="depth">教材 6.4.2、6.4.4（Cache 映射与写策略）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2</a>）：访问 Cache 时主存地址应如何划分？代码 Cache 的总容量为多少位？（7 分）

::: details 展开逐步解答（7 分）
**1. 主存地址划分（3 分）**
已知主存地址长度 **32 位**，主存块大小 **64 B**，Cache 数据区容量 **8 KB**，采用 **2 路组相联**：
- **块内地址（Block Offset）**：$\log_2(64) = 6$ 位（bit 5~0）。
- **Cache 总行数**：$\dfrac{8\text{ KB}}{64\text{ B}} = \dfrac{8192}{64} = 128$ 行。
- **Cache 组数与组索引（Set Index）**：2 路组相联，故组数为 $\dfrac{128}{2} = 64 = 2^6$ 组 → 组号（组索引）占 **6 位**（bit 11~6）。
- **标记（Tag）**：剩余高位 $32 - 6 - 6 = 20$ 位（bit 31~12）。

```text
31                 12 11         6 5          0
+--------------------+------------+------------+
|    标记 Tag (20b)  | 组索引(6b) | 块内地址(6b)|
+--------------------+------------+------------+
```

**2. 代码 Cache 的总容量位数（4 分，注意两种 LRU 计数口径）**
先检查每行需要哪些状态位：
- **有效位（Valid）**：必须有，每行 **1 位**。
- **修改位 / 脏位（Dirty）**：**不需要（0 位）**。原因有二：一是题干明确采用<strong>直写（Write Through）</strong>策略（写操作直接同步到主存，不存在脏块）；二是此处算的是**代码 Cache**，只读不写，本身也无需脏位。
- **数据区**：每行 $64\text{ B} = 64 \times 8 = 512$ 位。
- **LRU 替换位（两种官方均认可的口径）**：
  - **口径 A（每行 1 位 LRU，教材常规公式）**：2 路组相联按 $\log_2(2) = 1$ 位/行计算，每行共 $1(\text{有效}) + 1(\text{LRU}) + 20(\text{标记}) + 512(\text{数据}) = 534$ 位：
    $$\text{总容量} = 128 \times (1 + 1 + 20 + 64 \times 8) = 128 \times 534 = \mathbf{68\,352\text{ 位}}$$
  - **口径 B（每组共享 1 位 LRU，官方答案括号内同样认可）**：因为每组只有 2 路，只需 1 位即可记录“哪一路最近被访问过”，64 组共需 64 位 LRU，其余每行 $1 + 20 + 512 = 533$ 位：
    $$\text{总容量} = 64 \times 1 + 128 \times (1 + 20 + 64 \times 8) = 64 + 68\,224 = \mathbf{68\,288\text{ 位}}$$

> **审题口径提醒**：若考试只写一种，优先写教材常规口径 `68,352` 位，并顺手括号补一句“若每组共享 1 位 LRU 则为 `68,288` 位”，可覆盖一切阅卷标准；同时切忌在直写或代码 Cache 中多加 1 位脏位。

关联阅读：[Cache 映射与命中率](/study/cache) · 教材 6.4.2–6.4.4（纸书 P.254–266） · 第 6 章课件 P84–95。
:::

---

## 三、第 18 行指令的寻址、取指判断与完整执行过程（25 分 + 10 分附加）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.89–92, 290–293, 295–301</b><span class="depth">教材 3.2.3、7.3、7.5（寻址方式与虚存/Cache 访存流程）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2</a>）：第 18 行指令的源操作数采用什么寻址方式？第一次执行该指令时，源操作数的有效地址为多少？读取该指令过程中是否发生 TLB 缺失和缺页？为什么？读取该指令过程中是否发生 Cache 缺失？为什么？用 300 字左右简述该指令的执行过程。（25 分，若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分）

::: details 展开逐步解答（25 分 + 10 分附加）
先抄出第 17~18 行反汇编方便核对地址边界：
```text
17  8048574: 8b 45 fc                mov    -0x4(%ebp),%eax
18  8048577: 8b 04 c5 64 a0 04 08    mov    0x804a064(,%eax,8),%eax
```

**1. 源操作数寻址方式（1 分）**
- 采用 **比例变址加位移量** 寻址方式（有效地址公式 $\text{EA} = R[\text{eax}] \times 8 + \text{0x0804a064}$）。

**2. 第一次执行该指令时源操作数的有效地址（2 分 · 假定说明）**
- **关键假定（与第九题独立）**：第 18 行位于 `if` 交换体内部。官方答案明确假定<strong>`rec_idx` 数组开头的两个元素满足 `if` 条件</strong>（即 `rec_idx[0].key > rec_idx[1].key`，在 `i = 0` 时就触发首次交换）。
- 此时第 17 行刚刚把 `i = 0` 读入 `%eax`，故 $R[\text{eax}] = 0$，源操作数有效地址为：
  $$\text{EA} = 0 \times 8 + \text{0x0804a064} = \mathbf{\text{0x0804a064}}$$
- **不要和第九题混淆**：第九题另设了“数组已升序”的前提，在该前提下根本不会执行到第 18 行；两题假设各自独立。

**3. 读取该指令过程（取指阶段）是否发生 TLB 缺失与缺页？（4 分）**
- **均不会发生**。
- **原因**：页大小为 4 KB（低 12 位为页内偏移，高 20 位为虚页号）。第 18 行指令地址为 `0x08048577`（占 `0x08048577 ~ 0x0804857d`），与其前面已执行过的指令（第 1~17 行，`0x08048530 ~ 0x08048576`）虚页号同为 **`0x08048`**，处于同一个页面中。执行到第 18 行时，该代码页早已装入主存，对应页表项也已被调入 TLB，且系统中没有其他用户进程竞争，不会被替换出去。

**4. 读取该指令过程（取指阶段）是否发生 Cache 缺失？（3 分）**
- **不会发生代码 Cache 缺失**。
- **原因**：主存块大小为 64 B（块边界为 `0x40` 的整数倍）。检查相邻地址所在的 64 B 主存块：
  - 第 17 行：`0x08048574 ~ 0x08048576`
  - 第 18 行：`0x08048577 ~ 0x0804857d`
  - 两者完整落入**同一个 64 B 主存块** `0x08048540 ~ 0x0804857f`（其低 12 位 `0x577 = 0101 0111 0111₂`，高 6 位组索引为 `010101₂ = 21`，即代码 Cache 第 21 组）。执行第 17 行（乃至更早的第 7 行 `0x08048549`）时，该主存块已经装入代码 Cache，因此取第 18 行指令必然命中。

**5. 指令完整执行过程：把“取指”与“读数”分开写清（15 分基础 + 10 分附加）**
高分秘诀：先写**取指与译码**（用代码地址 `0x08048577`），再写**算 EA 与读数**（用数据地址 `0x0804a064`），并把 IA-32 二级页表（CR3 → 10 位页目录索引 → 10 位页表索引 → 12 位页内偏移）和 Cache 拆分（20 位标记 / 6 位组索引 / 6 位块内偏移）代入具体数字。

> **标准高分范文（含 10 分 IA-32/Linux 具体地址转换加分，约 360 字）**
>
> 1. **取指与译码**：CPU 根据 `CS:EIP` 给出指令逻辑地址，在 IA-32/Linux 平坦段模型（段基址为 0）下得到 32 位线性（虚拟）地址 `0x08048577`。MMU 提取其高 20 位虚页号 `0x08048` 查指令 TLB 命中，取出 20 位物理页框号（PPN）与低 12 位页内偏移 `0x577` 拼接成 32 位物理地址；再将其分为 20 位标记、6 位组索引（`010101₂ = 21`，第 21 组）和 6 位块内偏移（`0x37 = 55`），查代码 Cache 第 21 组命中，取出 7 字节指令 `8b 04 c5 64 a0 04 08` 并译码。
> 2. **计算有效地址与数据地址转换**：按比例变址加位移量寻址算得源操作数有效地址 `EA = R[eax]*8 + 0x0804a064 = 0x0804a064`，经平坦数据段（DS 基址 0）形成 32 位线性地址 `0x0804a064`（二进制 `0000100000 0001001010 000001100100₂`）。MMU 用高 20 位虚页号 `0x0804a` 查询数据 TLB：若命中，直接取出 20 位页框号与低 12 位 `0x064` 串联成物理地址；若 TLB 缺失，则硬件依据 `CR3` 中的页目录基址遍历 IA-32 二级页表——先用高 10 位页目录索引 `0x020`（第 32 项）查得页表基址，再用中间 10 位页表索引 `0x04a`（第 74 项）找到对应页表项（PTE）。若 PTE 存在位 `P = 1`，则取出页框号装入 TLB 并拼出物理地址；若 `P = 0`，则触发 14 号缺页异常陷入内核调页，完成后重新执行本指令。
> 3. **读取数据与写回寄存器**：将 32 位物理地址拆分为 20 位标记、6 位组索引（`0x064` 高 6 位 `000001₂ = 1`，第 1 组）和 6 位块内偏移（`0x24 = 36`），查询数据 Cache 第 1 组：若命中，直接取出该 4 字节数据（`rec_idx[0].pdata`）送入 `EAX`；若缺失，则按物理地址从主存读出整个 64 B 主存块装入第 1 组（若 2 路已满则按 LRU 替换），置有效位为 1 并更新标记与 LRU 位，同时将所需 32 位数据送入 `EAX`，指令执行完成。

> **零基础小疑问：读数阶段 `0x0804a064` 实际上会缺失吗？**
> 在第 8 行刚刚读过 `rec_idx[0].key`（`0x0804a060`），与 `0x0804a064` 同页且同在 64 B 块 `0x0804a040 ~ 0x0804a07f` 中，所以实际跑到这里时数据 TLB 和数据 Cache 多半已命中。但题目问的是**指令执行过程（系统完整工作机制）**，必须像官方答案那样把“若 TLB 缺失→查页表→若缺页转内核”“若 Cache 缺失→调块更新标记/有效位”的完整分支都写出来，才能拿全 25+10 分。

关联阅读：[分段、分页与 TLB](/study/vm) · [从取指到写回](/study/walk) · 教材 7.3.2、7.5（纸书 P.292、295–301） · 第 7 章课件 P31–36、55–64。
:::

---

## 四、结构体长度与对齐（4 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.155–158, 160–163</b><span class="depth">教材 4.3.2、4.3.4（结构体分配与数据对齐）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P2–3</a>）：从反汇编代码中的哪条指令可看出 `INDEX` 的长度？`sizeof(INDEX)` 为多少？编译器如何确定 `INDEX` 所占字节数？（4 分）

::: details 展开逐步解答（4 分）
**1. 从哪条指令看出 & `sizeof(INDEX)`（2 分）**
- 从地址 **`804854c`**（第 8 行）、**`804855a`**（第 11 行）、**`8048569`**（第 15 行）或 **`8048577`**（第 18 行）处的指令均可看出，例如第 8 行 `movzbl 0x804a060(,%eax,8),%edx` 中的比例因子为 **`8`**（相邻两个数组元素的地址差为 8 B），因此 **`sizeof(INDEX) = 8`**。

**2. 编译器如何确定其字节数（2 分）**
回顾结构体定义：
```c
typedef struct index {
    unsigned char key;   /* 1 字节，按 1 字节对齐，偏移 0 */
    /* 编译器插入 3 字节填充（偏移 1~3） */
    RECORD *pdata;       /* IA-32 指针占 4 字节，按 4 字节边界对齐，偏移 4~7 */
} INDEX;
```
- IA-32/Linux 遵循**成员自然对齐**原则：`unsigned char` 占 1 B（1 B 对齐），指针 `RECORD *` 占 4 B（必须按 4 字节边界对齐，起始偏移须为 4 的倍数）。
- 编译器在 `key`（偏移 0）与 `pdata`（偏移 4）之间插入了 **3 字节空白填充**（也可由第 18 行 `0x804a064 - 0x804a060 = 4` 互相印证）。
- 结构体总大小为 `1 + 3 + 4 = 8` 字节，恰好是最大对齐量 4 的倍数，末尾无需额外填充，故 `sizeof(INDEX) = 8`。

关联阅读：[数组、结构体与对齐](/study/layout) · 教材 4.3.2、4.3.4（纸书 P.155–158、160–163） · 第 4 章课件 P66–79。
:::

---

## 五、转移寻址、大小端与补码偏移（7 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.43–47, 108–110</b><span class="depth">教材 2.5.2、3.3.4（字节序与转移指令）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a>）：43 行的 `jg` 指令采用的是什么寻址方式？为什么？从这条指令可以看出 IA-32 采用的是小端还是大端方式？为什么？该指令中偏移量的真值为多少？（7 分）

::: details 展开逐步解答（7 分）
摘出第 43~44 行反汇编：
```text
43  80485e7: 0f 8f 5c ff ff ff    jg     8048549 <sort+0x19>
44  80485ed: 83 7d f8 00          cmpl   $0x0,-0x8(%ebp)
```

**1. 寻址方式及原因（4 分）**
- 采用 **（PC）相对寻址** 方式（1 分）。
- **验证过程**（3 分）：转移目标地址为 `0x08048549`，当前指令占 6 字节（`0x80485e7 ~ 0x80485ec`），因此执行该指令时下一条指令地址 `PC = 0x080485ed`。计算两者之差：
  $$\text{目标地址} - \text{PC} = \text{0x08048549} - \text{0x080485ed} = \text{0x08048549} + \text{0xf7fb7a13} = \mathbf{\text{0xffffff5c}}$$
  指令后 4 字节机器码为 `5c ff ff ff`，按字节逆序正好是 `0xffffff5c`，完全符合相对寻址公式 **`转移目标地址 = PC + 偏移量`**。

**2. 大小端判断及原因（2 分）**
- IA-32 采用 **小端（Little-Endian）** 方式（1 分）。
- **原因**（1 分）：32 位偏移量 `0xffffff5c` 的**最低有效字节（LSB）`0x5c` 存放在低地址**（`0x80485e9`），最高有效字节（MSB）`0xff` 存放在高地址（`0x80485ec`）。

**3. 偏移量的真值（1 分）**
- `0xffffff5c` 最高位为 1，是 32 位补码负数；低 8 位 `0x5c = 0101 1100₂`，逐位取反加 1（或直接用 $256 - \text{0x5c} = 256 - 92 = 164$）：
  $$\text{真值} = -1010\,0100_2 = \mathbf{-164}$$
- 快速验算：`0x80485ed - 164 = 0x80485ed - 0xa4 = 0x8048549`，恰好等于转移目标地址。

关联阅读：[寄存器与寻址](/study/asm) · [二进制、补码与类型](/study/bits) · 教材 3.2.3、3.3.4（纸书 P.89–92、105–110）。
:::

---

## 六、绘制 `sort` 函数栈帧（6 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.122–125, 133–136</b><span class="depth">教材 4.1.1（图 4.1）、4.1.5（IA-32 过程调用与栈帧）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a>）：根据反汇编结果画出 `sort` 函数（过程）的栈帧，要求分别用 `EBP` 和 `ESP` 标示出 `sort` 函数的栈帧底部和顶部，并标出 `i`、`swapped` 和 `temp` 中各个成员变量的位置。（6 分）

::: details 展开逐步解答（6 分）
**定位每个局部变量的依据**
1. 第 1~2 行 `push %ebp; mov %esp,%ebp`：保存调用者 `main` 的旧 `EBP` 到 `0(%ebp)`（即 `ebp+0 ~ ebp+3`），确立帧底 `EBP`。
2. 第 3 行 `sub $0x10,%esp`：向低地址开辟 `0x10 = 16` 字节局部空间，确立帧顶 `ESP = EBP - 16`。
3. 第 5、7、39、42 行操作 `-0x4(%ebp)` → `int i` 位于 **`ebp-4 ~ ebp-1`**（4 B）。
4. 第 4、38、44 行操作 `-0x8(%ebp)` → `int swapped` 位于 **`ebp-8 ~ ebp-5`**（4 B）。
5. 第 16 行 `mov %al,-0x10(%ebp)` → `temp.key`（1 B）位于 **`ebp-16`**（最低字节 0）；其高地址相邻的 `ebp-15 ~ ebp-13`（字节 1~3）为结构体 `INDEX` 的 **3 字节对齐填充**。
6. 第 19 行 `mov %eax,-0xc(%ebp)` → `temp.pdata`（4 B）位于 **`ebp-12 ~ ebp-9`**。

```text
   高地址（栈底方向）
        +-------------------------------------------+
        |         EBP 在 main 中的旧值 (4 B)        |  <-- EBP (0)
        +-------------------------------------------+
        |                   i (4 B)                 |      -4
        +-------------------------------------------+
        |                swapped (4 B)              |      -8
        +-------------------------------------------+
        |              temp.pdata (4 B)             |      -12
        +--------------------------------+----------+
        |        对齐填充 (3 B)          | temp.key |  <-- ESP (-16)
        +--------------------------------+----------+
          字节3     字节2     字节1         字节0
   低地址（栈增长方向）
```

> **原答案 PDF 印刷勘误**：官方 `sample.pdf` 第 3 页的栈帧示意图中，左侧偏移刻度漏标了最底行的 `-16`（仅写到 `-12`）。考试手绘时请务必标全 `0、-4、-8、-12、-16`，并将 `temp.key` 放在 `-16` 行最右侧的字节 0 处（小端字内高字节在左、低字节在右）。

关联阅读：[函数调用与栈帧](/study/stack) · 教材 4.1.1、4.1.5（纸书 P.122–125、133–136） · 第 4 章课件 P7–18。
:::

---

## 七、虚拟地址、ELF 节/段与符号归属（10 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.188–201</b><span class="depth">教材 5.2.1–5.3.2（目标文件格式、映像与符号表）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a>）：数组 `rec_idx` 和常量 `rec_num` 的起始虚拟地址分别是多少？数组名 `rec_idx` 和常量名 `rec_num` 分别在 `main.o` 中的哪个节（section）中定义？可执行文件 `bubsort` 只读代码段的起始地址是多少？可读可写数据段的起始地址可能是多少？`main.c` 和 `sort.c` 中各定义了哪几个符号？这些符号分别属于 `bubsort` 的哪个段？（10 分）

::: details 展开逐步解答（10 分）
逐问拆解（共 5 问，每问 2 分）：

**1. 起始虚拟地址（2 分）**
- 由第 8 行 `movzbl 0x804a060(,%eax,8),%edx` 可知，`rec_idx` 首地址为 **`0x0804a060`**；
- 由第 40 行 `mov 0x8048680,%eax` 可知，`rec_num` 地址为 **`0x08048680`**。

**2. 在 `main.o` 中分别定义于哪个节（2 分）**
- `rec_idx`（`INDEX rec_idx[256];`，未初始化全局变量）：按复习课统一阅卷口径，在 `main.o` 中优先答 **`COMMON` 伪节**（括号可附注：样卷旧版参考答案 / 现代 `-fno-common` 模式下写 `.bss` 节；链接进可执行文件 `bubsort` 后落入 `.bss` 节）。
- `rec_num`（`const int rec_num = 256;`，只读全局常量）：在 `main.o` 中定义于 **`.rodata` 节**。

**3. `bubsort` 只读代码段与可读可写数据段的起始地址（2 分）**
- **只读代码段起始地址**：IA-32/Linux 32 位 ELF 可执行文件固定从 **`0x08048000`** 开始。
- **可读可写数据段起始地址**：可能是 **`0x08049000` 或 `0x0804a000`**。
  - **为什么有两个可能？** `rec_num` 位于只读代码段的 `.rodata` 中（地址 `0x08048680 ~ 0x08048683`），说明只读代码段至少覆盖 `0x08048` 这一页；可读可写数据段必须从<strong>下一页（4 KB 对齐）</strong>开始，且必须不晚于 `rec_idx` 所在的 `0x0804a060` 之前。因此如果只读代码段在 `0x08048fff` 前结束，数据段就从 `0x08049000` 开始；若只读代码段跨入 `0x08049xxx`，数据段就从 `0x0804a000` 开始。

**4. 两个源文件各自定义的符号（2 分）**
- `main.c` 定义了 **`rec_idx`、`rec_num`、`main`**（注意 `extern void sort();` 只是声明而非定义；`fopen`/`fread`/`fclose`/`exit` 是引用外部库符号；`argc`/`argv`/`fp` 是非静态局部变量，不在符号表 `.symtab` 中）。
- `sort.c` 定义了 **`sort`**（`extern INDEX rec_idx[];` 和 `extern const int rec_num;` 仅是声明；`i`/`swapped`/`temp` 是局部变量）。

**5. 各符号属于 `bubsort` 的哪个段（2 分）**
- **只读代码段**（含 `.text` 与 `.rodata`）：`rec_num`、`main`、`sort`。
- **可读可写数据段**（含 `.data` 与 `.bss`）：`rec_idx`。

关联阅读：[ELF、符号与加载](/study/elf) · 教材 5.2.2–5.3.2（纸书 P.189–201） · 第 5 章课件 P24–38。
:::

---

## 八、改为局部数组后的传参、指令改造与存储位置（10 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.125–132, 150–153</b><span class="depth">教材 4.1.2–4.1.3、4.3.1（变量分配、传参与数组访问）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P3</a>）：若数组 `rec_idx` 定义为 `main` 函数内部的局部变量，则应如何调用 `sort` 函数（写出 `sort` 函数原型声明即可）？与题干中 `main.c` 的做法相比，程序包含的指令条数会增加还是减少？为什么？在被调用过程 `sort` 中，如何获得数组 `rec_idx` 的首地址，相应地，`804854c` 处的指令如何变化（写出两条汇编指令即可）？在 `rec_idx` 被定义为非静态局部数组（即 `INDEX rec_idx[256];`）和静态局部数组（即 `static INDEX rec_idx[256];`）的情况下，`rec_idx` 分别存放在进程虚存空间中的何处？（10 分）

::: details 展开逐步解答（10 分）
**1. `sort` 函数原型声明（2 分）**
局部数组在 `sort.c` 中不再全局可见，必须把数组首地址作为实参传入：
- `void sort(INDEX *rec_idx);`（或 `void sort(INDEX rec_idx[]);`、`void sort(INDEX *);`）
- 若同时传入数组元素个数，也可写 `void sort(INDEX *rec_idx, int rec_num);`（官方答案均认可）。

**2. 指令条数变化及原因（2 分）**
- 程序包含的指令条数会 **增加**（1 分）。
- **原因**（1 分）：原做法中 `rec_idx` 是全局变量，其固定虚拟首址直接编入指令的位移量字段，无需传参；改为局部数组后，调用前需要额外指令计算数组首址并压栈传参，被调函数 `sort` 内也需额外指令从栈帧读取该基址参数。

**3. `sort` 中获取首地址与 `804854c` 处指令的改写（4 分）**
IA-32 中第 1 个实参位于被调函数栈帧的 `0x8(%ebp)`（`ebp+0` 是旧 `EBP`，`ebp+4` 是返回地址）：
```asm
movl   0x8(%ebp), %ecx          # 从栈帧取第 1 个参数（rec_idx 首地址）到 %ecx（2 分）
movzbl (%ecx,%eax,8), %edx      # 替换原 804854c 处指令，改为“基址+比例变址”寻址（2 分）
```
- 对比原指令 `movzbl 0x804a060(,%eax,8),%edx`：常量位移量 `0x804a060` 换成了寄存器基址 `%ecx`。

**4. 非静态与静态局部数组的虚存存放位置（2 分）**
- **非静态局部数组**（`INDEX rec_idx[256];`）：具有自动存储期，存放在进程虚存空间的 **用户栈区**（具体在 `main` 函数的栈帧中）。
- **静态局部数组**（`static INDEX rec_idx[256];`）：具有静态存储期（生存期贯穿整个程序），存放在进程虚存空间的 **可读可写数据段**（具体在 `.bss` 节中）。

关联阅读：[函数调用与栈帧](/study/stack) · [ELF、符号与加载](/study/elf) · 教材 4.1.2–4.1.3（纸书 P.125–132）。
:::

---

## 九、数据 Cache 映射、冲突分析、栈帧范围与命中率（17 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.254–261, 270–273</b><span class="depth">教材 6.4.2、6.4.6（Cache 映射与程序访问局部性）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P4</a>）：执行第 40 行指令时，源操作数所在主存块映射到数据 Cache 哪一组？`rec_idx` 数组共占多少字节？`rec_idx` 所在主存块被映射到数据 Cache 的哪些组中？假定从 `main` 跳转到 `sort` 第一条指令（但尚未执行该指令）时 `R[esp]=0xbffa003c`，则 `sort` 栈帧所在的虚拟地址范围是什么？执行 `sort` 函数过程中，对 `sort` 的局部变量的访问是否发生 Cache 缺失？为什么？第 40 行指令源操作数所在主存块会不会被 `rec_idx` 所在主存块替换出来？假定 `rec_idx` 数组各元素已经按升序排好序，则执行 `sort` 函数过程中，`rec_idx` 数组的 Cache 访问命中率为多少？（17 分）

::: details 展开逐步解答（17 分）
先回顾第二题得出的地址划分（32 位地址）：
- 低 12 位正好等于 4 KB 页内偏移 VPO，其中 **bit 11~6（高 6 位）= 组索引（0~63）**，**bit 5~0（低 6 位）= 块内地址（0~63）**。
- **为什么能直接用虚拟地址算物理 Cache 的组号？** 因为 `6 + 6 = 12` 位全落在 4 KB 页内偏移中，分页地址转换不改变低 12 位，虚拟地址低 12 位与物理地址低 12 位完全一致。

**1. 第 40 行源操作数映射的 Cache 组号（2 分）**
- 第 40 行指令为 `mov 0x8048680,%eax`，源操作数地址 `0x08048680`。
- 取低 12 位：`0x680 = 0110 1000 0000₂` → 高 6 位组索引为 `011010₂ = 26`，因此映射到数据 Cache **第 26 组**。

**2. `rec_idx` 占用字节数及映射的 Cache 组范围（3 分）**
- **总字节数（1 分）**：`256 × 8 B = 2048 B`（容量上刚好等于 $2048 / 64 = 32$ 个块）。
- **映射的组号（2 分）**：千万不要直接除以 64 写“32 组”。先查首地址是否 64 B 对齐：
  - 首地址 `0x0804a060`：低 12 位 `0x060 = 0000 01 10 0000₂` → 起始组号 `000001₂ = 1`，但低 6 位块内偏移为 `0x20 = 32 ≠ 0`（**未按 64 B 块对齐**）。
  - 末字节地址：`0x0804a060 + 2048 - 1 = 0x0804a85f`，低 12 位 `0x85f = 1000 01 01 1111₂` → 末尾组号 `100001₂ = 33`。
  - 所以共跨越 `32 + 1 = 33` 个主存块，映射到数据 Cache 的 **第 1~33 组**（首块占后 32 B，中间 31 个整块，尾块占前 32 B）。

**3. `sort` 栈帧的虚拟地址范围（2 分）**
刚进入 `sort` 第 1 条指令（尚未执行 `push %ebp`）时，`R[esp] = 0xbffa003c`，该处存放的是 `main` 压入的返回地址（`0xbffa003c ~ 0xbffa003f`）。依次执行序言指令：
- 第 1~2 行 `push %ebp; mov %esp,%ebp`：栈底帧指针 `R[ebp] = 0xbffa003c - 4 = 0xbffa0038`（4 字节旧 `EBP` 占 `0xbffa0038 ~ 0xbffa003b`）；
- 第 3 行 `sub $0x10,%esp`：栈顶指针 `R[esp] = 0xbffa0038 - 0x10 = 0xbffa0028`。
- 因此 `sort` 栈帧的虚拟地址范围为 **`0xbffa0028 ~ 0xbffa003b`**（官方答案同时标注帧底 `EBP = 0xbffa0038` 或旧 `EBP` 最高字节 `0xbffa003b`，帧顶 `ESP = 0xbffa0028`）。

**4. 对 `sort` 局部变量的访问是否发生 Cache 缺失？（4 分 · 写分配/预载假定）**
- **不会发生 Cache 缺失**（1 分）。
- **原因（3 分）**：
  - `main` 执行 `call sort` 时将返回地址压栈到 `0xbffa003c ~ 0xbffa003f`，其低 12 位 `0x03c = 0000 00 11 1100₂` 属于 64 B 主存块 `0xbffa0000 ~ 0xbffa003f`，映射到数据 Cache **第 0 组**。
  - 压栈操作（以及此前 `main` 对栈帧的访问）已将该 64 B 主存块装入数据 Cache 第 0 组；
  - `sort` 的整个栈帧 `0xbffa0028 ~ 0xbffa003b`（含所有局部变量 `i`、`swapped`、`temp`）恰好全部落在这个**同一个 64 B 主存块**中，且 `rec_idx` 映射到第 1~33 组、`rec_num` 映射到第 26 组，均不与第 0 组冲突。因此访问所有局部变量全部命中。
- **假定透视（直写与写分配）**：题干写明采用直写（Write Through），教材中直写一般默认配非写分配（写缺失时不调块）；官方答案直接认定 `call` 压栈把 `0xbffa003c` 所在块装入了第 0 组，这隐含了<strong>写分配（Write Allocate）</strong>或此前 `main` 已通过读栈将该块载入第 0 组的假设。答题时按官方主线写清楚“同在 64 B 块 `0xbffa0000~0xbffa003f`（第 0 组）、且与其他数据组不冲突”即可拿全分。

**5. 第 40 行源操作数所在块会不会被 `rec_idx` 替换出来？（2 分）**
- **不会被替换出来**。
- **原因**：第 40 行源操作数 `rec_num` 映射到**第 26 组**，虽然与 `rec_idx` 映射的**第 1~33 组**重合，但 `rec_idx` 总共只跨越 33 组（小于 Cache 总组数 64，不会发生回绕），所以 `rec_idx` 在第 26 组**仅占 1 路**；数据 Cache 是 **2 路组相联**，第 26 组的另一路正好稳稳放下 `rec_num` 所在块（`sort` 局部变量在第 0 组，与第 26 组无关），绝不会发生冲突替换。

**6. 已升序时 `rec_idx` 数组的 Cache 访问命中率（4 分 · 冷缓存与已升序假定）**
- **明确前提**：① 本问独立假定 `rec_idx` **已经按升序排好序**，因此 `if (rec_idx[i].key > rec_idx[i+1].key)` 始终不成立，完全不执行交换体（`swapped` 保持为 0），外层 `do-while` 仅执行 **1 趟**；② 采用<strong>冷缓存（Cold Cache）</strong>假定，即进入 `sort()` 前 `rec_idx` 的 33 个主存块尚未在数据 Cache 中（例如 `fread` 通过 DMA 直接写入主存或经内核切换后被冲刷）。
- **访存总次数**：内层 `for` 循环 `i = 0, 1, ..., 254` 共 **255 次迭代**，每次迭代仅在第 8 行和第 11 行各读 1 次 `rec_idx` 元素（`rec_idx[i].key` 与 `rec_idx[i+1].key`），总访问次数为：
  $$255 \times 2 = \mathbf{510\text{ 次}}$$
- **缺失次数**：`i` 从 0 扫到 254，覆盖 `rec_idx[0].key`（`0x0804a060`，第 1 组）到 `rec_idx[255].key`（`0x0804a858`，第 33 组）全部 **33 个主存块**，每个块仅在首次访问时发生 1 次冷缺失，且 33 组互不冲突不会被替换，故总缺失次数为 **33 次**。
- **命中率**：
  $$\text{命中率} = \frac{510 - 33}{510} = \frac{477}{510} \approx \mathbf{93.5\%}\quad(\text{精确 } 93.53\%)$$

关联阅读：[Cache 映射与命中率](/study/cache) · 教材 6.4.6（纸书 P.270–273） · 第 6 章课件 P100–106。
:::

---

## 十、陷入内核与 `fread` 实现全过程（10 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.372–398, 416–417</b><span class="depth">教材 9.2–9.3、例 9.7（用户空间与内核空间 I/O 实现）</span></p>

> **原题**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷 P4</a>）：在执行 `bubsort` 程序过程中，是否会陷入内核执行？计算机系统如何实现 `fread` 函数的功能（要求从调用 `fread` 库函数开始简要说明，包括对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等。200 字左右）？（10 分）

::: details 展开逐步解答（10 分）
**1. 是否会陷入内核执行（1 分）**
- **会陷入内核执行**（`main` 中的 `fopen`、`fread`、`fclose`、`exit` 等 I/O 与进程控制均涉及系统调用，此外运行期间发生缺页异常或时钟/外设中断也会陷入内核）。

**2. 计算机系统如何实现 `fread` 函数的功能（9 分，约 230 字范文）**
> 用户程序调用标准 C 库函数 `fread` 时，若标准 I/O 用户缓冲区中尚无所需数据，`fread` 最终会调用系统调用封装函数 `read()`。该封装函数由若干 `mov` 指令、一条陷阱指令 `int $0x80` 以及收尾指令组成：先用 `mov` 指令将 `read` 的系统调用号（IA-32/Linux 中为 3）送入 `EAX`，并将文件描述符、缓冲区首址（`rec_idx`）和读取字节数等参数送入 `EBX`、`ECX`、`EDX` 等寄存器；执行 `int $0x80` 时触发软中断，CPU 由用户态（`CPL=3`）陷入内核态（`CPL=0`），切换至内核栈、保存断点与现场，查 IDT 表 `0x80` 号门进入系统调用处理程序 `system_call`。内核根据 `EAX` 中的系统调用号查系统调用表，跳转到服务例程 `sys_read` 执行。`sys_read` 依次经过**设备无关软件层**（VFS 与页/块缓存检查）、**设备驱动程序**（向磁盘控制器发读命令并启动 DMA/磁盘传输，必要时阻塞当前进程）和**中断服务程序**（磁盘传输完成后产生中断唤醒进程，将数据从内核缓冲区拷贝到用户空间的 `rec_idx`），最终恢复用户态上下文并返回读取字节数。

**采分关键词核对**：`fread` → `read()` 封装函数 → `mov` 传参/系统调用号 → `int $0x80` 用户态陷入内核态 → `system_call` 按系统调用号跳 `sys_read` → 内核三层（设备无关软件、设备驱动程序、中断服务程序）→ 读磁盘返回。

关联阅读：[文件与系统调用](/study/io) · [进程、异常与中断](/study/exception) · 教材 9.2.4、9.3（纸书 P.380–398；另见例 9.7 P.416–417） · 第 9 章课件 P6–22。
:::

---

## 样卷核心假定与易错总复盘

::: details 完成全部十题后展开：五大隐含假定速查
做完 `bubsort` 后，把下面五组最容易卡壳的假定理顺，再做 2021、2023 卷就能一眼识破口径：

| 容易卡壳的地方 | 出现题号 | 官方标准口径与为什么 |
|---|---|---|
| **首次交换 vs 已升序** | 三 vs 九 | 第三题为了能执行到第 18 行，必须假定前两个元素满足 `if` 条件（`i=0` 首次交换）；第九题则显式另设“已升序”，`if` 永不成立。两题条件互相独立，不可混用。 |
| **取指 vs 读数** | 三 | 第三题前两问仅问**取指**（代码地址 `0x08048577`，查代码 Cache 第 21 组），后一问 300 字过程则要串通**取指 + 读数**（数据地址 `0x0804a064`，查数据 Cache 第 1 组）。两条链路务必分开记账。 |
| **冷缓存假定** | 九 | 虽然 `main` 先执行过 `fread`，但算 `rec_idx` 命中率时按进入 `sort()` 前尚未缓存 `rec_idx` 的 33 个块（冷缓存）处理，缺失 33 次，命中率 `(510-33)/510 = 93.5%`。 |
| **写分配 / 栈块预载** | 九 | 题干采用直写（通常配非写分配），但第九题仍认定 `call` 压栈到 `0xbffa003c` 已将该 64 B 块装入第 0 组（隐含写分配或此前 `main` 读栈已预载）。 |
| **两种 LRU 位数口径** | 二 | 2 路组相联代码 Cache（128 行，64 组，直写无脏位）：每行 1 位 LRU 得 `68,352` 位；每组共享 1 位 LRU 得 `68,288` 位，两者均为满分。 |
:::

---

## 变式自测（条件微调练迁移）

::: qa 变式 1：若第二题改为计算**回写（Write Back）策略的数据 Cache**（其余参数不变），总容量是多少位？
变为数据 Cache 且采用回写策略后，每行必须额外增加 **1 位修改位（脏位）**。
- 按每行 1 位 LRU：`128 × (1 有效 + 1 脏 + 1 LRU + 20 标记 + 512 数据) = 128 × 535 = 68,480` 位。
- 按每组 1 位 LRU：`64 × 1 + 128 × (1 有效 + 1 脏 + 20 标记 + 512 数据) = 68,416` 位。
:::

::: qa 变式 2：若第九题中 `rec_idx` 恰好按 64 B 对齐（假设首址改为 `0x0804a040`），它映射到哪些组？已升序时的命中率变为多少？
- 首址 `0x0804a040` 低 12 位 `0x040 = 0000 01 00 0000₂`（块内偏移为 0），2048 B 恰好整除 64 B，占满 **32 个块**，映射到 **第 1~32 组**（末字节 `0x0804a83f`，组号 `0x800 >> 6 = 32`）。
- 缺失次数从 33 降为 **32 次**，命中率变为 `(510 - 32) / 510 = 478 / 510 ≈ 93.73%`。可见“首址是否对齐块/页边界”决定了是否要多 `+1`。
:::

::: qa 变式 3：若将结构体 `INDEX` 的两个成员顺序对调为 `{ RECORD *pdata; unsigned char key; }`，`sizeof(INDEX)` 变不变？第 8 行与第 18 行的位移量会如何变化？
- `sizeof(INDEX)` **仍为 8 字节**。因为 `pdata` 占偏移 0~3，`key` 占偏移 4，但结构体总大小必须是最大成员对齐量（4 B）的倍数，编译器会在 `key` 之后补 **3 字节尾部填充**（偏移 5~7），以保证数组中下一个元素的 `pdata` 仍 4 字节对齐。
- 变化在于两成员的偏移量对调：`rec_idx[i].pdata` 变成位移 `0x804a060`（偏移 +0），而 `rec_idx[i].key` 变成位移 `0x804a064`（偏移 +4）。
:::

<Finish id="sample" />
