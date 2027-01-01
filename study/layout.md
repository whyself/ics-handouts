# 数组、结构体、对齐与越界防范

<FirstPass />

<dl class="sources chapter-sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.3–4.4（纸书 P.150–170）</span>
    <span>第 4 章课件 P56–102</span>
    <span>复习课件 P20–21</span>
    <span>第 4 章作业答案</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">官方样卷四/八</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋二</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋一/六.3</a></span>
  </dd>
  <dt class="ex-must">必考</dt>
  <dd class="ex-line">① <b>结构体偏移与跨平台对齐</b>：<span class="tq">师言：“结构体存储布局/对齐肯定考”“64 位肯定会考，集中在数据表示、对齐、参数传递”</span><span class="ts">（教超 00:08, 25:48）</span>，只考 Linux（IA-32 最大 4B 含 double，x86-64 最大 8B，别漏 sizeof 尾补齐，<span class="ts">思源 08:16 / 录1221 41:03</span>，P.155–163）；② 常考<b>全局改局部数组变式</b>（<span class="ts">教超 27:12</span>）与大小端（<span class="tq">师言：“大小端看情况”</span><span class="ts">（教超 25:59）</span>）。</dd>
  <dt class="ex-skip">不考</dt>
  <dd class="ex-line muted"><span class="tq">师言：“肯定不会加 Windows”</span><span class="ts">（思源 08:24）</span>；联合体弱化（<span class="tq">师言：“一般结构考得多”</span><span class="ts">（录1221 39:23）</span>，P.158–160）；4.4 缓冲区溢出：<span class="tq">师言：“讲了半天，不一定考”</span><span class="ts">（思源 11:49）</span>（P.163–170）。</dd>
</dl>

<div class="chips">
  <span class="chip">指针算术与寻址</span>
  <span class="chip">多维数组与指针数组</span>
  <span class="chip">结构体与联合体</span>
  <span class="chip">跨平台边界对齐</span>
  <span class="chip">小端序判别</span>
  <span class="chip">缓冲区溢出与三层防范</span>
</div>

写 C 代码时，数组、结构体、联合体看起来像层次分明的高级数据结构；但编译成机器代码后，**内存里并没有“数组”或“结构体”这些标签，只有一排按字节连续编号的存储单元**。CPU 要读写第 `i` 个元素或某个字段，靠的只有一个动作：**用基址、下标、元素宽度和成员偏移算出目标字节的有效地址（EA）**。本节顺着这条主线，从[寻址公式](/study/asm)出发，把复杂数据类型在内存里的排布、对齐规则、端序特征与越界风险串起。

---

## 一、指针算术与一维数组

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.3.1（纸书 P.150–155）</span>
    <span>第 4 章课件 P56–62</span>
  </dd>
</dl>

基本数据类型（如单个 `int`）可以放在寄存器里，但**数组是多个同类元素的集合，必须连续存放在内存中**。设数组 `T A[N]` 的首地址为 $x_A$，单个元素占 $L = \text{sizeof}(T)$ 字节，则第 $i$ 个元素 `A[i]`（$0 \le i < N$）的起始地址满足：

$$\text{Addr}(A[i]) = x_A + L \times i$$

这正好对应 IA-32 的比例变址寻址 `D(B, I, S)`（回顾[寄存器与寻址](/study/asm)）：只要元素宽度 $L \in \{1, 2, 4, 8\}$，CPU 一条指令就能同时完成乘法和加法。

::: def 指针算术的“按类型缩放”法则
如果 `ptr` 是 `T *` 类型指针，C 表达式 `ptr + i` 的数值**不是** `ptr + i` 字节，而是：

$$\text{ptr} + i \times \text{sizeof}(T)$$

正因如此，当 `ptr = &A[0]`（即 `ptr = A`）时，恒有 `&A[i] == ptr + i == A + i` 以及 `A[i] == *(A + i) == ptr[i]`。反过来，两个同类型指针相减 `p2 - p1` 得到的也不是字节差，而是相差的**元素个数** $(\text{addr}(p_2) - \text{addr}(p_1)) / \text{sizeof}(T)$。
:::

### 静态数组 vs 局部数组：首址从哪里来？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.150–153</b><span class="depth"><span class="tq">师言：“经典变式：全局数组改局部数组，多基址寄存器 EBP/ESP + 栈帧偏移，改参数增传参开销”</span><span class="ts">（教超 27:12–29:15）</span></span></p>

同样是一维数组 `int buf[2] = {10, 20};`，定义在函数外（或加 `static`）与定义在函数内（非静态 `auto` 局部数组），在机器级代码中的定位方式截然不同（课件 P57、P59）：

| 数组存储类别 | 内存区域 | 首址如何确定 | 常见访存指令示例（设 `i` 在 `%ecx`） |
| --- | --- | --- | --- |
| 全局数组 / `static` 局部数组 | 可读可写数据段（`.data` / `.bss`） | 链接阶段确定固定的**绝对虚拟地址** | `addl 0x08049908(,%ecx,4), %eax`（位移即首址，无基址寄存器） |
| 非静态 `auto` 局部数组 | 当前函数的**用户栈帧** | 运行时相对 `%ebp`（或 `%esp`）的固定负偏移 | 先 `leal -8(%ebp), %edx` 取首址，再 `addl (%edx,%ecx,4), %eax` |

### 读懂数组与指针表达式：区分 `movl` 与 `leal`

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.151–152</b><span class="depth">课件重点（表 4.3） · 分清 movl 访存取值 vs leal 只算有效地址</span></p>

教材表 4.3（纸书 P.151–152） 和 课件 P61–62 给出了最容易考混淆的一组表达式。假设 `int A[N]` 的首地址 $S_A$ 在 `%ecx` 中，下标 `i` 在 `%edx` 中，结果存入 `%eax`：

