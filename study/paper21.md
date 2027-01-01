# 2021 秋期末真题深练与旧卷分题选练

<div class="lec-kicker">真题深练　·　2021 秋（2020 级，非官方自拟详解）　·　附 2014 / 2015 / 2016 / 2019 分题选练</div>

<dl class="sources chapter-sources">
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋原卷扫描件（P1–4）</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋原卷</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2016 秋原卷</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2015 秋原卷</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2014 秋原卷</a></span>
  </dd>
  <dt class="ex-high">考情</dt>
  <dd class="ex-line high-line"><b>母题必刷</b>：一（双函数栈帧衔接）、三（标志/寻址/短跳）、四（char 默认 signed 符号扩展）、五（7 处重定位）、六（TLB+LRU 栈块保活）含金量极高。</dd>
  <dt class="ex-skip">提示</dt>
  <dd class="ex-line muted">第七题范文中的 PLT/GOT 延迟绑定（*5.5.4）师言已划掉（<span class="tq">师言：“PIC 肯定不会考”</span><span class="ts">（思源 03:30）</span>），考场聚焦标准库缓冲→系统调用→内核三层即可。</dd>
</dl>

<PaperPad id="paper21" />

前半部分为 **2021 秋（2020 级，2021 年 12 月考）期末 A 卷** 的全卷复原与逐问详解；后半部分为 **2014 / 2015 / 2016 / 2019 秋** 四份旧卷的高价值分题选练索引与考点迁移提示，方便考前按专题查漏补缺。

::: warn 非官方解答声明与原卷扫描瑕疵说明
`2021.pdf` 为无官方参考答案的 4 页扫描拼接件，本页八大题全部解答均系按卷面反汇编和 IA-32/Linux 约定推导的 **非官方自拟详解**。阅读原 PDF 时请留意以下扫描与排版瑕疵：
1. **第 1 页（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a>）**：由 Word 截屏上下拼接而成，带拼写检查波浪线与前人荧光笔标记；第二题 `(3)` 在拼接缝处**重复出现了一行**；第三题 `(2)` 末尾分值 `(4 分)` 处叠印了鼠标指针。
2. **第 2 页（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P2</a>）**：`m1.c` 在 `while ( p ) {` 处上下拼缝略有裁切重影（下一行为 `if ( p->key == key ) {`）；`m1.o` 反汇编在偏移 `59: 89 50 0c mov %edx,0xc(%eax)` 处拼接**重复印了一整行**（按指令长度 `0x59 + 3 = 0x5c` 可证只有一条）；偏移 `79: 75 ??` 则是命题人故意遮盖的待求字节（对应第三题 `(3)`），并非扫描缺损。
3. **第 3 页（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P3</a>）**：仅含第五题的 7 行重定位空白表，下方留白属正常排版。
4. **第 4 页（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）**：将原卷第 3 页下半与第 4 页上半拼在了同一页；第八题 `(3)` 的前两行（`804866c` 与 `804866e`）在拼缝处**重复印了两遍**；第八题选项上留有前人涂画的荧光笔印记，做题时切勿盲从，务必自行推导核对。
5. **分值完整性核对**：一(10) + 二(15) + 三(18) + 四(11) + 五(7) + 六(20) + 七(9) + 八(10) = **100 分**，全卷无漏题。
:::

::: prin 自测建议（防泄题）
建议计时 **90–110 分钟** 完成 2021 秋全卷。下文题解均可展开，请**逐题在纸上独立完成后再展开校对**；特别注意源码中的数据类型与汇编中的扩展指令。
:::

## 2021 秋全卷结构与分值分布

| 题号 | 考查核心模块 | 分值 | 对应讲义 | 原卷位置 |
|---|---|---:|---|---|
| 一 | `main` 调用 `getbyte` 的双函数栈帧绘制 | 10 分 | [函数调用与栈帧](/study/stack) | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a> |
| 二（1~4） | 小端序、结构体+联合体对齐、`short` 表达式求值、IEEE 754 `double` 转 `int` | 15 分 | [二进制、补码与类型](/study/bits)、[浮点数与舍入](/study/float)、[数组、结构体与对齐](/study/layout) | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a> |
| 三（1~4） | `cmp` 标志位计算、`movzbl` 寻址、`jne` 补码偏移、数组访存指令翻译 | 18 分 | [寄存器与寻址](/study/asm)、[条件码与控制流](/study/flow) | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a> |
| 四（1~2） | 变量段/节归属与初始化时机、`printf` 输出结果分析 | 11 分 | [ELF、符号与加载](/study/elf)、[二进制、补码与类型](/study/bits) | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a> |
| 五 | `m1.o` 与 `m2.o` 的 `.text` 节重定位表（7 项） | 7 分 | [重定位与动态链接](/study/reloc) | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P3</a> |
| 六（1~5） | TLB 划分、缺页判断、Cache 组映射、参数访问缺失分析、完整访存过程 | 20 分 | [分段、分页与 TLB](/study/vm)、[Cache 映射与命中率](/study/cache)、[从取指到写回](/study/walk) | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a> |
| 七 | `printf` 执行全过程（150 字左右） | 9 分 | [文件与系统调用](/study/io) | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a> |
| 八（1~5） | 5 道单选题（类型转换、`mulw`、`cmpl`/`jle`、指针数组、故障类异常） | 10 分 | 全书基础综合 | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a> |

---

## 公共背景：源码与反汇编整理（已剔除扫描重复行）

一个 C 语言程序的源文件 `m1.c` 和 `m2.c` 的内容以及在 IA-32/Linux 平台上使用 GCC 编译源文件并对生成的可重定位文件进行反汇编的结果如下所示。请根据图示代码回答题一至题七。

```c
/* 源程序文件 m1.c */
struct Record {
    char key;
    union {
        char b[8];
        short w[4];
    } data;
    struct Record *next;
};

struct Record ST[256] = {
    {0x12, {0xfe, 0xdc, 0xba, 0x98,
     0x76, 0x54, 0x32, 0x10}, &ST[1]},
    {0xcd, {0x00, 0x00, 0x00, 0x64,
     0x22, 0xac, 0xc2, 0x41}, &ST[2]},
    /* 其他初始值，各结构 key 值不同 */
    /* 下为数组最后一个结构的初始值 */
    {0xab, {0x01, 0x23, 0x45, 0x67,
     0x89, 0xab, 0xcd, 0xef}, 0} };

struct Record *st_head = ST;

char getbyte( int key, int idx )
{
    struct Record *p, *pp;
    char b = 0xff;

    p = st_head; pp = 0;
    while ( p ) {
        if ( p->key == key ) {
            b = p->data.b[idx];
            if ( p != st_head ) {
                pp->next = p->next;
                p->next = st_head;
                st_head = p;
            }
            break;
        }
        pp = p; p = p->next;
    }

    return b;
}
```

```c
/* 源程序文件 m2.c */
#include <stdio.h>

char getbyte( int, int );

void main()
{
    char c = getbyte( 0xab, 0x2 );

    printf( "%d", c );
}
```

