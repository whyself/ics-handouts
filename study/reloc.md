# 重定位与动态链接

<FirstPass />

<dl class="sources chapter-sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.4–5.5（纸书 P.204–218）</span>
    <span>第 5 章课件 P60–93</span>
    <span>复习课件 P27–28</span>
    <span>第 5 章作业答案</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋六/七</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋五</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋二.2</a></span>
  </dd>
  <dt class="ex-must">必考</dt>
  <dd class="ex-line"><span class="tq">师言：“重定位我们以前也是会考的”</span><span class="ts">（录1221 46:32）</span>：去掉 PIC 后 32 位只剩 <b>R_386_32</b> 与 <b>R_386_PC32</b>（<span class="ts">教超 04:08</span>）；链接前 .o 与链接后均须会无表自查（<span class="tq">师言：“无非就是全局变量和函数调用”</span><span class="ts">（录1221 47:26）</span>，且<b>别漏 .data 区改 4 字节</b>，<span class="ts">录1221 49:58</span>，P.204–209）；动态链接只记优点与相对 PC（<span class="tq">师言：“就这一个概念，其他不用管”</span><span class="ts">（录1221 54:27）</span>）。</dd>
  <dt class="ex-skip">不考</dt>
  <dd class="ex-line muted">*5.5.4 PIC/PIE 与 GOT+PLT 延迟绑定：<span class="tq">师言：“PIC 肯定不会考，这是第二个划的”“这个我们就不看了”</span><span class="ts">（思源 03:30 / 录1221 53:25）</span>（P.214–218），4.2 与第五节整节跳过。</dd>
</dl>

<div class="chips">
  <span class="chip">逐字节定位 r_offset</span>
  <span class="chip">R_386_32 (S + A)</span>
  <span class="chip">R_386_PC32 (S + A - P)</span>
  <span class="chip">共享库与加载/运行时动态链接</span>
  <span class="chip">位置无关代码 PIC</span>
  <span class="chip">GOT + PLT 延迟绑定</span>
</div>

上一节[ELF、符号解析与程序加载](/study/elf)解决了“每个符号引用到底对应谁的定义”；但知道“是谁”还不够——编译单个 `.c` 文件时，汇编器不知道合并后的函数和全局变量最终会被分到哪个虚拟地址，只能先在机器码里留下临时占位（如 `00 00 00 00` 或 `fc ff ff ff`），并把“需要修补的位置与规则”写进重定位表。本节彻底讲透**链接器如何按表精准修补每一字节**，以及**动态链接如何借助 PIC、GOT、PLT 让多个进程共享同一份代码**。

---

## 一、重定位三步曲与逐字节定位 `r_offset`

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.4.1（纸书 P.204–205）</span>
    <span>第 5 章课件 P60–66</span>
    <span>复习课件 P27</span>
  </dd>
</dl>

符号解析完成后，链接器按三步完成重定位：
1. **合并相同属性的节**：把集合 $E$ 中所有 `.o` 的 `.text` 合成一个大 `.text`，所有 `.data` 合成一个大 `.data`，所有 `.bss` 合成一个大 `.bss`；
2. **给所有定义符号分配最终虚拟地址**：确定合并后每条指令、每个全局/静态变量在进程虚拟地址空间中的运行地址；
3. **修补所有符号引用处**：依据 `.rel.text`（代码节重定位表）和 `.rel.data`（数据节重定位表）中的每一个表项，把临时占位改成最终地址或偏移量。

每个重定位条目（`Elf32_Rel`）包含三个核心信息（可通过 `readelf -r` 或 `objdump -dr` 查看）：
- **`r_offset`**：待修改的 4 字节字段相对于所在节（`.text` 或 `.data`）起始位置的**字节偏移量**；
- **`r_sym`**：所绑定目标符号在 `.symtab` 中的索引（反汇编常直接显示符号名或节名如 `.rodata`、`.bss`）；
- **`r_type`**：重定位类型——IA-32 最核心的两种是 **`R_386_32`**（绝对地址）和 **`R_386_PC32`**（PC 相对地址）。

### 考场核心技能：如何逐字节精准数出 `r_offset`？

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.204–205</b><span class="depth"><span class="tq">师言：“重定位以前也是会考的；可能不给重定位条目，自己揪出全局和 call，别漏 .data 改 4 字节”</span><span class="ts">（录1221 46:32–51:41 / 教超 23:23）</span></span></p>