| C 表达式 | 结果类型 | 含义（取值还是算地址？） | 对应 IA-32 指令 | 是否访存 |
| --- | --- | --- | --- | --- |
| `A` | `int *` | 数组首地址 $S_A$ | `movl %ecx, %eax` | 否 |
| `*A` 或 `A[0]` | `int` | 读首地址处的 4 字节整数 | `movl (%ecx), %eax` | **是** |
| `A[i]` | `int` | 读 $S_A + 4i$ 处的 4 字节整数 | `movl (%ecx,%edx,4), %eax` | **是** |
| `&A[i]` 或 `A + i` | `int *` | 只算地址 $S_A + 4i$，不读内容 | `leal (%ecx,%edx,4), %eax` | 否 |
| `A[i + 3]` | `int` | 读 $S_A + 4i + 12$ 处的 4 字节整数 | `movl 12(%ecx,%edx,4), %eax` | **是** |
| `&A[i + 3]` | `int *` | 只算地址 $S_A + 4i + 12$ | `leal 12(%ecx,%edx,4), %eax` | 否 |
| `*(A + i) + 3` | `int` | 先读 `A[i]`，再给**数值**加 3 | `movl (%ecx,%edx,4), %eax` 后 `addl $3, %eax` | **是** |

::: warn 常见混淆：括号放在 `leal` 里不访存
看到 `leal 12(%ecx,%edx,4), %eax` 时，千万别被圆括号骗了——`lea`（Load Effective Address）只做括号里的地址算术 $R[\text{ecx}] + 4 \cdot R[\text{edx}] + 12$，**不会**去读内存，也不会修改 EFLAGS 标志位。
:::

::: exam 官方样卷第八题 · 全局数组改成局部数组后指令怎么变？
**题干背景**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷第 1、3 页</a>）：原程序中 `INDEX rec_idx[256];` 是全局变量（每个 `INDEX` 占 8B，首址 `0x804a060`），`sort()` 中第 8 行读取 `rec_idx[i].key` 的指令是：
```text
804854c:  movzbl 0x804a060(,%eax,8), %edx
```
**问题**：若把 `rec_idx` 改为 `main` 内的局部变量：
1. `sort` 函数原型如何改？
2. 程序指令条数增加还是减少？为什么？
3. 在 `sort` 中如何获得 `rec_idx` 首址？`0x804854c` 处指令如何变化？
4. 若分别定义为非静态局部数组 `INDEX rec_idx[256]` 和静态局部数组 `static INDEX rec_idx[256]`，它们各自存放在进程虚存空间的何处？

**逐步推导**：
1. 局部数组作用域仅限 `main`，`sort` 无法直接通过全局符号访问它，必须把数组首址作为指针参数传入：`void sort(INDEX *rec_idx);`（或 `void sort(INDEX rec_idx[]);`，也可顺带传入 `rec_num`）。
2. **指令条数会增加**。因为原来无参调用，现在 `main` 调用 `sort` 前必须执行额外指令把数组首址压栈（或装入参数寄存器），且 `sort` 内部也需先从栈帧读取该指针参数。
3. IA-32 下第 1 个入口参数位于 `8(%ebp)`（详见[函数调用与栈帧](/study/stack)），所以先取首址到基址寄存器（例如 `%ecx`），再改用基址加比例变址寻址：
   ```text
   movl   8(%ebp), %ecx          # 从第 1 个参数取出 rec_idx 首地址
   movzbl (%ecx,%eax,8), %edx    # 原绝对位移 0x804a060 换成基址寄存器 %ecx
   ```
4. **存放位置对照**：
   - 非静态局部数组 `INDEX rec_idx[256]`：存放在**用户栈区**（具体位于 `main` 函数的栈帧中）；
   - 静态局部数组 `static INDEX rec_idx[256]`：虽作用域仍局限于 `main`，但生存期贯穿整个程序，存放在**可读可写数据段**（未初始化对应 `.bss` 节）。
:::

---

## 二、多维数组与指针数组

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.3.1（纸书 P.150–155）</span>
    <span>第 4 章课件 P63–64</span>
  </dd>
</dl>

### 1. 二维与三维数组：按行优先拉平

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.153–154</b><span class="depth">历年高频（2021 秋八.4 / 2023 秋四） · 行优先 &amp;A[i][j]=xA+L(i·C+j)</span></p>

内存本质上是一维字节序列。C 语言把二维数组 `T A[R][C]` 看作“有 `R` 个元素的一维数组，每个元素本身是长度为 `C` 的一维数组”，按<strong>行优先（Row-major）</strong>顺序紧挨着存放：先放第 0 行的 `A[0][0]..A[0][C-1]`，再放第 1 行的 `A[1][0]..A[1][C-1]`，依此类推。

因此，`A[i][j]` 之前恰好完整排了 `i` 行（共 $i \times C$ 个元素）外加当前行的前 `j` 个元素：

$$\text{Addr}(A[i][j]) = x_A + \text{sizeof}(T) \times (i \times C + j)$$

同理，三维数组 `T A[L][M][N]` 的地址公式为：

$$\text{Addr}(A[i][j][k]) = x_A + \text{sizeof}(T) \times \big((i \times M + j) \times N + k\big) = x_A + \text{sizeof}(T) \times (M N \cdot i + N \cdot j + k)$$

::: prin 为什么声明二维数组形参时可以省行数，绝不能省列数？
看地址公式 $x_A + \text{sizeof}(T) \times (i \times C + j)$：**算地址根本用不到总行数 `R`，但必须知道每行长度 `C`**。所以 C 允许写 `int a[][4]`，却不能写 `int a[2][]`。同理，若编译后反汇编里出现 `63*i + 9*j + k`（例如 第 4 章习题 17），立刻就能反推出 $N = 9$、$M = 63 / 9 = 7$，再结合 `sizeof(a)` 总字节数除以 $M \times N \times \text{sizeof}(T)$ 就算出第一维 $L$。
:::

::: exam 2023 秋一.2 与一.4 · 二维结构体数组地址与小端内容推导
**题干**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋第 1–2 页</a>）：IA-32/Linux 平台，`test.c` 定义：
```c
struct R { short n1, n2; } ar[1024][1024];

void test() {
    int i, j;
    for (i = 0; i < 1024; i++)
        for (j = 0; j < 1024; j++) {
            ar[i][j].n1 = j;
            ar[i][j].n2 = i | 0xc000;
        }
}
```
已知数组 `ar` 首址为 `0x804c040`。