```text
/* 可重定位目标文件 m1.o 反汇编结果（已去除扫描拼接重复的一行 59:） */
00000000 <getbyte>:
 0:  55                      push   %ebp
 1:  89 e5                   mov    %esp,%ebp
 3:  83 ec 10                sub    $0x10,%esp
 6:  c6 45 f7 ff             movb   $0xff,-0x9(%ebp)
 a:  a1 00 00 00 00          mov    0x0,%eax
 f:  89 45 fc                mov    %eax,-0x4(%ebp)
12:  c7 45 f8 00 00 00 00    movl   $0x0,-0x8(%ebp)
19:  eb 5a                   jmp    75 <getbyte+0x75>
1b:  8b 45 fc                mov    -0x4(%ebp),%eax
1e:  0f b6 00                movzbl (%eax),%eax
21:  0f be c0                movsbl %al,%eax
24:  39 45 08                cmp    %eax,0x8(%ebp)
27:  75 3d                   jne    66 <getbyte+0x66>
29:  8b 55 fc                mov    -0x4(%ebp),%edx
2c:  8b 45 0c                mov    0xc(%ebp),%eax
2f:  01 d0                   add    %edx,%eax
31:  83 c0 02                add    $0x2,%eax
34:  0f b6 00                movzbl (%eax),%eax
37:  88 45 f7                mov    %al,-0x9(%ebp)
3a:  a1 00 00 00 00          mov    0x0,%eax
3f:  39 45 fc                cmp    %eax,-0x4(%ebp)
42:  74 39                   je     7d <getbyte+0x7d>
44:  8b 45 fc                mov    -0x4(%ebp),%eax
47:  8b 50 0c                mov    0xc(%eax),%edx
4a:  8b 45 f8                mov    -0x8(%ebp),%eax
4d:  89 50 0c                mov    %edx,0xc(%eax)
50:  8b 15 00 00 00 00       mov    0x0,%edx
56:  8b 45 fc                mov    -0x4(%ebp),%eax
59:  89 50 0c                mov    %edx,0xc(%eax)
5c:  8b 45 fc                mov    -0x4(%ebp),%eax
5f:  a3 00 00 00 00          mov    %eax,0x0
64:  eb 17                   jmp    7d <getbyte+0x7d>
66:  8b 45 fc                mov    -0x4(%ebp),%eax
69:  89 45 f8                mov    %eax,-0x8(%ebp)
6c:  8b 45 fc                mov    -0x4(%ebp),%eax
6f:  8b 40 0c                mov    0xc(%eax),%eax
72:  89 45 fc                mov    %eax,-0x4(%ebp)
75:  83 7d fc 00             cmpl   $0x0,-0x4(%ebp)
79:  75 ??                   jne    ……………
7b:  eb 01                   jmp    7e <getbyte+0x7e>
7d:  90                      nop
7e:  0f b6 45 f7             movzbl -0x9(%ebp),%eax
82:  c9                      leave
83:  c3                      ret
```

```text
/* 可重定位目标文件 m2.o 反汇编结果 */
00000000 <main>:
……
 a:  55                      push   %ebp
 b:  89 e5                   mov    %esp,%ebp
 d:  51                      push   %ecx
 e:  83 ec 14                sub    $0x14,%esp
11:  83 ec 08                sub    $0x8,%esp
14:  6a 02                   push   $0x2
16:  68 ab 00 00 00          push   $0xab
1b:  e8 fc ff ff ff          call   1c <main+0x1c>
20:  83 c4 10                add    $0x10,%esp
23:  88 45 f7                mov    %al,-0x9(%ebp)
26:  0f be 45 f7             movsbl -0x9(%ebp),%eax
2a:  83 ec 08                sub    $0x8,%esp
2d:  50                      push   %eax
2e:  68 00 00 00 00          push   $0x0
33:  e8 fc ff ff ff          call   34 <main+0x34>
```

---

## 一、双函数调用栈帧绘制（10 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.122–125</b><span class="depth">教材 4.1.1（图 4.1 IA-32 过程调用与栈帧）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a>）：根据 C 源程序文件及其可重定位目标文件的反汇编结果，画出 `main` 函数调用 `getbyte` 函数时包含两个函数的栈帧的栈结构内容，并在其中标出每一成员的起始地址（相对于相应函数主体执行时的 `EBP` 值）及其对应的 C 变量名或表达式。（10 分）

::: details 展开非官方自拟详解（10 分）
**逐条跟踪两个函数的 `ESP` 变化**
1. **`main` 函数栈帧（以 `ebp_m` 表示 `main` 主体执行时的 `EBP`）**：
   - `a~b: push %ebp; mov %esp,%ebp` → `ebp_m + 0` 存调用者旧 `EBP`（4 B）；
   - `d: push %ecx` → `ebp_m - 0x4` 存保存的 `%ecx`（4 B）；
   - `e: sub $0x14,%esp` → 开辟 20 B 至 `ebp_m - 0x18`；由后续 `0x23: mov %al,-0x9(%ebp)` 可知局部变量 **`char c`**（1 B）起始地址在 **`ebp_m - 0x9`**（其高地址 `ebp_m - 0x8 ~ -0x5` 与低地址 `ebp_m - 0x18 ~ -0xa` 为未用/对齐填充）；
   - `11: sub $0x8,%esp` → 再向下预留 8 B 对齐填充至 `ebp_m - 0x20`；
   - `14: push $0x2` → **`ebp_m - 0x24`** 压入第 2 实参 **`0x2`**（对应 `getbyte` 形参 `idx`）；
   - `16: push $0xab` → **`ebp_m - 0x28`** 压入第 1 实参 **`0xab`**（对应 `getbyte` 形参 `key`）；
   - `1b: call getbyte` → **`ebp_m - 0x2c`** 压入返回地址（`main + 0x20` 处 `add $0x10,%esp` 的虚拟地址）。
2. **`getbyte` 函数栈帧（以 `ebp_g` 表示 `getbyte` 主体执行时的 `EBP`）**：
   - `0~1: push %ebp; mov %esp,%ebp` → **`ebp_g + 0`**（即 `ebp_m - 0x30`）存 `main` 的旧 `EBP` 值。此时两套偏移精确衔接：`ebp_g + 0x4` 为返回地址、`ebp_g + 0x8` 为 `key`（吻合 `0x24: cmp %eax,0x8(%ebp)`）、`ebp_g + 0xc` 为 `idx`（吻合 `0x2c: mov 0xc(%ebp),%eax`）。
   - `3: sub $0x10,%esp` → 开辟 16 B 至 **`ebp_g - 0x10`**（`ESP`）：
     - **`ebp_g - 0x4`**（4 B，由 `0xf`、`0x1b` 等证实）：局部变量 **`struct Record *p`**；
     - **`ebp_g - 0x8`**（4 B，由 `0x12`、`0x4a`、`0x69` 证实）：局部变量 **`struct Record *pp`**；
     - **`ebp_g - 0x9`**（1 B，由 `0x6`、`0x37`、`0x7e` 证实）：局部变量 **`char b`**；
     - `ebp_g - 0x10 ~ -0xa`（7 B）：未使用/对齐填充空间。

```text
   高地址（栈底方向）
   +-------------------------------------------------------+
   |               调用者的旧 EBP 值 (4 B)                 | <-- ebp_m + 0   (main 帧底)
   +-------------------------------------------------------+
   |               保存的 %ecx 值 (4 B)                    |     ebp_m - 0x4
   +-------------------------------------------------------+
   |               未使用 / 填充 (4 B)                     |     ebp_m - 0x8
   +-------------------+-----------------------------------+
   |  char c (1 B)     |   填充 (3 B: ebp_m-0xc ~ -0xa)    |     ebp_m - 0xc (c 在 -0x9)
   +-------------------+-----------------------------------+
   |     未使用 / 对齐填充 (20 B: sub $0x14 剩余 + sub $8)  |     ebp_m - 0x20
   +-------------------------------------------------------+
   |       实参 2: 0x2 / 形参 idx (4 B)                    |     ebp_m - 0x24 (= ebp_g + 0xc)
   +-------------------------------------------------------+
   |       实参 1: 0xab / 形参 key (4 B)                   |     ebp_m - 0x28 (= ebp_g + 0x8)
   +-------------------------------------------------------+
   |       call getbyte 返回地址 main+0x20 (4 B)           |     ebp_m - 0x2c (= ebp_g + 0x4)
   +=======================================================+  <-- 两个栈帧分界
   |               main 的旧 EBP 值 (4 B)                  | <-- ebp_g + 0   (getbyte 帧底)
   +-------------------------------------------------------+
   |            局部变量 struct Record *p (4 B)            |     ebp_g - 0x4
   +-------------------------------------------------------+
   |            局部变量 struct Record *pp (4 B)           |     ebp_g - 0x8
   +-------------------+-----------------------------------+
   |  char b (1 B)     |   填充 (3 B: ebp_g-0xc ~ -0xa)    |     ebp_g - 0xc (b 在 -0x9)
   +-------------------+-----------------------------------+
   |               未使用 / 填充 (4 B)                     | <-- ESP = ebp_g - 0x10 (getbyte 帧顶)
   +-------------------------------------------------------+
   低地址（栈增长方向）
```

关联阅读：[函数调用与栈帧](/study/stack) · 教材 4.1.1（纸书 P.122–125）。
:::

---