给一份 `.o` 文件的反汇编让你填“引用偏移量、目标符号名、重定位类型”（2021 秋五、2023 秋二.2），丢分重灾区有两个：**数错指令前缀字节数导致偏移量差 1–2 字节**，以及**把常数 `0` 误认成需要重定位的地址**。

::: prin 找 `r_offset` 的“两步扫雷法”
**第一步：数清指令头字节，绝不把指令起始地址直接当 `r_offset`。**
`r_offset` 永远指向**待修补的 4 字节地址字段的第 1 个字节**，等于 `指令起始偏移 + 该字段之前的字节数`：

| 常见 IA-32 指令机器码样式 | 指令头占几字节 | `r_offset` 计算 |
| --- | --- | --- |
| `e8 fc ff ff ff` (`call sym`) | **1 B**（`e8`） | 指令偏移 `+ 1` |
| `a1 00 00 00 00` (`mov sym, %eax`) / `a3 ...` (`mov %eax, sym`) | **1 B**（`a1`/`a3`） | 指令偏移 `+ 1` |
| `68 00 00 00 00` (`push $sym`) | **1 B**（`68`） | 指令偏移 `+ 1` |
| `8b 15 00 00 00 00` (`mov sym, %edx`) / `d9 05 ...` (`flds sym`) | **2 B**（操作码 + ModR/M） | 指令偏移 **`+ 2`** |
| `c7 05 [dst 4B] [imm 4B]` (`movl $sym2, sym1`) | 目的字段前 **2 B**，立即数字段前 **6 B** | **同一条指令可能有 2 处重定位。**（`+ 2` 和 `+ 6`，如课件 P73 `swap.o` 偏移 `0x6` 产生 `0x8` 和 `0xc` 两项） |
| `c7 04 24 [imm 4B]` (`movl $str, (%esp)`) | **3 B**（`c7 04 24`） | 指令偏移 **`+ 3`** |
| `66 89 14 85 [disp 4B]` (`mov %dx, disp(,%eax,4)`) | **4 B**（`66 89 14 85`） | 指令偏移 **`+ 4`** |

**第二步：排除四类“长得很像但绝对不重定位”的伪占位。**
1. 源码明确赋整数 `0` 的立即数：如 `movl $0x0, -0x8(%ebp)`（`pp = 0;`）或 `mov $0x0, %eax`（`return 0;`）；
2. 普通整型常量立即数：如 `push $0xab`（`68 ab 00 00 00`）；
3. **同一函数内部**的条件/无条件跳转：如 `jmp`、`je`、`jne`、`jle`（目标就在本函数内，汇编器早就算好固定相对偏移了）；
4. 访问栈上局部变量或参数：如 `-0x4(%ebp)`、`0x8(%ebp)`（运行时相对帧底偏移，与链接无关）。
:::

---

## 二、`S + A` 与 `S + A - P`：两种重定位公式串起

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 5.4.2（纸书 P.206–209）</span>
    <span>第 5 章课件 P68–76</span>
    <span>复习课件 P27</span>
  </dd>
</dl>

无论是 ELF 官方规范的 **`S + A` / `S + A - P`**，还是教材与课件写的 **`ADDR(r_sym)` 与 `init`**，它们说的是完全同一件事。先把三个字母和教材记号一一锁死：

- **$S = \text{ADDR}(r\_\text{sym})$**：被引用目标符号在合并后可执行文件中的**最终虚拟地址**；
- **$P = \text{ADDR}(\text{section}) + r\_\text{offset}$**：当前要修改的那 4 个字节本身在可执行文件中的**虚拟地址**；
- **$A = \text{init}$**：重定位**之前**原 4 字节占位处预先填好的 32 位有符号初始值（加数 Addend，按小端序读出）。

### 1. 绝对地址重定位 `R_386_32`

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.206–207</b><span class="depth"><span class="tq">师言：“去掉 PIC 后 32 位只剩 R_386_32 和 R_386_PC32”“&lt;5 字节指令全排除，再排除普通立即数”</span><span class="ts">（教超 04:08–06:35）</span></span></p>

$$\text{重定位值} = S + A = \text{ADDR}(r\_\text{sym}) + \text{init}$$