**【一.2】`ar[4][4]` 存放在哪些虚拟地址？各字节的十六进制内容是什么？**
1. **算元素宽度**：`struct R` 含两个 `short`（各占 2B、按 2B 对齐），无填充，故 $\text{sizeof}(\text{struct } R) = 4\text{ B}$。
2. **算线性下标与字节偏移**：
   $$\text{线性下标} = 4 \times 1024 + 4 = 4100 = \text{0x1004}$$
   $$\text{字节偏移} = \text{0x1004} \times 4 = \text{0x4010}$$
   $$\text{起始虚拟地址} = \text{0x0804c040} + \text{0x4010} = \text{0x08050050}$$
   该元素占 4 个连续字节：**`0x08050050`、`0x08050051`、`0x08050052`、`0x08050053`**。
3. **按小端序填内容**（当 `i = 4, j = 4`）：
   - `ar[4][4].n1 = 4 = 0x0004`，位于低 2 字节（偏移 `+0`, `+1`），小端存放为 **`04`**（`0x08050050`）、**`00`**（`0x08050051`）；
   - `ar[4][4].n2 = 4 | 0xc000 = 0xc004`，位于高 2 字节（偏移 `+2`, `+3`），小端存放为 **`04`**（`0x08050052`）、**`c0`**（`0x08050053`）。

**【一.4】`ar[i][j].n2 = i | 0xc000` 对应 `test.o` 哪几条指令？逐条解释**
`test.o` 反汇编中外层 `i` 在 `%esi`，内层 `j` 在 `%ebx`，该语句对应 `0x24`–`0x33` 共 7 条指令：
```text
24:  89 f0                   mov    %esi, %eax             # eax = i
26:  66 0d 00 c0             or     $0xc000, %ax           # ax = (short)i | 0xc000（准备右值）
2a:  89 c2                   mov    %eax, %edx             # edx = i | 0xc000（暂存右值，腾出 eax）
2c:  89 f0                   mov    %esi, %eax             # eax = i
2e:  c1 e0 0a                shl    $0xa, %eax             # eax = i << 10 = i * 1024（因为列数 C=1024=2^10）
31:  01 d8                   add    %ebx, %eax             # eax = i * 1024 + j（一维线性下标）
33:  66 89 14 85 02 00 00 00 mov    %dx, 0x2(,%eax,4)      # 将 dx(2B) 写入 ar首址 + 4*(1024*i+j) + 2
```
> 留意两处细节：① 编译器把乘 `1024` 优化成了左移 10 位 `shl $0xa`；② 链接前 `ar` 首址未知，因此 `0x33` 处位移只先填成员 `n2` 的结构内偏移 `0x2`（重定位后链接器会把 `ar` 首址加上去，详见[重定位与动态链接](/study/reloc)）。

**延伸联动（2023 秋一.7）**：`main.c` 里把同一块内存当成 `float ar[0x100000]` 读取 `ar[0x2000]`。因为 $0\text{x}2000 = 8192 = 8 \times 1024 + 0$，恰好对应 `ar[8][0]`（`n1 = 0x0000`，`n2 = 0xc008`），内存中 4 字节依次是 `00 00 08 c0`，小端合回 32 位 `float` 机器数 `0xc0080000` $= -1.0625 \times 2^1 = -2.125$，`printf("%f\n", f)` 默认 6 位小数输出 **`-2.125000`**（参见[浮点数与舍入](/study/float)）。
:::

### 2. 指针数组 vs 二维数组：一次访存还是两次访存？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.154–155</b><span class="depth">历年高频（2021 秋八.4） · 二维连续数组 1 次访存 vs 指针数组先读行指针再取值 2 次</span></p>

指针数组是“元素类型为指针的一维数组”，例如 `short *pn[2] = {num[0], num[1]};`（课件 P63–64）。虽然在 C 语法里它也能写成 `pn[i][j]`，看起来很像二维数组，但底层内存布局完全不同：

| 对比维度 | 二维数组 `short num[2][4]` | 指针数组 `short *pn[2]` |
| --- | --- | --- |
| 内存形态 | 整块连续区域，共 $2 \times 4 \times 2 = 16\text{ B}$ | 数组本体只存 2 个指针（IA-32 占 8B），各行可分散在不同位置，甚至**每行长度可以不同**（如 `char *argv[]`） |
| 读元素 `x[i][j]` 的访存次数 | **1 次访存**：直接算 `num + 2*(4*i + j)` 再读数据 | **2 次访存**：第 1 次读指针 `p = M[pn + 4*i]`，第 2 次再读数据 `M[p + 2*j]` |
| 典型场景 | 固定尺寸的规则矩阵 | 命令行参数 `argv[]`、字符串表、动态不规则行表 |

以 课件 P64 的 `s[i] += *pn[i]++;` 为例（`num` 为 `short` 二维数组，`pn` 为 `short *` 指针数组，设 `i` 在 `%ecx`，`s[i]` 在 `%ax`）：

```text
movl  pn(,%ecx,4), %edx     # 第 1 次访存：取指针 pn[i]（指针宽 4B，比例因子 4）
addw  (%edx), %ax           # 第 2 次访存：按指针解引用读 short（2B）累加到 %ax
addl  $2, pn(,%ecx,4)       # 后置 ++：让指针 pn[i] 向后移动 1 个 short = 2 字节。
```

::: qa 为什么上面最后一条是 `addl $2` 而不是 `addl $1` 或 `addl $4`？
因为 `pn[i]` 的类型是 `short *`，对它做 `++` 遵循指针算术，步长是它所指目标 `short` 的宽度（**2 字节**），而不是指针本身的宽度（4 字节），更不是数值 1。
:::

---

## 三、结构体、联合体与跨平台边界对齐

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.3.2–4.3.4（纸书 P.155–163）</span>
    <span>第 4 章课件 P66–87</span>
    <span>复习课件 P20–21</span>
  </dd>
</dl>

### 1. 结构体：成员偏移在编译期写死

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.155–158</b><span class="depth"><span class="tq">师言：“结构体存储布局/对齐肯定考”“像样卷里考的，要知道每一个成员变量的位置”</span><span class="ts">（教超 25:48 / 录1221 39:53）</span></span></p>