## 二、大小端、结构布局与数值编码计算（共 15 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.25–38, 43–47, 155–163</b><span class="depth">教材 2.1–2.3、2.5.2、4.3.2–4.3.4（整数/浮点编码、字节序与结构对齐）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a>）：回答下列问题：
> 1. IA-32 采用的是小端还是大端方式？从 `m2.o` 文件中哪条指令能看出？为什么？（3 分）
> 2. 结构 `Record` 在内存中占多少字节的存储空间？画出该结构中各成员在内存中的布局（标出各成员的存储位置相对于结构起始存储位置的偏移量），并解释编译器如何确定结构 `Record` 及其中成员所占的字节数。（5 分）
> 3. 基于变量 `st_head` 和 `ST` 的初始值，如对 C 表达式 `st_head->data.w[1] + st_head->data.w[2]` 进行求值，则其结果值采用补码表示为 32 位十六进制有符号整数是什么（需给出计算过程）？（3 分）
> 4. 结构数组 `ST` 中，针对成员 `key` 的初始值等于 `0xcd` 的结构，假设将其字节数组 `b` 的初始字节序列值作为一个双精度浮点数 `d` 的采用 IEEE-754 标准在 IA-32/Linux 平台上的编码表示结果，则 C 表达式 `(int) d` 的值的十六进制补码表示是什么？需给出计算步骤说明。（4 分）

::: details 展开非官方自拟详解（15 分）
### (1) 大小端判别（3 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.43–47</b><span class="depth">教材 2.5.2（大端与小端方式）</span></p>

- **结论**：IA-32 采用 **小端（Little-Endian）** 方式（1 分）。
- **判别指令**：`m2.o` 中偏移量 **`0x16`** 处的指令 `68 ab 00 00 00  push $0xab`（也可答 `0x1b` 或 `0x33` 处的 `e8 fc ff ff ff  call ...`）（1 分）。
- **理由**：在 `0x16` 处，32 位立即数 `0x000000ab` 在机器码中存放为 `ab 00 00 00`，**最低有效字节（LSB）`0xab` 存于低地址**，最高有效字节（MSB）`0x00` 存于高地址（同理 `call` 指令占位加数 `-4 = 0xfffffffc` 存为 `fc ff ff ff`），符合小端定义（1 分）。

### (2) `struct Record` 大小与内存布局（5 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.155–163</b><span class="depth">教材 4.3.2–4.3.4（结构体、联合体与对齐）</span></p>

- **总大小**：**`16` 字节**。
- **编译器确定各成员与结构体字节数的推导**：
  1. `char key`：占 1 B（1 B 对齐），放于偏移 **`0`**。
  2. `union { char b[8]; short w[4]; } data`：联合体内部成员共享内存，大小取最大成员即 $\max(8, 4 \times 2) = 8\text{ B}$，对齐要求取成员最大对齐量即 `alignof(short) = 2 B`。因此编译器在 `key`（偏移 0）后填充 **1 字节**（偏移 1），将 `data` 安排在偏移 **`2 ~ 9`**（与 `m1.o` 偏移 `0x31: add $0x2,%eax` 完全吻合）。
  3. `struct Record *next`：IA-32 指针占 4 B，必须按 **4 字节边界对齐**（偏移为 4 的倍数）。`data` 止于偏移 9，故编译器在偏移 `10 ~ 11` 插入 **2 字节填充**，将 `next` 安排在偏移 **`12 ~ 15`**（与 `m1.o` 中多处 `0xc(%eax)` 完全吻合）。
  4. 结构体总大小 $1 + 1 + 8 + 2 + 4 = 16\text{ B}$，恰好是最大成员对齐量 4 B 的倍数，末尾无需再填充。

```text
偏移量:   0     1    2   3   4   5   6   7   8   9    10   11   12  13  14  15
        +-----+----+---+---+---+---+---+---+---+---+----+----+---+---+---+---+
成员:   | key |pad |           data (8 B)          |   pad   |   next (4 B)  |
        | 1 B |1 B | b[0..7] 与 w[0..3] 共享偏移2~9 |   2 B   |  偏移 12(0xc) |
        +-----+----+---+---+---+---+---+---+---+---+----+----+---+---+---+---+
```

### (3) 计算 `st_head->data.w[1] + st_head->data.w[2]`（3 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.25–32, 43–47</b><span class="depth">教材 2.1.4、2.2.2、2.5.2（补码、类型提升与小端）</span></p>

- 初始 `st_head = ST`，指向 `ST[0]`。`ST[0].data` 共享内存的 8 个字节（按偏移 2 → 9 依次）为：
  `fe, dc, ba, 98, 76, 54, 32, 10`。
- `short w[4]` 每个元素占 2 字节，按 IA-32 小端方式读取：
  - `w[0]`（字节 0~1：`fe dc`）= `0xdcfe`；
  - **`w[1]`**（字节 2~3：`ba 98`）= **`0x98ba`**（16 位有符号补码，最高位为 1，十进制 $-26438$）；
  - **`w[2]`**（字节 4~5：`76 54`）= **`0x5476`**（16 位有符号补码，十进制 $+21622$）；
  - `w[3]`（字节 6~7：`32 10`）= `0x1032`。
- C 语言做加法前执行**整型提升（Integer Promotion）**，将两个 16 位有符号 `short` 符号扩展为 32 位 `int` 后相加：
  $$\text{0xffff98ba} + \text{0x00005476} = \mathbf{\text{0xffffed30}}\quad(\text{十进制 } -26438 + 21622 = -4816)$$
- 故结果值的 32 位十六进制补码表示为 **`0xffffed30`**。

### (4) 双精度浮点数 `d` 转 `(int) d`（4 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.33–38</b><span class="depth">教材 2.3.3–2.3.4（IEEE 754 双精度与类型转换）</span></p>

- `ST` 中 `key == 0xcd` 的结构是 `ST[1]`，其字节数组 `b[0..7]` 从低地址到高地址依次为：
  `00, 00, 00, 64, 22, ac, c2, 41`。
- 按 IA-32 **小端方式**重排为 64 位 IEEE 754 双精度机器数（高地址字节在前）：
  $$\text{0x41c2\_ac22\_6400\_0000}$$
- 按 IEEE 754 双精度格式（1 位符号 `S` + 11 位阶码 `E`，偏置 1023 + 52 位尾数 `M`）拆分：
  - `0x41c = 0100 0001 1100₂` → **`S = 0`**（正数）；**`E = 100 0001 1100₂ = 1052`**；
  - 真实指数 $e = E - 1023 = 1052 - 1023 = \mathbf{29}$；
  - 52 位尾数 `M` 十六进制为 `2ac2264000000`，展开前 28 位非零二进制：
    $$M = 0010\,1010\,1100\,0010\,0010\,0110\,0100_2 \quad(\text{其余低位全 } 0)$$
  - 加上隐藏前导 `1.` 并乘以 $2^{29}$（即小数点右移 29 位，正好在第 28 位后多补 1 个 `0`）：
    $$d = (1.0010\,1010\,1100\,0010\,0010\,0110\,0100_2) \times 2^{29}$$
    $$= 10\,0101\,0101\,1000\,0100\,0100\,1100\,1000_2$$
- 每 4 位一组写成 32 位十六进制（最高位补 0 得 `0010 0101 0101 1000 0100 0100 1100 1000₂`）：
  $$(int)\,d = \mathbf{\text{0x255844c8}}\quad(\text{十进制 } 626\,541\,768 < 2^{31}-1\text{，无溢出})$$

关联阅读：[数组、结构体与对齐](/study/layout) · [浮点数与舍入](/study/float) · [二进制、补码与类型](/study/bits)。
:::

---

## 三、标志位、寻址、相对转移与指令翻译（共 18 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.49–53, 89–92, 95–99, 105–110, 150–158</b><span class="depth">教材 2.6.4、3.2.3、3.3.1、3.3.4、4.3（标志位、寻址、转移与数据访问）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a>）：回答下列问题：
> 1. 假设执行模块 `m1.o` 中偏移量为 `0x3f` 处的 `cmp` 指令时，寄存器 `%eax` 中的值是 `0x804d040`，栈地址 `-0x4(%ebp)` 起始的四个字节存储单元的内容依次是 `0x20`、`0xd1`、`0x04`、`0x08`，则 `cmp` 指令执行后，标志位 `SF`、`CF` 和 `OF` 的值分别是什么（需给出计算过程）？（4 分）
> 2. 模块 `m1.o` 中偏移量 `0x1e` 处的 `movzbl` 指令的源操作数采用了什么寻址方式？该指令的功能是什么？对应程序中哪个 C 表达式（或其一部分）的实现？（4 分）
> 3. 针对 `getbyte` 函数的机器指令，位于 `m1.o` 中偏移量 `0x79` 处的 `jne` 指令中标记为 `??` 的 1 字节整数操作数的十六进制补码表示是什么？解释得出该结果的依据。（4 分）
> 4. `m1.c` 中 `getbyte` 函数中 C 语句 `b = p->data.b[idx];` 是由图中所示哪几条机器指令实现的？逐一解释每条机器指令的功能/作用。（6 分）