- **何时使用**：指令中直接出现全局/静态变量、数组或 `.rodata`（字符串/浮点常量）的绝对地址，以及 `.data` 节中用地址初始化全局指针（此时条目在 `.rel.data` 中，如 `int *bufp0 = &buf[0];`）。
- **为什么一定要加上 `A`（`init`）？** 如果 C 代码引用的是数组或结构体的**中间元素**（例如 `bufp1 = &buf[1]`、`f = ar[0x2000]` 或 `ar[i][j].n2`），汇编器虽然不知道数组首址，却已经知道“元素相对于数组首址的固定字节偏移”。它会先把这个偏移预存到占位字节里当作加数 $A$：
  - `bufp1 = &buf[1]`（课件 P74）：机器码占位 `04 00 00 00`（$A = +4$）；若 `ADDR(buf) = 0x8049620`，则重定位值 $= \text{0x8049620} + 4 = \mathbf{\text{0x8049624}}$，小端写入 `24 96 04 08`；
  - `2023 秋 main.o` 偏移 `0x16`：`d9 05 00 80 00 00`（`flds 0x8000`，对应 `ar[0x2000]`）：占位预存了 `A = 0x8000`（因为 `0x2000 * 4 B = 0x8000`），链接后重定位值 $= \text{ADDR}(\text{ar}) + \text{0x8000}$。

### 2. PC 相对地址重定位 `R_386_PC32`

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.207–209</b><span class="depth"><span class="tq">师言：“函数内单字节跳转不重定位；函数间 call 必用 R_386_PC32 重定位”</span><span class="ts">（教超 07:12 / 录1221 49:40）</span> · S+A−P</span></p>

$$\text{重定位值} = S + A - P = \text{ADDR}(r\_\text{sym}) - \Big((\text{ADDR}(\text{.text}) + r\_\text{offset}) - \text{init}\Big)$$

- **何时使用**：跨模块的近调用指令 `call target`（操作码 `e8`）或跨模块相对跳转。
- **为什么 `.o` 里 `call` 后面的 4 个字节总是 `fc ff ff ff`（即 `A = -4`）？**
  回顾[条件码与控制流](/study/flow)中相对跳转的硬件规则：CPU 执行 `call` 时，`%eip`（PC）已经自动加完本条 5 字节指令的长度，指向了 **`call` 的下一条指令**。目标地址由硬件算为 $\text{Target} = \text{PC} + \text{rel32}$，因此我们希望填入的 32 位偏移量满足：
  $$\text{rel32} = S - \text{PC}$$
  而待修补的 4 字节起始地址 $P$ 恰好比下一条指令地址 $\text{PC}$ 少 4 字节，即 $\text{PC} = P + 4 = P - (-4) = P - A$。代入就得到：
  $$S - \text{PC} = S - (P - A) = S + A - P$$
  **考场防错捷径**：只要记住 `R_386_PC32` 填入的永远是 **“目标函数首地址 − 本条 `call` 的下一条指令地址”**，算完转 32 位补码再按**小端序**反转 4 个字节，绝不会把正负号算反。

可以在下面交互工具中直接输入指令地址、指令长度与目标地址，反复验证 `S + A - P` 与小端 4 字节编码：

<JumpBench />

---

## 三、历年重定位真题逐字节精解

### 真题 1：2019 秋六 & 七（重定位识别 + `call` 4 字节手算）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.204–209</b><span class="depth"><span class="tq">师言：“左侧 0x0 开头未重定位，0x8048 开头已重定位；无论给哪种都要会找”</span><span class="ts">（录1221 46:55 / 教超 24:26）</span></span></p>

<dl class="sources">
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋第 1、3 页</a></span>
  </dd>
</dl>

`main` 反汇编片段（可执行文件 `test`）：
```text
19  8048456:  e8 -- -- -- --         call  804841d <fun>
20  804845b:  dd 5c 24 08            fstpl 0x8(%esp)
...
23  8048467:  c7 04 24 20 85 04 08   movl  $0x8048520, (%esp)
24  804846e:  e8 7d fe ff ff         call  80482f0 <printf@plt>
```
- **【第六题】第 15–27 行中哪些指令有重定位字段？引用符号与重定位方式？**
  - 第 19 行 `call`：引用符号 **`fun`**，**PC 相对地址（`R_386_PC32`）**；
  - 第 23 行 `movl`：引用节名 **`.rodata`**（格式串 `"j=%d, d=%lf\n"` 首址 `0x8048520`），**绝对地址（`R_386_32`）**；
  - 第 24 行 `call`：引用符号 **`printf`**（动态链接至 `printf@plt`），**PC 相对地址（`R_386_PC32`）**。
- **【第七题】第 19 行 `call fun` 的后 4 字节机器码依次是什么？**
  - 目标地址 $S = \text{0x0804841d}$；
  - 下一条指令地址 $\text{PC} = \text{0x0804845b}$（等价于 $P = \text{0x08048457}, A = -4 \Rightarrow P - A = \text{0x0804845b}$）；
  - 相对偏移 $= S - \text{PC} = \text{0x0804841d} - \text{0x0804845b} = -\text{0x3e} = \text{0xffffffc2}$；
  - 按小端序写出 4 字节：**`c2, ff, ff, ff`**。