结构体（`struct`）把不同类型的字段打包在一起，**各成员按声明顺序依次存放**。编译器在编译阶段就能算出每个成员相对于结构体首地址的固定偏移量，生成代码时直接用“基址 + 位移”访问。

结构体作为函数参数时，有两种传参方式（课件 P67–70；注：IA-32 下第 1 个入口参数位于 `8(%ebp)`，栈帧传参细节见下一讲[函数调用与栈帧](/study/stack)）：
- **按地址传递（推荐）**：形参是 `struct cont_info *p`，调用者只传 4B（或 64 位下 8B）的首地址，被调函数通过 `movl 8(%ebp), %edx` 拿到指针后，再加成员偏移访问（如 `leal 8(%edx), %eax` 获取 `p->name` 首址）。开销极小，且修改成员对调用者可见。
- **按值传递**：调用者要把整个结构体所有成员**逐字节复制**到栈参数区，既耗时间又占栈空间，且函数内修改形参不会影响原变量。此时被调函数用 `leal 8(%ebp), %edx` 取得的是**栈上副本**的首址。

### 2. 联合体：共享同一块起始内存

<p class="book-pg weak"><span class="lvl">了解</span><b class="pg">纸书 P.158–160</b><span class="depth"><span class="tq">师言：“一般结构考得多，联合可能大家更容易搞晕……如果要考到的话”</span><span class="ts">（录1221 39:23, 41:33–42:28）</span> · 共享低字节</span></p>

联合体（`union`）的所有成员**偏移量全为 0**，共用同一段内存区域。其所占字节数等于**最大成员的大小**（若需对齐，还要向上取整到联合体最严格成员对齐边界的整数倍）。

联合体在 ICS 考试中主要有两大用途（课件 P72–74）：
1. **互斥字段节省空间**：例如树节点中叶子节点只存数据、内部节点只存左右子指针，二者不会同时使用，用 `union` 可避免浪费空间。
2. **同一段 0/1 位序列的跨类型重解释（高频考点）**：机器指令本身并不知道内存里那串字节是 `float`、`short` 还是 `char`。借由 `union` 写入一种类型、读出另一种类型，就能零转换成本地透视底层编码（如 `float2unsign(float f)`，以及下文 2021 秋真题的 `union { char b[8]; short w[4]; }`）。

### 3. 为什么需要边界对齐？（硬件根源）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.160–161, 244</b><span class="depth"><span class="tq">师言：“可能要知道一个就是存储为什么会有对齐这件事（与 64 位数据线宽度相关）”</span><span class="ts">（录1221 54:58–55:53）</span></span></p>

CPU 访问主存并不是每次只取任意 1 个字节，而是通过固定宽度的总线/存储接口按对齐块读取（例如 32 位宽每次读 `4i ~ 4i+3`，64 位宽每次读 `8i ~ 8i+7`，课件 P75–77）：
- 若一个 4 字节 `int` 存放在地址 `8..11`，它落在一个 8B 存储字（`8..15`）内，**1 次访存**就能取齐；
- 若存放在地址 `6..9`，它横跨了 `0..7` 和 `8..15` 两个存储字，硬件必须拆成**2 次访存**再移位拼接，拖慢速度（且跨 Cache 行甚至跨页时开销更大；在部分要求严格对齐的 RISC/SIMD 指令下还会直接报错）。

因此，编译器宁愿在结构体内部或末尾插入少量**填充字节（Padding）**，也要保证每个成员的起始地址是其对齐模数的整数倍。

### 4. 结构体对齐的三条规则与跨平台差异

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.160–163</b><span class="depth"><span class="tq">师言：“64 位肯定考对齐；IA-32 最大 4B（含 double）vs x86-64 按自身 8B；要会算 sizeof 尾补齐”</span><span class="ts">（教超 00:08, 36:47 / 思源 08:26 / 录1221 41:03）</span></span></p>

计算任意结构体/联合体布局时，严格按下面三步走，永不出错：

::: prin 结构体与联合体边界对齐三法则
设每个基本类型 $T$ 的平台对齐要求为 $\text{align}(T)$：
1. **确定整体对齐模数 $A$**：整个结构体（或联合体）的对齐要求 $A$，等于它所有成员中**最严格的对齐要求** $\max_k \text{align}(\text{member}_k)$。
   - **递推易错点**：如果某个成员本身是**数组**、**嵌套结构体**或**联合体**，它的对齐要求**不是它的总字节数**，而是它内部元素/成员的对齐模数。例如 `char buf[16]` 按 1 字节对齐，`union { char b[8]; short w[4]; }` 按 $\max(1, 2) = 2$ 字节对齐，绝不是 8 字节对齐。
2. **逐一摆放成员（内部填充）**：按声明顺序摆放。设当前已用偏移为 $\text{cur}$，若成员的对齐模数为 $a_k$，则该成员起始偏移取**不小于 $\text{cur}$ 的最小 $a_k$ 倍数**，即 $\lceil \text{cur} / a_k \rceil \times a_k$；中间空出的字节为内部填充。
3. **补齐总大小（尾部填充）**：放完最后一个成员后，结构体总大小必须是整体对齐模数 $A$ 的整数倍，即向上取整到 $\lceil \text{end} / A \rceil \times A$。**为什么需要这条？** 为了保证当该结构体组成**结构体数组** `S arr[10]` 时，紧跟在 `arr[0]` 后面的 `arr[1]` 的首地址依然满足对齐模数 $A$，从而让 `arr[1]` 内部所有成员都合法对齐。
:::

::: warn 考场头号陷阱：不同平台的 `align(T)` 口径不同。
做题前第一眼必须看清题干给的平台是 **IA-32/Linux**、**x86-64/Linux** 还是 **Windows**（课件 P75、P87，第 4 章习题 21）：