::: details 展开非官方自拟详解（18 分）
### (1) `0x3f` 处 `cmp` 指令的标志位计算（4 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.49–53, 105–107</b><span class="depth">教材 2.6.4（图 2.8）、3.3.4（加减标志位）</span></p>

- `m1.o` 偏移 `0x3f` 处指令为：`cmp %eax,-0x4(%ebp)`。
- **AT&T 语法减法方向**：**目的操作数 − 源操作数** = `M[-0x4(%ebp)] - R[%eax]`。
- 按 IA-32 小端方式还原 `-0x4(%ebp)` 处 4 字节（`20 d1 04 08`）为 32 位整数 **`0x0804d120`**；`R[%eax] = 0x0804d040`。
- 计算 32 位减法：
  $$\text{0x0804d120} - \text{0x0804d040} = \mathbf{\text{0x000000e0}} = +224$$
- 逐项判定标志位：
  - **`SF = 0`**：结果 `0x000000e0` 最高位（bit 31）为 `0`（正数）；
  - **`CF = 0`**：按无符号数 `0x0804d120 > 0x0804d040`，减法无借位；
  - **`OF = 0`**：两正数相减不会发生有符号溢出（结果也在 32 位有符号范围内）。

### (2) `0x1e` 处 `movzbl` 的寻址方式、功能与 C 表达式（4 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.89–92, 95–99</b><span class="depth">教材 3.2.3、3.3.1（寻址方式与传送指令）</span></p>

- 指令为 `1e: 0f b6 00  movzbl (%eax),%eax`。
- **源操作数寻址方式**：**寄存器间接寻址**（`EA = R[eax]`，其中 `%eax` 刚在 `0x1b` 装入指针 `p`）。
- **指令功能**：从 `%eax` 所指的主存地址读取 1 字节无符号数据，**零扩展**为 32 位后存回 `%eax` 寄存器。
- **对应 C 表达式**：对应 `if ( p->key == key )` 中的 **`p->key`**（读取成员 `key` 所在字节值；紧接着 `0x21: movsbl %al,%eax` 将其按有符号 `char` 符号扩展为 `int`）。

### (3) `0x79` 处 `jne ??` 的 1 字节十六进制补码（4 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.108–110</b><span class="depth">教材 3.3.4（转移指令与相对寻址）</span></p>

- **逻辑定位**：`0x75: cmpl $0x0,-0x4(%ebp)` 判断 `while ( p )` 中的循环条件 `p != 0`。条件成立（`ZF = 0`）时，应跳回循环体开头即偏移 **`0x1b`** 处（`mov -0x4(%ebp),%eax`，继续下一轮 `if (p->key == key)`）。
- **相对寻址公式**：短条件转移 `jne rel8` 占 2 字节（`0x79`、`0x7a`），执行时下一条指令地址 **`PC = 0x79 + 2 = 0x7b`**。
- **补码计算**：
  $$\text{偏移量} = \text{转移目标} - \text{PC} = \text{0x1b} - \text{0x7b} = -\text{0x60} = -96$$
  转为 8 位补码：$256 - 96 = 160 = 1010\,0000_2 = \mathbf{\text{0xa0}}$。
- 故 `??` 为 **`0xa0`**（也可用同函数 `0x19: eb 5a` 验算格式：`0x1b + 0x5a = 0x75`，完全一致）。

### (4) `b = p->data.b[idx];` 对应的 6 条机器指令（6 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.150–158</b><span class="depth">教材 4.3.1–4.3.2（结构体与数组机器级表示）</span></p>

对应 `m1.o` 偏移量 **`0x29` 至 `0x37`** 共 6 条机器指令（每条 1 分）：

| 偏移 | 汇编指令 | 功能 / 作用 |
|---|---|---|
| `0x29` | `mov -0x4(%ebp),%edx` | 读取局部变量 `p`（当前 `struct Record` 的首地址）至 `%edx`。 |
| `0x2c` | `mov 0xc(%ebp),%eax` | 读取第 2 个形参 `idx` 的值至 `%eax`。 |
| `0x2f` | `add %edx,%eax` | 计算 `p + idx` 并存入 `%eax`。 |
| `0x31` | `add $0x2,%eax` | 加上联合体 `data` 在 `struct Record` 中的偏移量 `2`，得到 `p->data.b[idx]` 的有效地址 `p + 2 + idx`。 |
| `0x34` | `movzbl (%eax),%eax` | 从地址 `p + 2 + idx` 读取 1 字节字符 `p->data.b[idx]`，零扩展至 32 位存入 `%eax`（低字节 `%al` 即为该字符）。 |
| `0x37` | `mov %al,-0x9(%ebp)` | 将 `%al` 中的 1 字节写入栈上局部变量 `b`（`-0x9(%ebp)`），完成赋值 `b = p->data.b[idx]`。 |

关联阅读：[寄存器与寻址](/study/asm) · [条件码与控制流](/study/flow)。
:::

---

## 四、存储映像、初始化时机与程序输出（共 11 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.30–32, 48–49, 188–195</b><span class="depth">教材 2.2.2、2.6.3、5.2.1–5.2.4（ELF 映像与类型转换）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P1</a>）：回答下列问题：
> 1. 变量 `st_head` 和 `getbyte` 函数中变量 `b` 的运行时存储空间分别位于程序运行内存映像中的哪个段中？这两个变量的初始值分别保存于可执行程序文件的哪个节中？分别在程序装载与运行过程中的什么时间点完成初始化？（6 分）
> 2. 程序链接后运行时 `printf` 函数的输出是什么？请给出具体解释。（5 分）

::: details 展开非官方自拟详解（11 分）
### (1) `st_head` 与 `b` 的段、节与初始化时机（6 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.188–195</b><span class="depth">教材 5.2.2–5.2.4（ELF 节/段与存储映像）</span></p>

| 对比维度 | 全局指针 `st_head` | 局部变量 `b`（`char b = 0xff;`） |
|---|---|---|
| **运行时存储空间所在段**（2 分） | **可读可写数据段**（数据段） | **用户栈区**（位于 `getbyte` 函数的栈帧中） |
| **初值保存在可执行文件的哪个节**（2 分） | **`.data` 节**（存放链接重定位后 `ST` 的虚拟首地址） | **`.text` 节**（初值 `0xff` 作为立即数编在 `0x6: c6 45 f7 ff movb $0xff,-0x9(%ebp)` 指令机器码内） |
| **完成初始化的时间点**（2 分） | 链接时通过重定位将 `ST` 的首址写入可执行文件 `.data` 节，在**程序装载（加载）时**（或按需调页首次读入该 `.data` 页时）即完成初始化，无需执行赋值指令 | 在**程序运行时**，每次调用 `getbyte` 建立栈帧后，执行到偏移 `0x6` 处的 `movb $0xff,-0x9(%ebp)` 指令时动态写入栈单元完成初始化 |

### (2) `printf` 的输出结果与深度解释（5 分 · 注意符号扩展）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.30–32, 48–49</b><span class="depth">教材 2.2.2（表 2.3）、2.6.3（符号扩展）</span></p>

**输出结果**：**`-1`**（注意不是 `69` / `0x45`，也不是 `255`）。