### 真题 2：2021 秋五（跨两个 `.o` 模块逐字节列出全部 7 处重定位）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.204–209</b><span class="depth"><span class="tq">师言：“期末经常要求写出重定位项三要素：offset、目标符号、重定位类型”</span><span class="ts">（教超 03:00, 12:28）</span> · 必刷母题</span></p>

<dl class="sources">
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋第 2–3 页</a></span>
  </dd>
</dl>

对着 `m1.o <getbyte>` 和 `m2.o <main>` 的原始反汇编逐字节扫描（共 7 处，每处 1 分）：

| 可重定位目标模块 | 对应原始指令（供核对字节数） | 引用偏移量 `r_offset` | 目标符号名 | 重定位类型 |
| --- | --- | --- | --- | --- |
| `m1.o` | `a: a1 00 00 00 00  mov 0x0,%eax` | **`0xb`**（`0xa + 1`） | `st_head` | `R_386_32` |
| `m1.o` | `3a: a1 00 00 00 00  mov 0x0,%eax` | **`0x3b`**（`0x3a + 1`） | `st_head` | `R_386_32` |
| `m1.o` | `50: 8b 15 00 00 00 00  mov 0x0,%edx` | **`0x52`**（`0x50 + 2`） | `st_head` | `R_386_32` |
| `m1.o` | `5f: a3 00 00 00 00  mov %eax,0x0` | **`0x60`**（`0x5f + 1`） | `st_head` | `R_386_32` |
| `m2.o` | `1b: e8 fc ff ff ff  call 1c` | **`0x1c`**（`0x1b + 1`） | `getbyte` | `R_386_PC32` |
| `m2.o` | `2e: 68 00 00 00 00  push $0x0` | **`0x2f`**（`0x2e + 1`） | `.rodata`（`"%d"`） | `R_386_32` |
| `m2.o` | `33: e8 fc ff ff ff  call 34` | **`0x34`**（`0x33 + 1`） | `printf` | `R_386_PC32` |

> **两大易错陷阱点名**：① `m1.o` 中 `12: c7 45 f8 00 00 00 00` 是 `pp = 0;`（立即数 0），**不是**重定位；② `m1.o` 偏移 `0x50` 处 `8b 15` 占 **2 字节**，所以偏移量是 **`0x52`** 而不是 `0x51`。

### 真题 3：2023 秋二.2（`main.o` 全部 4 处重定位，含非零加数 `0x8000`）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.204–209</b><span class="depth"><span class="tq">师言：“见到 .o 里 00 00 00 00 要结合 C 代码区分常量 0 还是待重定位占位符”</span><span class="ts">（教超 23:23）</span></span></p>

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span><a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">学长全解 P275</a></span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋第 2、4 页</a></span>
  </dd>
</dl>

| 对应 `main.o` 指令 | 引用偏移量 `r_offset` | 目标符号名 | 重定位类型 | 易错说明 |
| --- | --- | --- | --- | --- |
| `11: e8 fc ff ff ff  call 12` | **`0x12`**（`0x11 + 1`） | `test` | `R_386_PC32` | 占位 `-4`，PC 相对调用 |
| `16: d9 05 00 80 00 00  flds 0x8000` | **`0x18`**（`0x16 + 2`） | `ar` | `R_386_32` | `d9 05` 占 2B；占位预存 `A = 0x8000`（`ar[0x2000]` 的偏移） |
| `2c: 68 00 00 00 00  push $0x0` | **`0x2d`**（`0x2c + 1`） | `.rodata`（`"%f\n"`） | `R_386_32` | 格式串位于只读数据节 |
| `31: e8 fc ff ff ff  call 32` | **`0x32`**（`0x31 + 1`） | `printf` | `R_386_PC32` | 占位 `-4`，PC 相对调用 |

> 同样注意：`39: b8 00 00 00 00 mov $0x0, %eax` 是 `main` 的返回值 0，**不重定位**。

---

## 四、动态链接、共享库与位置无关代码（PIC）

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 *5.5（纸书 P.209–218；仅 5.5.1–5.5.3 要求）</span>
    <span>第 5 章课件 P80–90</span>
    <span>复习课件 P28</span>
  </dd>
</dl>