| 数据类型 | IA-32 / Linux (`i386 System V ABI`) | IA-32 / Windows (`MSVC`) | x86-64 / Linux (`AMD64 System V ABI`) |
| --- | --- | --- | --- |
| `char` | 大小 1B，**1B 对齐** | 大小 1B，**1B 对齐** | 大小 1B，**1B 对齐** |
| `short` | 大小 2B，**2B 对齐** | 大小 2B，**2B 对齐** | 大小 2B，**2B 对齐** |
| `int` / `float` | 大小 4B，**4B 对齐** | 大小 4B，**4B 对齐** | 大小 4B，**4B 对齐** |
| 指针 (`T *`) / `long` | 大小 4B，**4B 对齐** | 大小 4B，**4B 对齐** | 大小 **8B**，**8B 对齐** |
| **`double` / `long long`** | 大小 8B，**4B 对齐（特例）** | 大小 8B，**8B 对齐** | 大小 8B，**8B 对齐** |
| `long double` | 大小 **12B**，**4B 对齐**（80位=10B补2B） | 大小 8B，8B 对齐 | 大小 **16B**，**16B 对齐** |

**一句话盯死**：在南京大学 ICS 最常考的 **IA-32/Linux** 平台上，所有不小于 4 字节的类型（包括 `double`、`long long`、`long double`）统统按 **4 字节边界对齐**；一旦换到 **x86-64/Linux** 或 **Windows**，`double` 和 `long long` 就立刻收严为 **8 字节对齐**。
:::

#### 扩展变式：`#pragma pack(n)` 与字段重排省空间

- **强制压缩对齐 `#pragma pack(n)`**（课件 P85–86）：设定每个成员的实际对齐模数为 $\min(\text{自然对齐}, n)$，整体对齐模数为 $\min(\max \text{成员自然对齐}, n)$。例如 `#pragma pack(1)` 彻底消除一切填充（常用于网络协议报头）；`#pragma pack(2)` 使 4B 的 `int` 只需按 2B 对齐。
- **成员重排优化**（课件 P81–84）：把相同或较小的类型聚在一起（常见工程惯例是**按成员对齐模数从大到小或从小到大排列**），可以大幅消除内部空洞。例如 `struct { char a; int b; char c; short d; }` 占 **12 字节**（`a@0`, 填3, `b@4`, `c@8`, 填1, `d@10`），调整顺序为 `{ char a; char c; short d; int b; }` 后只需 **8 字节**（`a@0, c@1, d@2, b@4`），10 个元素的数组直接从 120B 瘦身到 80B。

下面可以在交互工具中亲手编排结构体成员、切换 IA-32/Linux 与 x86-64/Linux，直观看到内部填充和尾部填充的每一字节变化：

<LayoutBench />

### 5. 高频真题对齐与联合体精讲

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.155–163</b><span class="depth"><span class="tq">师言：“样卷 index 结构体 IA-32 占 8B（中间 3B gap）；选择题 11B 末尾补齐到 12B”</span><span class="ts">（教超 25:14, 36:47 / 录1221 1:19:56）</span></span></p>

::: exam 官方样卷第四题 · 从反汇编反推 `sizeof(INDEX)`
**题干**（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷第 1–3 页</a>）：
```c
typedef struct index {
    unsigned char key;
    RECORD *pdata;
} INDEX;
```
反汇编第 8 行：`804854c: movzbl 0x804a060(,%eax,8), %edx`，第 18 行：`8048577: mov 0x804a064(,%eax,8), %eax`。

**推导**：
1. 从 `0x804854c`（或 `55a`、`569`、`577`）的比例变址因子 **8** 可直接看出数组元素宽度 `sizeof(INDEX) = 8` 字节（同时第 18 行首址位移比第 8 行大 `4`，印证 `pdata` 偏移为 `4`）。
2. **原因**：在 IA-32/Linux 下，`unsigned char key` 占 1B（偏移 0，1B 对齐）；指针 `RECORD *pdata` 占 4B，必须按 4B 对齐，因此编译器在 `key` 与 `pdata` 之间插入 **3 字节内部填充**（偏移 1–3），使 `pdata` 落在偏移 4–7。整体按 4B 对齐，`sizeof(INDEX) = 1 + 3 + 4 = 8` 字节。
:::

::: exam 2021 秋第二题 (2)(3)(4) · 嵌套联合体对齐 + 整型提升 + IEEE 754 解码
**题干**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋第 1–2 页</a>，IA-32/Linux GCC）：
```c
struct Record {
    char key;
    union {
        char b[8];
        short w[4];
    } data;
    struct Record *next;
};

struct Record ST[256] = {
    {0x12, {0xfe, 0xdc, 0xba, 0x98, 0x76, 0x54, 0x32, 0x10}, &ST[1]},
    {0xcd, {0x00, 0x00, 0x00, 0x64, 0x22, 0xac, 0xc2, 0x41}, &ST[2]},
    ...
};
struct Record *st_head = ST;
```

**【第 (2) 问】`struct Record` 占多少字节？画出布局并解释编译器如何确定。**
- `char key`：占 1B，1B 对齐 → **偏移 `0`**。
- `union { char b[8]; short w[4]; } data`：两个成员大小都是 8B，对齐模数分别为 1B 和 2B，故联合体 `data` 的对齐模数 $= \max(1, 2) = \mathbf{2\text{ B}}$，大小为 8B。**切忌误判为 4B 或 8B 对齐。** 当前偏移为 1，插 **1B 填充**（偏移 1），`data` 落在 **偏移 `2..9`**。
- `struct Record *next`：IA-32 指针占 4B，4B 对齐。当前偏移为 10，不是 4 的倍数，插 **2B 填充**（偏移 10..11），`next` 落在 **偏移 `12..15`**。
- 整个结构体对齐模数 $= \max(1, 2, 4) = 4\text{ B}$，总大小 **16 字节**（已是 4 的倍数，无尾部填充）。

| 字节偏移 | `0` | `1` | `2..9`（8 B） | `10..11` | `12..15`（4 B） |
| --- | --- | --- | --- | --- | --- |
| 成员内容 | `key` (`char`) | 填充 (1B) | `data` (`b[8]` / `w[4]` 共享) | 填充 (2B) | `next` (`struct Record *`) |

> **反汇编双重印证**：原卷 `m1.o` 偏移 `0x31` 处 `add $0x2, %eax` 正是给 `p + idx` 加上 `data` 的偏移 `2`；偏移 `0x47` 处 `mov 0xc(%eax), %edx` 则是按偏移 `0xc = 12` 读 `p->next`。