**为什么会输出 `-1`？（逐指令拆穿符号扩展陷阱）**
1. **检查 `m2.c` 传入的实参**：`main` 调用 `getbyte(0xab, 0x2)` 时，`m2.o` 第 `0x16` 行 `push $0xab` 压入的是 32 位 `int` 正数 **`0x000000ab`（`+171`）**。
2. **检查 `m1.c` 中 `p->key == key` 的机器级比较**：
   - `struct Record` 中 `char key;` 在 IA-32/Linux GCC 下默认是**有符号 8 位整数（`signed char`，范围 `-128 ~ +127`）**。
   - 看 `m1.o` 第 `0x1e ~ 0x24` 行：
     ```text
     1e: movzbl (%eax),%eax      # 读 1 字节 p->key 到 %al
     21: movsbl %al,%eax         # 关键。把 %al 符号扩展成 32 位有符号 int。
     24: cmp    %eax,0x8(%ebp)   # 比较 key (0x000000ab) 与符号扩展后的 p->key
     ```
   - 当链表遍历到最后一个节点 `ST[255]` 时，虽然源码里写着 `key = 0xab`，但 `0xab = 1010 1011₂` 最高位为 `1`，经 `movsbl` 符号扩展后变成 32 位 **`0xffffffab`（`-85`）**。
   - 事实上，**任何** `signed char` 符号扩展后的 32 位值都落在 `[-128, +127]`，**永远不可能等于 `+171`（`0x000000ab`）**。
3. **循环结束后的返回值**：`while (p)` 遍历完全部 256 个元素后因 `ST[255].next == 0` 退出，`if (p->key == key)` **一次也没有成立**。因此 `b` 保持初始值 **`0xff`**，经 `0x7e: movzbl -0x9(%ebp),%eax` 返回低字节 `%al = 0xff`。
4. **`main` 中打印 `c`**：`m2.o` 第 `0x23` 行将 `%al = 0xff` 存入 `char c`（`-0x9(%ebp)`），第 `0x26` 行 `movsbl -0x9(%ebp),%eax` 将有符号 `char c`（`0xff`）再次**符号扩展**为 32 位 `int` 的 **`0xffffffff`（`-1`）** 压栈传给 `printf("%d", c)`，最终在屏幕上打印 **`-1`**。

> **为什么这么容易踩坑？** 如果只扫一眼 C 源码，很容易以为 `ST[255]` 的 `0xab` 匹配上了实参 `0xab`，进而错答 `ST[255].data.b[2] = 0x45 = 69`。务必养成习惯：**看到 `char` 与十六进制常量 `>= 0x80` 比较时，立刻回头检查反汇编是 `movsbl` 还是 `movzbl`**。

关联阅读：[二进制、补码与类型](/study/bits) · [ELF、符号与加载](/study/elf)。
:::

---

## 五、`.text` 节重定位表填写（7 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.204–209</b><span class="depth">教材 5.4.1–5.4.2（重定位条目与类型）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P3</a>）：对照两个 C 源程序模块及其可重定位目标模块的反汇编结果，列出两个可重定位目标模块的 `.text` 节中需要重定位的所有引用的偏移量、目标符号名和重定位类型。（7 分）

::: details 展开非官方自拟详解（7 分）
原卷第 3 页空白表格恰好留有 **7 行**，对应 `m1.o` 的 4 处和 `m2.o` 的 3 处（每行 1 分，共 7 分）：

| 可重定位目标模块 | 引用偏移量 | 目标符号名 | 重定位类型 | 对应指令与偏移核对 |
|---|---|---|---|---|
| `m1.o` | **`0xb`** | `st_head` | `R_386_32` | `a: a1 00 00 00 00 mov 0x0,%eax`（`a1` 占 1 B，`0xa + 1 = 0xb`） |
| `m1.o` | **`0x3b`** | `st_head` | `R_386_32` | `3a: a1 00 00 00 00 mov 0x0,%eax`（`a1` 占 1 B，`0x3a + 1 = 0x3b`） |
| `m1.o` | **`0x52`** | `st_head` | `R_386_32` | `50: 8b 15 00 00 00 00 mov 0x0,%edx`（`8b 15` 占 2 B，`0x50 + 2 = 0x52`） |
| `m1.o` | **`0x60`** | `st_head` | `R_386_32` | `5f: a3 00 00 00 00 mov %eax,0x0`（`a3` 占 1 B，`0x5f + 1 = 0x60`） |
| `m2.o` | **`0x1c`** | `getbyte` | `R_386_PC32` | `1b: e8 fc ff ff ff call 1c`（`e8` 占 1 B，`0x1b + 1 = 0x1c`） |
| `m2.o` | **`0x2f`** | `.rodata`（格式串 `"%d"`） | `R_386_32` | `2e: 68 00 00 00 00 push $0x0`（`68` 占 1 B，`0x2e + 1 = 0x2f`） |
| `m2.o` | **`0x34`** | `printf` | `R_386_PC32` | `33: e8 fc ff ff ff call 34`（`e8` 占 1 B，`0x33 + 1 = 0x34`） |

**排雷检查**
- `m1.o` 偏移 `0x12: c7 45 f8 00 00 00 00 movl $0x0,-0x8(%ebp)` 是赋空指针常量 `0` 给 `pp`，**不是**符号引用，无需重定位。
- `m2.o` 偏移 `0x16: 68 ab 00 00 00 push $0xab` 是压入整型立即数 `0xab`，无需重定位。
- 为什么不填 `ST` 里的 `&ST[1]`、`&ST[2]` 以及 `st_head = ST`？因为它们位于 `.data` 节（记录在 `.rel.data`），而本题明确限定只列 **`.text` 节中**的重定位项。

关联阅读：[重定位与动态链接](/study/reloc) · 第 5 章课件 P68–76。
:::

---

## 六、虚拟内存、TLB 与数据 Cache 综合分析（共 20 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.254–264, 270–273, 284–293, 295–301</b><span class="depth">教材 6.4.2–6.4.6、7.2–7.5（TLB、分页、Cache 映射与访存链）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）：已知 IA-32 页大小为 4 KB（4096 字节），主存地址位数为 32 位。假设指令和数据有各自独立的 Cache，其中数据 Cache 的数据区大小为 4 KB，采用 4 路组相联映射、LRU 替换算法和回写（write-back）与写分配（write allocate）策略，主存块大小为 64 字节。系统使用一个包含 128 个页表项、采用 8 路组相联映射方式的 TLB。在链接后生成的可执行程序中，数组 `ST` 的虚拟起始地址为 `0x804c040`。系统中没有其他用户进程在执行。回答下列问题：
> 1. 在 32 位虚拟地址中，哪几位表示虚拟页号？虚拟页号中哪几位表示 TLB 组索引、哪几位表示 TLB 标记？（3 分）
> 2. 假设 `getbyte` 函数已经顺序访问了数组 `ST` 中的前 128 个结构元素，则在访问后续 128 个结构元素的过程中是否会发生缺页异常？为什么？（3 分）
> 3. 数组 `ST` 中第一个和最后一个结构所在主存块分别映射到数据 Cache 的哪一组？请给出计算过程。（4 分）
> 4. 假设程序执行到 `getbyte` 函数中偏移量为 `0x6` 的 `movb` 指令时，`EBP` 寄存器的值为 `0xbffff5d8`，则按照图中所给出的 `main` 函数调用 `getbyte` 函数时传递的实际参数值，`getbyte` 函数自执行偏移量 `0x19` 处的 `jmp` 指令到偏移量 `0x7d` 处的 `nop` 指令之间，对函数参数 `key` 和 `idx` 的访问是否会发生数据 Cache 缺失？请给出详细解释。（5 分）
> 5. 详细描述在 IA-32/Linux 平台上，CPU 在读取虚拟地址 `0x804c040` 处的字节内容过程中的地址转换和存储访问过程。（5 分）

::: details 展开非官方自拟详解（20 分）
### (1) 虚拟地址与 TLB 字段划分（3 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.287–290</b><span class="depth">教材 7.2.4（快表 TLB 字段切分）</span></p>

- 页大小 $4\text{ KB} = 2^{12}\text{ B}$ → 低 12 位（**bit 11~0**）为页内偏移，**高 20 位（bit 31~12）表示虚拟页号（VPN）**。
- TLB 共 128 项、8 路组相联 → 组数为 $\dfrac{128}{8} = 16 = 2^4$ 组 → **TLB 组索引占虚页号的低 4 位**（即 32 位虚拟地址的 **bit 15~12**）。
- **TLB 标记占虚页号的高 16 位**（即 32 位虚拟地址的 **bit 31~16**）。