### 1. 为什么静态链接不够用？共享库（`.so`）与两种动态链接

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.209–214</b><span class="depth"><span class="tq">师言：“掌握动态链接的好处”“所有对符号引用改成相对 PC 使用，就这一个概念，其他不用管”</span><span class="ts">（思源 03:54 / 录1221 54:27）</span></span></p>

静态库（`.a`）会把 `printf` 等库函数代码直接复制进每一个可执行文件里——导致三大痛点：**浪费磁盘**（成千上万个程序各存一份 `libc`）、**浪费内存**（并发运行上百进程时内存里挤满相同的 `printf` 副本）、**更新困难**（库修补安全漏洞后所有程序都得重新链接）。

解决方案是**动态链接共享库（Shared Library，Linux 扩展名 `.so`，Windows 称 `.dll`）**：库代码与可执行文件分离，**磁盘和物理内存中只保留唯一一份代码副本**，所有进程通过虚拟页表共同映射使用。动态链接有两种触发时机（课件 P81–85）：

1. **加载时动态链接（Load-time Linking，如标准库 `libc.so`）**：
   可执行文件程序头表中含有一个特殊的 **`INTERP`（`.interp`）段**，写明了动态链接器的路径（如 `/lib/ld-linux.so.2`）。启动程序时，内核加载器先装入并运行动态链接器，由动态链接器把所需 `.so` 映射到进程虚拟地址空间的共享库区域、完成动态重定位，再把控制权转交给程序入口。
2. **运行时动态链接（Run-time Linking，如插件热加载）**：
   程序已在运行后，通过 `<dlfcn.h>` 提供的 API 动态装入与卸载共享库：
   - `dlopen("./mylib.so", RTLD_LAZY)`：加载共享库并返回句柄；
   - `dlsym(handle, "myfunc1")`：按字符串名查出符号的运行时地址；
   - `dlerror()` / `dlclose(handle)`：错误查询与卸载共享库。

:::: skip-sec

### 2. 位置无关代码（PIC）：不改一字节代码如何跑在任意地址？

<p class="book-pg skip"><span class="lvl">不考</span><b class="pg">纸书 P.214–218</b><span class="depth"><span class="tq">师言：“PIC 肯定不会考，这是第二个划的”</span><span class="ts">（思源 03:30–03:54）</span> · 直接跳过</span></p>

共享库 `.so` 要被进程 A 映射到 `0x40010000`，同时被进程 B 映射到 `0x40080000`，却还要在物理内存中**共享同一份只读代码页**。如果在加载时直接修改 `.text` 节里的地址（文本重定位），就会破坏代码页共享（触发写时复制，丧失省内存的意义）。

因此，编译共享库必须使用 **`gcc -fPIC`** 生成**位置无关代码（Position-Independent Code，PIC）**——无论把代码加载到哪个虚拟地址，**无需修改 `.text` 中的任何一条指令**都能正确运行。把程序里所有可能出现的地址引用分成四类，逐一击破（课件 P86–90）：

| 引用场景 | 模块内/外相对距离是否固定？ | PIC 解决方案 |
| --- | --- | --- |
| **① 模块内函数调用 / 跳转** | **固定**（同在 `.text` 节） | 直接用 **PC 相对寻址**（`call rel32` / `jmp rel32`），随模块整体平移偏移不变。 |
| **② 模块内静态/全局变量访问** | **固定**（同一模块 `.text` 与 `.data` 间距恒定） | IA-32 没有 `EIP` 相对寻址，采用“**`call __get_pc` 取当前 PC + 固定常数差值**”定位 `.data` 节（`__get_pc` 仅两条指令：`movl (%esp), %ecx; ret`，把返回地址读进寄存器，再加上 `.text` 到 `.data` 的固定距离；注：x86-64 已原生支持 `%rip` 相对寻址，一条指令搞定）。 |
| **③ 模块外全局变量访问** | **不固定**（目标在另一模块） | 在本模块可写 `.data` 节开头建一张<strong>全局偏移表（GOT）</strong>存放外部变量指针。`.text` 到本模块 GOT 距离恒定（用方案②算址）；动态链接器加载时把外部变量真实地址填入进程私有的 GOT 表项，代码经 GOT 间接访问，`.text` 零修改。 |
| **④ 模块外函数调用** | **不固定**（目标在另一模块） | 若全在加载时填 GOT，启动太慢且每次调用多 3 条算址指令 $\Rightarrow$ 升级为 **GOT + PLT 延迟绑定（Lazy Binding）**。 |

::::

---

:::: skip-sec

## 五、GOT + PLT 延迟绑定（Lazy Binding）全流程