**【第 (3) 问】求 `st_head->data.w[1] + st_head->data.w[2]` 的 32 位十六进制有符号补码。**
1. `st_head` 指向 `ST[0]`，其 `data.b[0..7]` 为 `fe, dc, ba, 98, 76, 54, 32, 10`。
2. `w[4]` 与 `b[8]` 共享空间，按小端序每 2 字节拼一个有符号 `short`：
   - `w[1]` 占 `b[2..3]`（低字节 `ba`，高字节 `98`）$\Rightarrow \text{0x98ba}$（最高位为 1，负数 $-26438$）；
   - `w[2]` 占 `b[4..5]`（低字节 `76`，高字节 `54`）$\Rightarrow \text{0x5476}$（正数 $+21622$）。
3. **关键易错步（整型提升）**：C 语言对两个 `short` 做 `+` 运算，先各自**符号扩展**为 32 位 `int`：
   - `(int)w[1]` $= \text{0xffff98ba}$
   - `(int)w[2]` $= \text{0x00005476}$
4. 32 位补码相加：$\text{0xffff98ba} + \text{0x00005476} = \mathbf{\text{0xffffed30}}$（真值 $-4816$；若漏掉符号扩展写成 `0x0000ed30` 就错了）。

**【第 (4) 问】将 `key == 0xcd` 的元素中 `b[0..7]` 视为 IEEE 754 `double d`，求 `(int)d` 的十六进制补码。**
1. `key == 0xcd` 对应 `ST[1]`，`b[0..7]` 为 `00, 00, 00, 64, 22, ac, c2, 41`。
2. 按小端序（高地址为高字节）拼成 64 位机器数：`0x41c2ac2264000000`。
3. 拆 IEEE 754 双精度字段（1 位符号 + 11 位阶码 + 52 位尾数）：
   - 符号位 $S = 0$（正数）；
   - 阶码 $E = \text{0x41c} = 1052$，真指数 $e = E - 1023 = 29$；
   - 尾数高 28 位为 `0x2ac2264`（其余 24 位全 0），故 $1.f = 1 + \text{0x2ac2264} \times 2^{-28}$。
4. 计算真值：$d = (1 + \text{0x2ac2264} \times 2^{-28}) \times 2^{29} = 2^{29} + \text{0x2ac2264} \times 2$。
   - $2^{29} = \text{0x20000000}$；
   - $\text{0x2ac2264} \ll 1 = \text{0x055844c8}$；
   - 相加得 $(int)d = \mathbf{\text{0x255844c8}}$（十进制 $626541768$，正数补码即其本身）。
:::

::: qa 2023 秋六.3 · `struct T { char c; int n; short s; float f; }` 的 `sizeof(struct T)` 是多少？
IA-32/Linux 下：`c` 占偏移 `0`（填 3B）→ `n` 占 `4..7` → `s` 占 `8..9`（填 2B）→ `f` 占 `12..15`。整体按 4B 对齐，总大小 **16 字节**（选 C；在 x86-64/Linux 下因最大成员仍为 4B，同样是 16 字节）。
:::

---

## 四、从机器码与内存布局判别大小端

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.43–47</b><span class="depth"><span class="tq">师言：“大小端看情况”“禁举结构体/数组顺序或单字节 0x10，须举单一多字节数”</span><span class="ts">（教超 15:36–17:47, 25:59）</span></span></p>

> 衔接 [二进制、补码与类型](/study/bits) · 真题对照：<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷五</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋二.(1)</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋一.3</a>

几乎每一年的 ICS 期末卷都会问：**“从反汇编的哪条指令能看出 IA-32 采用小端还是大端方式？为什么？”** 很多同学知道 IA-32 是小端，却挑错指令导致丢分。

::: prin 挑“端序铁证指令”的三条标准与两大禁区
并不是所有带数字的指令都能看出大小端。必须同时满足：
1. 指令中包含**单一多字节的立即数、绝对地址或位移/相对偏移**（单个字节看不出端序）；
2. 该多字节数值**不能全零，也不能前后字节完全对称**（如 `0x00000000`、`0x11111111`、`0x12343412` 顺读倒读一样，不能作证）；
3. **只看操作数/位移字段本身，不要把前面的操作码（Opcode）和 ModR/M 混进来**（指令操作码总是按执行顺序从低地址往高地址放，不存在大小端之分）；
4. **两大禁区（复习课重点强调）**：❌ 绝不能用**数组元素顺序**（如 `a[0]`、`a[1]`）或**结构体成员顺序**来论证大小端，大小端仅作用于**单一多字节基本数据内部的字节顺序**。
:::

对照三道真题，掌握规范的满分答法：

| 真题来源 | 选用的反汇编指令与机器码 | 判别依据（满分要点） |
| --- | --- | --- |
| **2021 秋二.(1)**（`m2.o`） | `16: 68 ab 00 00 00   push $0xab`（或 `1b`/`33` 处 `e8 fc ff ff ff`） | 32 位立即数 `0x000000ab` 在机器码中存放为 `ab 00 00 00`，**最低有效字节（LSB）`0xab` 存于低地址，最高有效字节（MSB）`0x00` 存于高地址**，故为小端方式。 |
| **2023 秋一.3**（`test.o`） | `26: 66 0d 00 c0  or $0xc000,%ax`（或 `33` 处位移 `02 00 00 00`、`3e`/`49` 处立即数 `ff 03 00 00`） | 例如 `0x3e` 处 `cmp $0x3ff,%ebx` 的 32 位立即数 `0x000003ff` 存放为 `ff 03 00 00`，LSB `0xff` 在低地址、MSB `0x00` 在高地址，故为小端方式。 |
| **官方样卷五** | `43: 0f 8f 5c ff ff ff  jg 8048549` | 后 4 字节相对偏移真值为 `-164 = 0xffffff5c`，按小端存为 `5c ff ff ff`（LSB `0x5c` 在低地址；注意前 2 字节 `0f 8f` 是操作码，不翻转）。 |

---

## 五、数组越界、缓冲区溢出攻击与三层防范

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.4.1–4.4.3（纸书 P.163–170）</span>
    <span>第 4 章课件 P89–102</span>
  </dd>
</dl>

C 语言出于效率与底层控制考量，**编译器不会为数组下标生成越界检查指令**。C 标准将数组越界归为**未定义行为（Undefined Behavior）**——往越界地址写入数据时，机器照写不误，究竟破坏了什么，完全取决于栈帧或数据段里紧挨在数组高地址方向的是什么。