### (2) 访问后 128 个结构元素是否发生缺页异常？（3 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.284–287</b><span class="depth">教材 7.2.2–7.2.3（分页与缺页判断）</span></p>

- **两种常见答题口径（考场建议写清前提）**：
  - **情形 A（结合 `m1.c` 完整代码，`st_head` 紧邻 `ST` 位于 `0x0804d040`）**：`st_head` 已位于虚页 `0x0804d`，而循环进入前已读取 `st_head`，早已将 `0x0804d` 页调入主存，因此访问后 128 个元素**不会发生缺页异常**（详见 [分段、分页与 TLB](/study/vm#_4-2-历年真题精讲-tlb-切分、跨页缺页与越界段错误)）；
  - **情形 B（仅孤立看待 `ST`、按需调页且第二页尚未装入）**：**会发生 1 次缺页异常**。
- **计算依据**：`sizeof(struct Record) = 16 B = 0x10 B`，`ST` 起始虚拟地址为 `0x0804c040`（未按 4 KB 页对齐，页内偏移 `0x040 ≠ 0`）。
  - 前 128 个元素 `ST[0] ~ ST[127]`：占 $128 \times 16 = 2048\text{ B} = \text{0x800 B}$，地址范围 **`0x0804c040 ~ 0x0804c83f`**，全部位于虚页 **`0x0804c`**。
  - 后续 128 个元素 `ST[128] ~ ST[255]`：地址范围 **`0x0804c840 ~ 0x0804d03f`**。其中 `ST[128] ~ ST[251]`（`0x0804c840 ~ 0x0804cfff`）仍在已装入的虚页 `0x0804c` 中，但最后 4 个元素 **`ST[252] ~ ST[255]`（`0x0804d000 ~ 0x0804d03f`）跨入了虚页 `0x0804d`**。若该页此前尚未被 `st_head` 预载，则首次访问 `ST[252]`（`0x0804d000`）时触发 **1 次缺页异常**。

### (3) `ST[0]` 与 `ST[255]` 映射到数据 Cache 的哪一组？（4 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.254–261, 293</b><span class="depth">教材 6.4.2、7.3.3（Cache 映射与页内偏移）</span></p>

- 先划分数据 Cache 地址：数据区 4 KB、块大小 64 B → 总行数 $= \dfrac{4096}{64} = 64$ 行；4 路组相联 → 组数 $= \dfrac{64}{4} = 16 = 2^4$ 组。
  - 块内地址占 **6 位**（bit 5~0），组索引占 **4 位**（bit 9~6），标记占 **22 位**（bit 31~10）。
  - 因 $4 + 6 = 10 \le 12$，组索引完全位于 12 位页内偏移（VPO）中，虚拟地址 bit 9~6 与物理地址完全相同，可直接用虚拟地址求组号。
- **第一个结构 `ST[0]`**：地址 `0x0804c040 ~ 0x0804c04f`，低 12 位 `0x040 = 0000 01 00 0000₂`，bit 9~6 为 `0001₂ = 1` → 映射到数据 Cache **第 1 组**。
- **最后一个结构 `ST[255]`**：起始地址 `0x0804c040 + 255 × 16 = 0x0804c040 + 0xff0 = 0x0804d030`（范围 `0x0804d030 ~ 0x0804d03f`），低 12 位 `0x030 = 0000 00 11 0000₂`，bit 9~6 为 `0000₂ = 0` → 映射到数据 Cache **第 0 组**。

### (4) 对参数 `key` 和 `idx` 的访问是否发生数据 Cache 缺失？（5 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.261–264, 270–273</b><span class="depth">教材 6.4.3、6.4.6（LRU 替换与程序局部性）</span></p>

- **结论**：在偏移 `0x19` 到 `0x7d` 之间，对参数 **`key` 和 `idx` 均不会发生数据 Cache 缺失**。
- **三步严密证明**：
  1. **定位参数与局部变量所在主存块与 Cache 组**：
     已知 `EBP = 0xbffff5d8`，算出 `getbyte` 栈帧中各成员的地址：
     - `b`（`ebp-9`）= `0xbffff5cf`、`pp`（`ebp-8`）= `0xbffff5d0`、`p`（`ebp-4`）= `0xbffff5d4`、旧 `EBP`（`ebp`）= `0xbffff5d8`、返回地址（`ebp+4`）= `0xbffff5dc`、**`key`（`ebp+8`）= `0xbffff5e0`**、**`idx`（`ebp+12`）= `0xbffff5e4`**。
     - 它们**全部落在同一个 64 B 主存块 `0xbffff5c0 ~ 0xbffff5ff`** 中。该块低 12 位 `0x5c0 = 0101 11 00 0000₂`，bit 9~6 为 `0111₂ = 7` → 映射到数据 Cache **第 7 组**。
     - 在到达偏移 `0x19` 之前，`main` 压入实参 `0x2`、`0xab` 与返回地址、`getbyte` 压入旧 `EBP` 并初始化 `b`、`p`、`pp`，因采用**写分配（Write Allocate）**，该栈块 `0xbffff5c0` 早已装入第 7 组。
  2. **参数 `idx` 的访问情况**：
     结合第四题 `(2)` 可知，由于 `main` 传入实参 `key = 0xab (+171)`，而 `p->key` 经 `movsbl` 符号扩展后恒落在 `[-128, +127]`，`if (p->key == key)` 在整个循环中**一次都不会成立**，因此 `0x2c: mov 0xc(%ebp),%eax` **根本不会执行**（对 `idx` 发生 0 次访存，自然 0 次缺失）。
  3. **参数 `key` 在 4 路 LRU 替换下的保活证明**：
     循环遍历全部 256 个 `ST` 元素期间，`key` 在 `0x24: cmp %eax,0x8(%ebp)` 被读取 256 次。排查 `ST[0..255]`（共 64 个 64 B 块），恰好有 **4 个块**（`0x0804c1c0`、`0x0804c5c0`、`0x0804c9c0`、`0x0804cdc0`）也映射到第 7 组，加上栈块共 5 个块竞争 4 路组，必然发生替换。
     但因为每遍历 1 个元素都会在 `0x1b` 读 `p`、`0x24` 读 `key`、`0x66~0x75` 反复读写 `p` 和 `pp`（全在栈块 `0xbffff5c0` 中），**每当新 `ST` 块到来需要触发第 7 组替换时，栈块 `0xbffff5c0` 刚刚被访问过，始终处于最近使用（MRU）位置**；按 **LRU** 策略被逐出的永远是之前用过的旧 `ST` 块（如 `0x0804c1c0`），栈块绝不会被替换出第 7 组。因此对 `key` 的 256 次访问全部命中（0 次缺失）。

### (5) 读取虚拟地址 `0x0804c040` 的完整地址转换与访存过程（5 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.290–293, 295–301</b><span class="depth">教材 7.3、7.5（段页式地址转换与 Cache 访存）</span></p>

1. **分段（逻辑地址 → 线性地址）**：IA-32/Linux 平坦段模式下数据段基址为 0，直接得到 32 位线性（虚拟）地址 `0x0804c040`（`0000100000 0001001100 000001000000₂`）。
2. **分页与 TLB 查询（线性地址 → 物理地址）**：虚页号 VPN = `0x0804c`（高 20 位），页内偏移 VPO = `0x040`（低 12 位）。
   - MMU 用 VPN 低 4 位 `0xc`（第 12 组）索引 8 路组相联 TLB，并将高 16 位 `0x0804` 与该组 8 个有效表项的标记比较：
   - 若 TLB 命中且权限合法，直接取出 20 位物理页框号（PPN）；
   - 若 TLB 缺失，则硬件依据 `CR3` 查 IA-32 二级页表：先以高 10 位页目录索引 `0x020`（第 32 项）找到页表基址，再以中 10 位页表索引 `0x04c`（第 76 项）读取页表项（PTE）。若存在位 `P = 1`，取 PPN 并填入 TLB；若 `P = 0`，触发 14 号缺页异常陷入内核调页，完成后重执行该指令。
   - 将 20 位 PPN 与 12 位 VPO `0x040` 拼接为 32 位物理地址。
3. **查数据 Cache 与读字节**：
   - 将物理地址分为 22 位标记（bit 31~10）、4 位组索引（`0001₂ = 1`，第 1 组）和 6 位块内偏移（`000000₂ = 0`，第 0 字节）。
   - 查询数据 Cache 第 1 组的 4 路：若某路有效位为 1 且标记匹配（命中），则取出块内第 0 字节送给 CPU（值为 `ST[0].key = 0x12`）并更新 LRU 位；若缺失，则按物理地址从主存读出整个 64 B 块装入第 1 组（若 4 路已满按 LRU 选牺牲块；因采用**回写**策略，若牺牲块脏位为 1 须先写回主存），置有效位 1、清脏位、更新标记与 LRU，并将第 0 字节返回 CPU。

关联阅读：[分段、分页与 TLB](/study/vm) · [Cache 映射与命中率](/study/cache) · [从取指到写回](/study/walk)。
:::

---

## 七、`printf` 执行全过程（9 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.345–348, 372–398</b><span class="depth">教材 8.3.3、9.2–9.3（系统调用与 I/O 软件层次）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）：具体描述所示程序执行 `printf` 函数的整个过程（包括从调用 `printf` 库函数开始、对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等，150 字左右）。（9 分）

::: details 展开非官方自拟详解（9 分）
> **标准参考范文（约 210 字，覆盖全采分点）**
>
> `main` 调用标准 C 库函数 `printf("%d", c)` 时（注：动态链接首次调用会先经共享库绑定，今年复习课已划掉 `*5.5.4` GOT/PLT 细节，考场可略写），`printf` 按 `"%d"` 将整数 `-1` 格式化为字符串 `"-1"` 写入 `stdout` 用户缓冲区，在满足刷新条件（或进程退出刷新缓冲区）时调用系统调用封装函数 `write()`。封装函数用 `mov` 指令将系统调用号 `4` 装入 `EAX`，并将标准输出描述符 `1`、缓冲区首址和字节数装入 `EBX`、`ECX`、`EDX`，随后执行陷阱指令 `int $0x80` 从用户态（`CPL=3`）陷入内核态（`CPL=0`）。硬件切换内核栈、保护断点并查 IDT `0x80` 号门转入 `system_call`，内核按系统调用号 `4` 查系统调用表转入 `sys_write` 服务例程，自顶向下经**设备无关软件层（VFS）**、**终端/显示设备驱动程序**及**中断服务程序**将字符串输出至屏幕，最后恢复用户态上下文并返回。

关联阅读：[文件与系统调用](/study/io) · [重定位与动态链接](/study/reloc)。
:::

---

## 八、选择题逐题精练（每小题 2 分，共 10 分）

### 八.(1) `int` 截断为 `unsigned short`（2 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.30–32, 48–49</b><span class="depth">教材 2.2.2（表 2.3）、2.6.3（截断与类型转换）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）：考虑以下 C 语言代码：
> ```c
> int i = -137;
> unsigned short usi = i;
> ```
> 执行上述程序段后，`usi` 的值是（ ）。
> A. $2^{32}-137$　　B. $2^{31}-137$　　C. $2^{16}-137$　　D. $2^{15}-137$

::: details 展开非官方自拟详解（答案：C）
32 位 `int` 赋值给 16 位 `unsigned short` 时直接截断保留低 16 位，并按无符号整数解释，等价于模 $2^{16}$ 运算：$(-137) \bmod 2^{16} = \mathbf{2^{16} - 137} = 65399$（`0xff77`）。故选 **C**。
:::

### 八.(2) 16 位无符号乘法 `mulw %bx`（2 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.85–89, 99–103</b><span class="depth">教材 3.2.2、3.3.2（寄存器与乘法指令）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）：假设 `R[eax] = 0000 01F3H`，`R[ebx] = EF89 0010H`，执行指令 `mulw %bx` 后，寄存器内容变化为（ ）。
> A. `R[eax] = 0000 0000H, R[dx] = 1F30H`　　B. `R[eax] = 0000 1F30H, R[dx] = 0000H`
> C. `R[eax] = 0000 1F30H, R[bx] = 0000H`　　D. `R[eax] = 0000 1F30H，其余不变`

::: details 展开非官方自拟详解（答案：B）
`mulw %bx` 计算 16 位无符号乘积 $R[\text{dx}]:R[\text{ax}] \leftarrow R[\text{ax}] \times R[\text{bx}]$：$\text{01F3H} \times \text{0010H} = \text{0000 1F30H}$。故 `AX = 1F30H`（`EAX` 高 16 位保持不变，得 `0000 1F30H`），且硬件同时把乘积高 16 位 `0000H` 写入 `DX`（注意 D 项“其余不变”漏了 `DX` 被改写）。故选 **B**。
:::

### 八.(3) `cmpl` 与 `jle` 执行流判定（2 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.105–110</b><span class="depth">教材 3.3.4（条件码与跳转指令）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）：指令序列如下（左边为指令地址，中间为机器代码，右边为汇编指令）：
> ```text
> 804866c:  39 c2    cmpl %eax, %edx
> 804866e:  7e f8    jle  xxxxxxxx
> ```
> 若执行到上述 `cmpl` 指令时，`R[edx] = 78`，`R[eax] = 66`，则 `jle` 指令执行后将会执行（ ）处指令。
> A. `8048670`　　B. `8048668`　　C. `8048664`　　D. `8048662`

::: details 展开非官方自拟详解（答案：A）
- AT&T 语法 `cmpl %eax, %edx` 计算 $R[\text{edx}] - R[\text{eax}] = 78 - 66 = +12 > 0$（`ZF=0, SF=0, OF=0`）。
- `jle`（有符号 $\le$，操作码 `0x7e`）不满足跳转条件，程序**顺序执行下一条指令**。
- `804866e` 处 `7e f8` 占 2 字节，因此下一条指令地址为 `0x804866e + 2 = 0x8048670`。
- （对照旧卷彩蛋：2019 秋十.5 同款题误将 `7e` 印成 `jbe`，本题已修正为正确的 `jle`；若条件成立则会跳往 `0x8048670 + (-8) = 0x8048668`）故选 **A**。
:::

### 八.(4) 静态二维数组与指针数组地址（2 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.150–155</b><span class="depth">教材 4.3.1（二维数组与指针数组）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）：假定静态 `int` 型二维数组 `b` 和指针数组 `pb` 的声明如下：
> ```c
> static int b[4][4] = { {2,9,-1,5}, {3,1,-6,2}, {0,23,0,10}, {0,20,3,12} };
> static int *pb[4] = { b[0], b[1], b[2], b[3] };
> ```
> 若 `b` 的首地址为 `0x8049820`，则 `&pb[2]` 和 `pb[2]` 分别是（ ）。
> A. `0x8049868`、`0x8049860`　　B. `0x8049884`、`0x8049840`
> C. `0x8049868`、`0x8049840`　　D. `0x8049884`、`0x8049868`

::: details 展开非官方自拟详解（答案：C）
- 二维数组 `b[4][4]` 共 $4 \times 4 = 16$ 个 `int`，占 $16 \times 4 = 64 = \text{0x40 B}$，因此紧邻其后的 `pb` 首地址 `&pb[0] = 0x8049820 + 0x40 = 0x8049860`。
- **`&pb[2]`**：IA-32 每个指针占 4 B，故 `&pb[2] = 0x8049860 + 2 × 4 = 0x8049868`。
- **`pb[2]`**：由初始化表知 `pb[2] = b[2]`（第 2 行首地址，每行 4 个 `int` 占 16 B = `0x10 B`），故 `pb[2] = 0x8049820 + 2 × 0x10 = 0x8049840`。
故选 **C**。
:::

### 八.(5) 异常分类：不属于“故障”的异常（2 分）

<p class="book-pg exam"><span class="lvl">翻纸书</span><b class="pg">P.332–336</b><span class="depth">教材 8.2.2（异常与中断分类）</span></p>

> **原题**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 卷 P4</a>）：以下选项中，**不属于**“故障”类的异常是（ ）。
> A. 非法指令操作码　　B. 整数除 0　　C. 缺页　　D. 断点设置

::: details 展开非官方自拟详解（答案：D）
- **故障（Fault）**：执行指令时检测到错误，处理后通常返回**当前出错指令**重执行（如非法操作码、整数除 0、缺页、段故障）。
- **陷阱（Trap）**：有意安排的自陷操作，处理后返回**下一条指令**（如系统调用 `int $0x80`、调试**断点设置** `int 3`）。
故选 **D**。
:::

---

## 2014 / 2015 / 2016 / 2019 旧卷分题选练与迁移点

南大 ICS 历年真题具有极强的“母题演化”规律——上面三份核心卷（官方样卷、2023 秋、2021 秋）里的绝大多数压轴设计，都可以在 2014–2019 旧卷中找到清晰的源头与补充变式。不必把四份旧卷从头刷到尾，按下面这张**高价值精选表**定向突破即可：

| 年份与原卷 | 推荐精选原题（含物理页） | 学长全解直达 | 对应讲义 | 核心考点与向新卷的迁移点 |
|---|---|---|---|---|
| **2014 秋**<br>（2013 级） | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">二（P1）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">三（P1–2）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">五（P2）</a> | <a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">全解 P207–211</a> | [二进制、补码与类型](/study/bits)、[条件码与控制流](/study/flow) | `-100` 的补码 vs IEEE 754 单精度小端对比；用反汇编指令长度不等举证 IA-32 为 CISC；**带电路图**推导 `cmpl` 内部减法器 `Sub=1` 生成 `OF/CF/ZF/SF`。 |
| **2014 秋**<br>（2013 级） | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">八（P3–4）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">九（P4）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">十一（P4–5）</a> | <a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">全解 P214–218</a> | [Cache 映射与命中率](/study/cache)、[ELF、符号与加载](/study/elf) | 400 B 非对齐数组 `a[100]` 跨 7 个 Cache 组（第 27~33 组）与命中率 `93%`（样卷九与 2023 三.1 非对齐 `+1` 规律的鼻祖）；`.symtab` 5 列填表与 `#include <stdio.h>` 作用。 |
| **2015 秋**<br>（2014 级） | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">一（P1）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">三（P3–4）</a> | <a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">全解 P220–227</a> | [外设、总线与 DMA](/study/devices)、[重定位与动态链接](/study/reloc) | 5 道基础概念简答（DMA、陷阱指令、重定位原因、异常控制流原因、快表）；`main.c`/`guess.c` 同名局部变量遮蔽全局变量的符号解析。 |
| **2015 秋**<br>（2014 级） | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">四（P4）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">五（P4）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">六（P5）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">七（P5–6）</a> | <a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">全解 P228–235</a> | [Cache 映射与命中率](/study/cache)、[从取指到写回](/study/walk)、[文件与系统调用](/study/io) | **必刷三绝**：① 题五矩阵求和 `ROWS/COLS` 直接映射冲突抖动（2023 四.3 的直接母题）；② 题六 `067AH → 4AH` 完整手查 TLB+页表+L1 Cache（同作业 7.4）；③ 题七 `stdout` 行缓冲 vs `stderr` 无缓冲的 3 段输出对比。 |
| **2016 秋**<br>（2015 级） | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">一–四（P2）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">十（P3–4）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">十一（P4）</a> | <a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">全解 P236–245</a> | [浮点数与舍入](/study/float)、[Cache 映射与命中率](/study/cache)、[进程、异常与中断](/study/exception) | 无符号 `inval=0` 引发 `inval-1` 下溢死循环 + `Ctrl+C` 外部中断；**全旧卷最强浮点题**（`float` 24 位有效位舍入变大、输入 127 舍入右规溢出成 `+inf = 0x7f800000`）；代码 Cache 跨两块但与 `main` 同块导致 **0 或 1 次**缺失；整数溢出无 `INTO` 故不陷入内核。 |
| **2019 秋**<br>（2018 级） | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">二、四、五（P2–3）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">六、七（P3）</a> | <a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">全解 P256–261</a> | [函数调用与栈帧](/study/stack)、[重定位与动态链接](/study/reloc)、[进程、异常与中断](/study/exception) | 栈上数组 `a[2]` 越界踩坏相邻 `double d[0]` 直到触发 `Segmentation fault`；**旧卷 13 号 `#GP` 答案与 14 号 `#PF` 的辨析来源**（直接关联 2023 五）；`call fun` 负相对偏移 `0xffffffc2` 计算。 |
| **2019 秋**<br>（2018 级） | <a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">八（P3–4）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">九（P4）</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">十（P4）</a> | <a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">全解 P261–266</a> | [Cache 映射与命中率](/study/cache)、[重定位与动态链接](/study/reloc)、[主存、芯片与磁盘](/study/hardware) | 代码 Cache 在 `j=0` 必不缺失（与 `main` 开头同块）vs `j=1` 调用 `printf` 后可能被替换导致缺失；首次 vs 第 2 次 `printf` 的 **PLT/GOT 延迟绑定**对比；选择题十.3（`subw` 标志）、十.7（7200 RPM 磁盘平均读扇区时间 `12.29 ms`）。 |

### 四大高频迁移脉络速览

1. **数组非对齐边界的 `+1` 规律**：2014 秋八（Cache 跨 7 组）→ 官方样卷九（Cache 跨 33 组）→ 2021 秋六(2)（后 128 项跨页触发 1 次缺页）→ 2023 秋三.1（4 MB 数组跨 1025 页）。只要首地址低 6 位（对 64 B 块）或低 12 位（对 4 KB 页）不为 `0`，务必用 `末块/页号 - 首块/页号 + 1` 计算。
2. **数据局部性与组冲突抖动**：2015 秋五（直接映射 `src/dst` 同组抖动）→ 2023 秋四.3（8 路组相联列优先 4096 B 步长恰好撞上 2048 B 映射周期）。遇到矩阵/二维数组题，先算**步长**与<strong>组数 × 块大小（映射周期）</strong>的整除关系。
3. **动态链接与 I/O 系统调用合流**：官方样卷十（`fread` → `read`）→ 2019 秋九（首次 `printf` 延迟绑定 PLT/GOT + `write`）→ 2021 秋七（`printf` 150 字全链路）→ 2023 秋六.9（`gets` 6 层软件顺序）。
4. **越界写与 `Segmentation fault` 机理**：2019 秋五（栈数组越界）→ 2023 秋三.2 与五（强弱符号大小错配导致数据段越界写）。务必写全“硬件检测（`#PF` 14 号写 `CR2` / 广义 `#GP` 13 号）→ 硬件响应（切内核栈、保断点、查 IDT）→ 内核处理（判非法发 `SIGSEGV`）”。

---

## 跨卷迁移自测

::: qa 迁移自测 1（融合 2021 秋四.2 与 2016 秋二）：如果把 2021 秋 `m1.c` 中 `struct Record` 的 `char key;` 改成 `unsigned char key;`，`m1.o` 偏移 `0x21` 处的指令会发生什么变化？此时 `printf("%d", c)` 输出什么？
1. 将 `key` 改为 `unsigned char` 后，读取 `p->key` 转为 `int` 时只需零扩展，不再需要 `0x21` 处的符号扩展指令 `movsbl %al,%eax`（`0x1e` 的 `movzbl (%eax),%eax` 已经完成零扩展）。
2. 遍历到 `ST[255]` 时，`(int)(unsigned char)0xab = 0x000000ab = +171`，与实参 `key = 0xab` 匹配成功。程序取出 `b = ST[255].data.b[2] = 0x45`（二进制最高位为 0，十进制 `69`）返回并打印 **`69`**。（另外 `ST[255]` 还会被挪到链表头成为新的 `st_head`）
:::

::: qa 迁移自测 2（融合 2016 秋四与 2021 秋二.4）：为什么 2016 秋中把 `1 + 2 + ... + 2²⁴ = 2²⁵ - 1` 存入 32 位 `float` 会变成 `33554432.0`（大 1），而 2021 秋二(4) 的 `626,541,768` 存入 64 位 `double` 却能一字不差地精确表示？
- 32 位 `float` 的尾数含隐藏位只有 **24 位有效二进制数字**；$2^{25}-1$ 需要 25 个 `1`，第 25 位舍入产生向高位的进位，向上舍入成 $2^{25} = 33\,554\,432$。
- 64 位 `double` 的尾数含隐藏位高达 **53 位有效二进制数字**，可以**精确无损表示任意 32 位 `int`**（因为 $32 < 53$）；`626,541,768` 只需 30 位二进制，远在 `double` 精确表示范围内。
:::

<Finish id="paper21" />