<p class="book-pg skip"><span class="lvl">不考</span><b class="pg">纸书 P.214–218</b><span class="depth"><span class="tq">师言：“这个我们就不看了……就相对 PC 这一个概念，其他大家不用管”</span><span class="ts">（录1221 53:25, 54:36）</span> · 整节跳过</span></p>

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 *5.5.4（纸书 P.214–218，不考）</span>
    <span>第 5 章课件 P91–93</span>
  </dd>
</dl>

一个程序往往只用到 `libc.so` 里几百个函数中的寥寥几个（如 `printf`）。<strong>延迟绑定（Lazy Binding）</strong>的核心思想是：**程序启动加载时根本不去解析外部共享库函数的地址，而是推迟到程序第一次真正调用该函数时才现算现填**。

这一精妙机制由两张表协同完成：
- **GOT（全局偏移表，Global Offset Table）**：位于**可写的 `.data` 节**（每个进程私有），每项是一个 4B（或 8B）地址指针。前 3 项含义固定：
  - `GOT[0]`：`.dynamic` 节首地址（含动态链接器所需的符号表、重定位表元数据）；
  - `GOT[1]`：动态链接器的模块标识信息；
  - `GOT[2]`：动态链接器延迟绑定解析例程的入口地址；
  - `GOT[3], GOT[4], ...`：依次对应程序引用的各个外部共享库函数（如 `printf`、`addvec`）。
- **PLT（过程链接表，Procedure Linkage Table）**：位于**只读的 `.text` 节**（所有进程共享），每项固定 16 字节：
  - `PLT[0]`：公共跳板，负责 `pushl GOT[1]; jmp *GOT[2]` 唤醒动态链接器；
  - `PLT[1], PLT[2], ...`：各对应一个外部函数，结构固定为 3 条指令：
    ```text
    jmp   *GOT[k+2]       # 间接跳转到 GOT 对应表项存的地址
    pushl $ID             # 压入该函数的重定位表索引 ID
    jmp   PLT[0]          # 跳到 PLT[0] 呼叫动态链接器
    ```

::: ex 跟踪 `addvec()` 的“第 1 次调用”与“第 2 次调用”
1. **首次调用 `addvec`（绕一圈，动态解析并回填 GOT）**：
   - 程序执行 `call PLT[2] <addvec>`；
   - 执行 `PLT[2]` 第 1 条指令 `jmp *GOT[4]` —— 此时 **`GOT[4]` 的初始值被特意设成 `PLT[2]` 的第 2 条指令 `pushl $0x8` 的地址**，因此跳回紧挨着的下一行。
   - 执行 `pushl $0x8`（压入 `addvec` 的重定位 ID），再执行 `jmp PLT[0]`；
   - `PLT[0]` 执行 `pushl GOT[1]`（压入模块标识）并 `jmp *GOT[2]` 进入动态链接器；
   - 动态链接器查表算出 `addvec` 在内存中的真实地址，**改写覆写 `GOT[4]`**，然后直接跳去执行 `addvec`（返回时直接回到调用者）。
2. **第 2 次及以后调用 `addvec`（直达高速路）**：
   - 程序再次执行 `call PLT[2]`；
   - 执行 `jmp *GOT[4]` —— 此时 `GOT[4]` 里已存着 `addvec` 的**真实入口地址**，直接跳进 `addvec` 执行。全过程仅多开销 1 条间接 `jmp` 指令，再也不用劳烦动态链接器。
:::

::::

---

## 六、本节速记与自测 {#practice}

:::: recap
::: card 找 `r_offset` 口诀
先看操作码与 ModR/M 长度（`e8/a1/a3/68` 加 `1`；`8b 15/d9 05/c7 05` 加 `2`；`c7 04 24` 加 `3`；`66 89 14 85` 加 `4`）。常数 `0`、整型立即数、函数内跳转均**不重定位**；单条指令可能含 **2 处**重定位。
:::
::: card 两条重定位公式
`R_386_32`（绝对地址）：$S + A = \text{ADDR}(r\_\text{sym}) + \text{init}$（切勿漏加数组/结构偏移 $A$）；
`R_386_PC32`（PC 相对）：$S + A - P = S - \text{PC}$（目标地址 − `call` 下一条指令地址；小端填入 4B）。
:::
::: card 共享库与动态链接要点（5.5.1–5.5.3）
`.so` 磁盘与内存只存一份只读代码、易于升级维护；因各进程加载基址不固定，须避免写死绝对地址，改为相对 PC 引用。（`*5.5.4` PIC 汇编细节与 GOT/PLT 延迟绑定复习课已划掉不考）
:::
::: card 别漏 .data 指针重定位
函数内 `bufp1 = &buf[1]` 在 `.text` 生成重定位条目；全局指针初始化 `int *p = &buf[0]` 无 `mov` 指令，是在 `.rel.data` 里直接改写 `.data` 节的 4 字节初值！
:::
::::