### 1. 栈上越界破坏相邻变量与保存的 EBP

<p class="book-pg weak"><span class="lvl">了解</span><b class="pg">纸书 P.163–165</b><span class="depth"><span class="tq">师言：“4.4 讲了半天，不一定考”</span><span class="ts">（思源 11:49）</span> · 了解向高地址覆写旧 EBP 与返回地址</span></p>

看教材与课件最经典的 `fun(int i)`（课件 P89–90）：

```c
double fun(int i) {
    volatile double d[1] = {3.14};
    volatile long int a[2];
    a[i] = 1073741824;   /* 1073741824 = 2^30 = 0x40000000 */
    return d[0];
}
```

在典型 IA-32 栈帧布局中，数组下标向**高地址**增长。若栈帧中从低地址到高地址依次安排了 `a[0]`（4B）、`a[1]`（4B）、`d[0]` 低 4 字节、`d[0]` 高 4 字节、调用者的旧 `EBP`（4B）和返回地址（4B）：

| 下标 `i` | 实际被 `0x40000000` 覆盖的位置 | 运行现象与原因 |
| --- | --- | --- |
| `0` 或 `1` | 合法落在 `a[0]` / `a[1]` 内 | 返回正常的 `3.14` |
| `2` | 覆盖 `d[0]` 的**低 32 位**（全是尾数低位） | 符号和阶码未变，仅精度轻微偏移 → 返回 `3.1399998664856` |
| `3` | 覆盖 `d[0]` 的**高 32 位**（含符号 `0`、阶码 `0x400`=1024 及高位尾数） | 数值阶码直接被改写为 $2^{1024-1023} = 2^1$ → 返回 `2.00000061035156` |
| `4` | 覆盖保存的**旧 EBP**（未触及 `d[0]`） | 本次函数返回值仍是 `3.14`，但返回调用者后 `%ebp` 损坏，后续访存触发**存储保护错（Segmentation fault）** |

> **全局数组越界变式（2023 秋三.2）**：越界不仅发生在栈上。2023 秋卷把 `test.c` 中 `struct R` 的两个 `short` 改成 `int`，使 `ar[1024][1024]` 实际写入范围从 4 MB 膨胀为 8 MB，而 `main.o` 强符号只分配了 4 MB 虚拟内存空间（详见[ELF、符号与加载](/study/elf)）。循环写过 4 MB 边界后落入**未映射的虚拟地址页**，MMU 触发缺页/保护异常，内核发送 `SIGSEGV` 终止进程（详见[进程、异常与中断](/study/exception)）。

### 2. 为什么边界检查很重要

<p class="book-pg weak"><span class="lvl">了解</span><b class="pg">纸书 P.165–167</b><span class="depth"><span class="tq">师言：“4.4 不一定考”</span><span class="ts">（思源 11:49）</span> · 了解 C 无边界检查与栈溢出原理即可</span></p>

局部数组只有声明的那段空间。超过边界的写入可能破坏相邻对象或函数保存的状态。CPU 的页权限只能检查当前地址能否访问，并不知道 C 数组的边界。因此越界写即使暂时没有触发异常，也已经违反了语言规则。读字符串时应同时核对目标容量和终止字符所需的空间，并在使用输入前验证长度。

### 3. 缓冲区溢出攻击的多层防范

<p class="book-pg weak"><span class="lvl">了解</span><b class="pg">纸书 P.167–170</b><span class="depth"><span class="tq">师言：“讲了半天不一定考；ASLR/DEP 需 OS+语言系统，Canary 不涉及 OS 仅编译器”</span><span class="ts">（思源 09:28–11:55）</span></span></p>

防范溢出攻击需要**程序员 + 编译器 + 操作系统/硬件**协同设防（教材 4.4.3（纸书 P.167–170），课件 P99–102）：

| 防线层级 | 防范机制 | 核心原理与作用 |
| --- | --- | --- |
| **程序员层面** | 安全库函数 + 显式边界检查 + 工具扫描 | 杜绝 `gets` / `strcpy` / `sprintf`，改用带长度上限的 `fgets` / `strncpy` / `snprintf`；在访问数组前写明 `if (i >= 0 && i < N)`；用 `grep` 搜索高危调用、用故障注入（Fault Injection）测试边界。 |
| **操作系统** | **① 地址空间随机化（ASLR / 栈随机化）** | 每次启动程序时，随机改变栈区、堆区、动态库（乃至代码段 PIE）的起始虚拟地址。即使存在溢出漏洞，攻击者也难以猜中注入代码或目标函数的精确地址。 |
| **编译器** | **② 栈破坏检测（Stack Protector / 金丝雀 Canary）** | GCC 在函数入口处往局部变量缓冲区与旧 EBP/返回地址之间插入一个随机生成的**哨兵值（金丝雀）**；函数返回前把栈中哨兵值与原始值比对，一旦发现被越界写改，立刻异常终止程序，不给 `ret` 跳转的机会。 |
| **硬件 + OS** | **③ 可执行代码区域限制（NX / DEP 非可执行栈）** | 在虚拟存储的页表项中增加“不可执行”权限位，将用户栈区和堆区标记为只可读写、**不可执行**。即便攻击者把恶意机器码塞进栈缓冲区并改写返回地址跳过去，CPU 试图从栈上取指时也会被硬件立即拦截。 |

---

## 六、本节速记与自测 {#practice}

:::: recap
::: card 数组与指针公式
一维：`&A[i] = x_A + L·i`；二维行优先：`&A[i][j] = x_A + L·(i·C + j)`；指针数组 `pn[i][j]` 需**两次访存**；`leal` 只算地址不访存。
:::
::: card 对齐三法则与 IA-32 特例
① 整体对齐 = 最严基本成员对齐（数组/嵌套结构不看总长看元素对齐）；② 成员偏移取对齐倍数（内部填充）；③ 总长为整体对齐倍数（尾部填充）。**IA-32/Linux 下 `double` 按 4B 对齐，Windows 和 x86-64 下按 8B 对齐。**
:::
::: card 端序判别与联合体
挑**非全零、非对称**的多字节立即数或偏移字段，LSB 在低地址即小端（不含操作码）。联合体成员共享偏移 0，常与小端序、整型提升、IEEE 754 联合出大题。
:::
::: card 溢出与三层防御
栈缓冲区向高地址溢出可依次覆写相邻变量、旧 EBP、返回地址。核心三板斧：**ASLR 地址随机化、栈保护者（金丝雀）、非可执行栈（NX）**。
:::
::::

### 自测练习

**自测 1（三维数组反汇编逆向，改编自 第 4 章习题 17）**
已知 `int a[L][M][N];`，函数 `int st_ele(int i, int j, int k, int *dst)` 将 `a[i][j][k]` 存入 `*dst` 并返回 `sizeof(a)`。部分 IA-32 汇编如下（已标出形参 `i, j, k` 所在的栈中位置，IA-32 栈帧传参机制详见下一讲）：
```text
movl  8(%ebp), %ecx          # ecx = i（第 1 个形参）
movl  12(%ebp), %edx         # edx = j（第 2 个形参）
leal  (%edx,%edx,8), %edx    # edx = 9 * j
movl  %ecx, %eax             # eax = i
sall  $6, %eax               # eax = 64 * i
subl  %ecx, %eax             # eax = 63 * i
addl  %eax, %edx             # edx = 63 * i + 9 * j
addl  16(%ebp), %edx         # edx = 63 * i + 9 * j + k（16(%ebp) 为第 3 个形参 k）
movl  a(,%edx,4), %eax
...
movl  $4536, %eax
```
请问常数 `L`、`M`、`N` 分别是多少？

::: details 点击查看逐步解答
1. 由 `movl a(,%edx,4), %eax` 可知元素为 4B `int`，且线性下标为 $63i + 9j + k$。
2. 对照三维数组行优先公式 $M N \cdot i + N \cdot j + k$：
   - $j$ 的系数即为 $N = \mathbf{9}$；
   - $i$ 的系数 $M \times N = 63 \Rightarrow M = 63 / 9 = \mathbf{7}$。
3. 最后一条指令返回 `sizeof(a) = 4536` 字节，因此总元素个数为 $4536 / 4 = 1134$，从而：
   $$L = \frac{1134}{M \times N} = \frac{1134}{63} = \mathbf{18}$$
4. 结论：$L = 18,\ M = 7,\ N = 9$。
:::

**自测 2（32/64 位 Linux 跨平台对齐对比，改编自 第 4 章习题 21）**
定义 `struct S5 { char c[3]; short *s; int i; char d; double e; };`，请分别计算它在 **IA-32/Linux** 与 **x86-64/Linux** 两个平台下各成员偏移、整体对齐模数与 `sizeof(struct S5)`。（注：期末考场绝不考 Windows，解答末尾仅附 Windows 供对照原习题。）

::: details 点击查看逐步解答
1. **IA-32 / Linux**（指针 4B/4B 对齐，`double` 8B/**4B 对齐**）：
   - `c[3]`：偏移 `0..2`（3B，1B 对齐）→ 填 1B
   - `s`：偏移 `4..7`（4B，4B 对齐）
   - `i`：偏移 `8..11`（4B，4B 对齐）
   - `d`：偏移 `12`（1B，1B 对齐）→ 填 3B（因为 `double` 按 4B 对齐）
   - `e`：偏移 `16..23`（8B，4B 对齐）
   - 整体 4B 对齐，**总大小 24 字节**。
2. **x86-64 / Linux**（指针 **8B/8B 对齐**，`double` 8B/**8B 对齐**）：
   - `c[3]`：偏移 `0..2` → **填 5B**（指针需 8B 对齐）
   - `s`：偏移 `8..15`（8B）
   - `i`：偏移 `16..19`（4B）
   - `d`：偏移 `20`（1B）→ **填 3B**（`double` 需 8B 对齐）
   - `e`：偏移 `24..31`（8B）
   - 整体 **8B 对齐**，**总大小 32 字节**。
3. *（选看对照 · 考场不考 Windows）* IA-32/Windows 下 `double` 按 8B 对齐，本题总大小巧合也是 24 字节（但若删掉 `i`，Linux 下 `e` 在偏移 12 总长 20B，Windows 下 `e` 在偏移 16 总长 24B）。
:::

**自测 3（嵌套联合体 + 端序 + 整型提升）**
在 IA-32/Linux 平台上定义：
```c
struct Pack {
    char tag;
    union {
        unsigned char bytes[4];
        short vals[2];
    } u;
    int flag;
};
```
若某变量 `p` 初始化为 `{ 1, { {0x00, 0x80, 0xff, 0x7f} }, 0 }`，求：
1. `sizeof(struct Pack)` 及各成员偏移量；
2. 表达式 `p.u.vals[0] + p.u.vals[1]` 的 32 位十六进制补码结果。

::: details 点击查看逐步解答
1. **布局与大小**：
   - `tag`（`char`，1B 对齐）→ 偏移 `0`；
   - 联合体 `u` 成员为 `unsigned char[4]`（1B 对齐）和 `short[2]`（2B 对齐），故 `u` 整体按 **2B 对齐**、大小 4B → 偏移 `1` 填 1B，`u` 占偏移 **`2..5`**；
   - `flag`（`int`，4B 对齐）→ 偏移 `6..7` 填 2B，`flag` 占偏移 **`8..11`**；
   - 整体按 4B 对齐，`sizeof(struct Pack) = 12` 字节。
2. **表达式求值**：
   - `vals[0]` 占 `bytes[0..1]`（`00, 80`），小端读作 `short` 为 `0x8000`（即 $-32768$）；
   - `vals[1]` 占 `bytes[2..3]`（`ff, 7f`），小端读作 `short` 为 `0x7fff`（即 $+32767$）；
   - 做加法前各自符号扩展为 32 位 `int`：`0xffff8000 + 0x00007fff = 0xffffffff`（真值 $-1$）。
:::

::: qa 容量为 16 字节的字符数组，存放以零结尾的字符串，最多能存多少个非零字节？
最多 15 个。末尾还需要一个零字节。系统防护无法代替程序自身的长度检查。
:::

<Finish id="layout" />