### 自测练习

**自测 1（双公式 + 非零加数演算，改编自 第 5 章习题 11）**
可重定位目标文件 `swap.o` 的 `.text` 节反汇编片段如下：
```text
00000000 <swap>:
   ...
   6:  c7 05 00 00 00 00 04   movl $0x4, 0x0
   d:  00 00 00
              8: R_386_32  .bss
              c: R_386_32  buf
  10:  a1 00 00 00 00         mov  0x0, %eax
             11: R_386_32  bufp0
  ...
  33:  e8 fc ff ff ff         call 34 <swap+0x34>
             34: R_386_PC32  helper
```
假设链接合并后，可执行文件中：`swap` 起始地址为 `0x08048400`，`helper` 起始地址为 `0x080483d0`，`.bss` 首址（即 `bufp1`）为 `0x08049700`，`buf` 为 `0x08049620`，`bufp0` 为 `0x08049628`。请计算这 4 处重定位的 32 位十六进制结果及写入机器码中的小端字节序列。

::: details 点击查看逐步解答
1. **`r_offset = 0x8`（`R_386_32`, `.bss`）**：
   - 原占位 `00 00 00 00` $\Rightarrow A = 0$；
   - 重定位值 $= S + A = \text{0x08049700} + 0 = \mathbf{\text{0x08049700}}$，小端字节：`00 97 04 08`。
2. **`r_offset = 0xc`（`R_386_32`, `buf`）**：
   - 原占位 `04 00 00 00` $\Rightarrow A = +4$（对应 `&buf[1]`）；
   - 重定位值 $= S + A = \text{0x08049620} + 4 = \mathbf{\text{0x08049624}}$，小端字节：`24 96 04 08`。
3. **`r_offset = 0x11`（`R_386_32`, `bufp0`）**：
   - 原占位 `00 00 00 00` $\Rightarrow A = 0$；
   - 重定位值 $= \mathbf{\text{0x08049628}}$，小端字节：`28 96 04 08`。
4. **`r_offset = 0x34`（`R_386_PC32`, `helper`）**：
   - $P = \text{ADDR}(\text{swap}) + \text{0x34} = \text{0x08048434}$，占位 `fc ff ff ff` $\Rightarrow A = -4$，即下一条指令地址 $\text{PC} = P - A = \text{0x08048438}$；
   - 重定位值 $= S + A - P = S - \text{PC} = \text{0x080483d0} - \text{0x08048438} = -\text{0x68} = \mathbf{\text{0xffffff98}}$；
   - 小端字节：`98 ff ff ff`（完整指令变为 `e8 98 ff ff ff`）。
:::

**自测 2（逐字节排查 `.o` 中的重定位条目）**
阅读下面 IA-32 可重定位目标文件 `foo.o` 的 `.text` 反汇编（`g_arr` 为外部 `int` 数组，`bar` 为外部函数）：
```text
00000000 <foo>:
 0:  55                       push  %ebp
 1:  89 e5                    mov   %esp, %ebp
 3:  83 ec 18                 sub   $0x18, %esp
 6:  8b 45 08                 mov   0x8(%ebp), %eax
 9:  8b 14 85 0c 00 00 00     mov   0xc(,%eax,4), %edx
10:  89 14 24                 mov   %edx, (%esp)
13:  e8 fc ff ff ff           call  14 <foo+0x14>
18:  85 c0                    test  %eax, %eax
1a:  75 05                    jne   21 <foo+0x21>
1c:  b8 00 00 00 00           mov   $0x0, %eax
21:  c9                       leave
22:  c3                       ret
```
请列出 `foo.o` 的 `.rel.text` 节中全部重定位条目（`r_offset`、符号、类型、预存加数 `A`），并说明为何 `1a` 和 `1c` 处不需要重定位。

::: details 点击查看逐步解答
共有 **2 处**重定位条目：
1. 指令 `0x9: 8b 14 85 0c 00 00 00`（访问 `g_arr[i + 3]`）：指令头 `8b 14 85` 占 **3 字节**，故 **`r_offset = 0x9 + 3 = 0xc`**，目标符号 **`g_arr`**，重定位类型 **`R_386_32`**，预存加数 **`A = 0xc = +12`**（3 个 `int` 的偏移）。
2. 指令 `0x13: e8 fc ff ff ff`（调用 `bar`）：指令头 `e8` 占 1 字节，故 **`r_offset = 0x13 + 1 = 0x14`**，目标符号 **`bar`**，重定位类型 **`R_386_PC32`**，预存加数 **`A = -4`**。

**排除项说明**：
- `0x1a: 75 05 jne 21` 是函数 `foo` 内部的条件跳转，偏移 `+5` 在汇编阶段已确定，与链接无关；
- `0x1c: b8 00 00 00 00 mov $0x0, %eax` 是将常量整数 `0` 装入返回值寄存器，并非符号地址占位。
:::

**自测 3（必考易漏点：`.data` 节指针初始化重定位 + 可执行文件反向识别）**
某 C 源文件 `p.c` 中有全局定义：
```c
extern int buf[];          /* 定义在另一模块，链接后首址为 0x08049620 */
int *p1 = &buf[0];         /* 位于 .data 节偏移 0x0 */
int *p2 = &buf[2];         /* 位于 .data 节偏移 0x4 */
```
1. 为什么在 `p.o` 的 `.text` 节反汇编里根本看不到给 `p1`、`p2` 赋值的 `mov` 指令，但链接器仍然必须为它们执行重定位？这两条重定位条目存放在哪个节？
2. 写出这两条重定位条目的 `r_offset`、目标符号、重定位类型、`p.o` 中 `.data` 节预存加数 `A`，以及链接后填入可执行文件 `.data` 节的 4 字节小端序列。

::: details 点击查看逐步解答
1. 全局指针的初值属于编译/链接期静态初始化，编译器直接把地址占位值放进 **`.data` 节**，无需运行时执行 `mov` 指令；但在生成 `p.o` 时 `buf` 的最终虚拟地址未知，因此汇编器必须在 **`.rel.data`** 节中生成重定位条目，由链接器在合并节之后改写 `.data` 中对应位置的 4 字节（复习课明确提醒：大题极易漏掉 `.data` 里的指针初始化重定位！）。
2. 两条条目均在 **`.rel.data`** 节：
   - **`p1`**：`r_offset = 0x0`，符号 `buf`，类型 **`R_386_32`**，预存加数 `A = 0`（`00 00 00 00`）；链接后值 $= \text{0x08049620} + 0 = \mathbf{\text{0x08049620}}$，小端字节 `20 96 04 08`。
   - **`p2`**：`r_offset = 0x4`，符号 `buf`，类型 **`R_386_32`**，预存加数 `A = 8`（`2 × sizeof(int) = 8`，即 `08 00 00 00`）；链接后值 $= \text{0x08049620} + 8 = \mathbf{\text{0x08049628}}$，小端字节 `28 96 04 08`。
:::

**自测 4（动态链接的优点与相对地址原理 · 紧扣 5.5.1–5.5.3 考纲范围）**
复习课明确 `*5.5.4`（PIC/GOT/PLT 细节）划掉不考，重点掌握 `5.5.1–5.5.3` 动态链接相对静态链接的差异。请回答：
1. 与静态链接（`.a`）相比，使用动态链接与共享库（`.so`）有哪些核心优点？（至少答 3 点）
2. 动态链接下，为何同一共享库 `.so` 被加载到不同进程时不能直接依赖写死的绝对代码地址，而是倾向于通过“相对 PC 引用”配合数据区指针表来定位目标？

::: details 点击查看逐步解答
1. **动态链接与共享库的三大核心优点**：
   - **节省磁盘空间**：标准库（如 `libc.so`）的代码无需复制到每一个可执行文件中，全系统磁盘只存一份；
   - **节省物理内存**：多个并发进程可以共享内存中同一份只读共享库代码页；
   - **易于升级与维护**：修复共享库 Bug 或升级版本时，只需替换 `.so` 文件，所有依赖它的应用程序无需重新编译链接。
2. **相对引用原因**：不同进程加载同一 `.so` 时，该共享库在各自虚拟地址空间中的加载基址往往不同（且代码段只读，不能在加载时原地修改指令写死绝对地址，否则会破坏多进程物理页共享）。因此指令中需避免硬编码外部绝对地址，改用相对 PC 的定位机制，把因进程而异的地址绑定隔离到各自私有的少量数据区中完成。
:::

> **纸上练习**：完成教材第 5 章第 11 题（`swap.o` 6 处重定位全表演算），先独立填写，再核对 第 5 章作业答案。

<Finish id="reloc" />
