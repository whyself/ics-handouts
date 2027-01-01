# 函数调用与栈帧

<FirstPass />

<dl class="sources chapter-sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.1（纸书 P.122–142）</span>
    <span>第 4 章课件 P6–39、47–54</span>
    <span>复习课件 P13–16、19</span>
    <span>第 4 章作业答案</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">官方样卷六/八/九</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋三/四</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋一</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋未编号栈题</a></span>
  </dd>
  <dt class="ex-must">必考</dt>
  <dd class="ex-line">① <b>第一必考大题：手画 IA-32 栈帧</b>——<span class="tq">师言：“画栈帧——必考啊！”“第四章最核心的是会画函数的栈帧”</span><span class="ts">（教超 18:23 / 录1221 18:10）</span>，以汇编为准、逐条盯 ESP（警惕往年“连调 3 次考第 3 次栈帧”变式，<span class="ts">录1221 31:00</span>，P.122–136）；② <b>x86-64 整型/指针传参</b>：<span class="tq">师言：“其他不考，但这个要知道”“前 6 个走寄存器，超出走栈，可以翻书”</span><span class="ts">（录1221 32:03–35:33）</span>（P.136–141）。</dd>
  <dt class="ex-skip">不考</dt>
  <dd class="ex-line muted">*4.1.7 x86-64 浮点 XMM 传参与复杂返回值：<span class="tq">师言：“不考这个浮点”“不在考试范围内”</span><span class="ts">（思源 05:46, 07:06 / 录1221 32:43）</span>（P.141–142）；函数开头 16B 栈对齐：<span class="tq">师言：“大家不用管，不会考”</span><span class="ts">（录1221 13:07）</span>（P.125）。</dd>
</dl>

<div class="chips">
  <span class="chip">调用约定与栈帧</span>
  <span class="chip">作用域与生存期</span>
  <span class="chip">保存寄存器与 16B 对齐</span>
  <span class="chip">递归与栈溢出</span>
  <span class="chip">IA-32 vs x86-64</span>
  <span class="chip">x87 浮点栈与 XMM</span>
</div>

在 CPU 眼里，程序里只有一套共享的通用寄存器和一个全局地址空间。当函数 `P` 调用函数 `Q`，`Q` 又调用 `R`（甚至递归调用自己）时，系统必须同时解决四个难题：**怎么跳过去还能准确跳回来？参数和返回值放哪？两层函数都想用同一个寄存器怎么不互相覆盖？每层函数的局部变量住在哪？** x86 体系的答案是用<strong>用户栈（User Stack）</strong>配合**过程调用约定（ABI）**，为每次活跃的函数调用划出一块独立区域——**栈帧（Stack Frame）**。

---

## 一、过程调用的六步流程与 IA-32 栈帧

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.1.1（纸书 P.122–125）</span>
    <span>第 4 章课件 P6–12</span>
    <span>复习课件 P13–14</span>
  </dd>
</dl>

### 1. 为什么非用“栈”不可？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.122–123</b><span class="depth"><span class="tq">师言：“为什么不用保存 ESP？因为返回交界处就能确定，只有旧栈底 EBP 必须保存”</span><span class="ts">（录1221 21:35）</span></span></p>

函数调用天然满足**后进先出（LIFO）**：最后被调用的函数总是最先执行完毕并返回。x86 架构的用户栈位于高地址区域（IA-32/Linux 典型地址如 `0xbfffxxxx`），**从高地址向低地址生长**——入栈（`push`）使栈顶指针 `%esp` **减小**，出栈（`pop`）使 `%esp` **增大**。每次进入一个新函数，就从当前栈顶往下再切一段空间作它的栈帧；函数返回时把这段空间原样回收。

### 2. 调用者 P 与被调用者 Q 的六步接力

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.122–125</b><span class="depth"><span class="tq">师言：“画栈帧——必考啊！”“第四章最核心是会画栈帧”“push/pop 别漏 ESP±4”</span><span class="ts">（教超 18:23 / 录1221 18:10, 29:43）</span></span></p>

设过程 `P` 调用过程 `Q`，整个生命周期分为六个标准步骤（课件 P6、P11）：

1. **P 准备参数**：保存 P 自己还需使用的**调用者保存寄存器**，再把入口实参**从右向左**放到栈帧底部（参数区）；
2. **P 执行 `call Q`**：硬件自动完成两件事——`R[esp] ← R[esp] - 4; M[R[esp]] ← 返回地址`（即 `call` 的**下一条指令地址**），再把 `Q` 的入口地址装入 `%eip`；
3. **Q 准备阶段（Prologue）**：
   - `pushl %ebp; movl %esp, %ebp`：保存 P 的旧帧底指针，建立 Q 自己的帧底 `%ebp`；
   - `subl $N, %esp`：向下拉伸 `%esp`，为局部变量、对齐空洞和后续调用参数预留空间；
   - 若 Q 要用到被调用者保存寄存器，用 `pushl` 把它们的旧值存进栈帧（保护现场）；
4. **Q 执行过程体**：通过正偏移访问入口参数、负偏移访问局部变量，运算完成后把返回值放入规定寄存器（整数放 `EAX`，x87 浮点放 `ST(0)`）；
5. **Q 结束阶段（Epilogue）**：恢复保存的寄存器，再执行 `leave` 释放栈帧——`leave` 严格等价于两条指令：
   ```text
   movl %ebp, %esp    # 一步把栈顶拉回当前帧底，释放全部局部变量与临时区
   popl %ebp          # 弹出 P 的旧 EBP 恢复帧底，同时 ESP 指回“返回地址”
   ```
6. **Q 执行 `ret`**：硬件自动完成 `R[eip] ← M[R[esp]]; R[esp] ← R[esp] + 4`，控制流精确回到 `P` 中 `call` 的下一条指令。

::: def IA-32 入口参数的固定坐标规律（i386 System V ABI）
因为 `pushl %ebp; movl %esp, %ebp` 之后，`0(%ebp)` 存着旧 `%ebp`（4B），`4(%ebp)` 存着返回地址（4B），而 i386 ABI 规定**栈中每个基本类型参数按 4 字节对齐**（即使是 `char` 或 `short` 也占 4B 槽位，且从右向左压栈），所以在被调函数 Q 内部：
- 第 1 个入口参数恒在 **`8(%ebp)`**
- 第 2 个入口参数恒在 **`12(%ebp)`**（即 `0xc(%ebp)`）
- 第 3 个入口参数恒在 **`16(%ebp)`**（即 `0x10(%ebp)`），若某参数是 8B `double` 则占连续 8 字节，后续参数偏移再顺延 +8。
:::

### 3. 寄存器保存约定、16 字节对齐与省帧指针

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.123–125</b><span class="depth"><span class="tq">师言：“函数开头栈对齐指令大家不用管，不会考大家的”</span><span class="ts">（录1221 13:07）</span> · 记 Caller vs Callee 保存寄存器</span></p>

- **调用者保存寄存器（Caller-saved）**：`EAX`、`ECX`、`EDX`。被调用者 Q 可以放手使用，无需压栈保存；如果 P 希望调用 Q 回来后里面的值还在，P 自己必须在 `call` 前保存。因此**编译器应优先分配 `EAX`/`ECX`/`EDX`** 以省去准备/结束阶段的压栈出栈开销。
- **被调用者保存寄存器（Callee-saved）**：`EBX`、`ESI`、`EDI`（以及负责维护栈帧结构的 `EBP`、`ESP`）。如果 Q 想用其中任意一个，**必须**在准备阶段先压栈保存，结束阶段弹出恢复，保证 P 看来它们的值纹丝未动。
- **为什么栈帧里常出现“莫名其妙的未用空洞”？（16 字节栈对齐）**
  读真题反汇编时经常发现：局部变量明明只要 12 字节，GCC 却 `sub $0x14, %esp`（20 字节），甚至在压参数前莫名多一条 `sub $0x4, %esp` 或 `sub $0x8, %esp`（见下文 2021 秋、2023 秋真题）。原因在 教材 4.1.1（纸书 P.122–125） 中有明确说明：**Linux GCC 为兼容 x86 的 16 字节数据对齐要求（尤其是 SSE 向量指令），规定执行 `call` 指令前 `%esp` 必须是 16 字节的整数倍**，单个函数完整栈帧（含旧 `EBP`、局部变量、参数区与返回地址）也常凑成 16 字节的倍数。
- **省去帧指针（`-fomit-frame-pointer`）**：如果一个函数的栈帧大小在编译期完全固定（没有动态变长数组 `alloca`/VLA），编译器完全不必专门占着 `%ebp`/`%rbp` 指帧底，直接用 **`%esp`/`%rsp` 的正偏移**就能访问全部局部变量和参数（例如 2019 秋 `main` 用 `0x1c(%esp)` 访问 `j`）。这在 **x86-64 中是默认做法**，不仅省掉 `push %rbp; mov %rsp, %rbp; pop %rbp`，还把 `%rbp` 释放出来充当普通被调用者保存寄存器。

---

## 二、变量的作用域、生存期与传参/返回

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.1.2–4.1.3、4.1.5（纸书 P.125–132、133–136）</span>
    <span>第 4 章课件 P13–16、27–30</span>
  </dd>
</dl>

### 1. 作用域 vs 生存期：从虚拟内存位置彻底分清

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.125–127</b><span class="depth"><span class="tq">师言：“必须以汇编为准判断局部变量是否在栈帧中（可能被放进寄存器）”</span><span class="ts">（教超 18:40 / 录1221 22:45）</span></span></p>

很多初学者搞混“哪里能访问（作用域）”和“什么时候存在（生存期）”。把两件事映射到底层内存映像（详见[ELF、符号与加载](/study/elf)），立刻一目了然：

| 变量类别 | 语法示例 | 作用域（可见范围） | 生存期（存活时间） | 内存存放区 | 未显式初始化时的初值 |
| --- | --- | --- | --- | --- | --- |
| 普通全局变量 | 函数外 `int g;` | 整个程序（跨文件可用 `extern`） | 整个程序运行期 | `.data` / `.bss` | 默认为 **0** |
| 静态全局变量 | 函数外 `static int sg;` | **仅本源文件** | 整个程序运行期 | `.data` / `.bss` | 默认为 **0** |
| 静态局部变量 | 函数内 `static int s;` | **仅本函数内** | **整个程序运行期**（多次调用共享同一单元） | `.data` / `.bss` | 默认为 **0**（加载/链接期初始化，见 2023 六.4） |
| 非静态局部变量（`auto`） | 函数内 `int x;` | 仅本函数/语句块内 | **仅本次函数调用期间**（随栈帧建而建、毁而毁） | **用户栈帧**（或寄存器） | **未定义残值**（上次栈帧留下的垃圾） |
| 动态分配变量 | `malloc(...)` | 凭指针可达处 | `malloc` 到 `free` 之间 | **堆区（Heap）** | 未定义（`calloc` 会清零） |

::: warn 两个高频理解坑（课件 P27–30、教材 4.1.5）
1. **同名遮蔽 + 未初始化栈残值**：若全局定义了 `int x = 100;`，而 `main()` 内又写了 `int x; printf("%d", x);`，函数内的 `auto` 局部变量 `x` 会遮蔽全局 `x`。由于编译器不会给栈上 `auto` 变量自动清零，打印出来的不是 `100` 也不是 `0`，而是该栈单元里残留的随机垃圾值（例如 `-1217400844`）。
2. **局部变量在栈帧里的排列顺序未定义**：C 标准不规定同函数内多个非静态局部变量按高到低还是按声明顺序排布；简单标量变量在优化后可能根本不进栈，直接留在寄存器里，但需要保留可寻址存储的**局部数组、结构体和被取地址的自动变量**在本课例题中常放在栈帧里，优化后要以实际指令为准。
:::

### 2. 按值传递 vs 按地址传递

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.127–132</b><span class="depth"><span class="tq">师言：“函数调用过程和参数的传递都要熟悉”</span><span class="ts">（录1221 21:51）</span> · 读懂压值副本 vs 压指针地址</span></p>

用 课件 P13–16 的两个典型案例直击本质：
- **按值传递** `swap(a, b)`：调用者把 `a` 和 `b` 的数值副本（15 和 22）放进参数区 `8(%ebp)` 和 `12(%ebp)`。被调函数内部哪怕把 `8(%ebp)` 和 `12(%ebp)` 互换了，改的也是**参数区里的副本**；一旦返回，原变量 `a` 和 `b` 原封不动。
- **按地址传递** `swap(&a, &b)`：调用者把 `&a` 和 `&b` 两个内存地址送入 `8(%ebp)` 和 `12(%ebp)`。被调函数先取出地址，再通过间接寻址直接改写调用者栈帧中的原始存储单元，返回后修改依然生效。
- **嵌套易错变式（课件 P16）**：过程 `P` 传实参 `100, 200` 调用 `caller(int a, int y)`，`caller` 再执行 `test(x, &y)` 把 `*ptr`（即 `y`）改为 `300`。注意：`y` 位于 `P` 栈帧中专门为 `caller` 准备的入口参数槽里，所以 `test` 返回后 `caller` 能看到 `y = 300`；但 `caller` 返回 `P` 之后，P 里并没有任何变量名绑定那个临时参数槽，因此 `P` 无法直接引用该结果（除非 `caller` 通过 `return` 返回）。
- **样卷八视角衔接（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷第 3 页</a>）**：若把 `bubsort` 的全局数组 `rec_idx[256]` 改为 `main` 内的局部变量，则必须把 `sort()` 改为按地址传参 `void sort(INDEX *rec_idx)`；程序指令条数会**增加**（`main` 需额外传参，`sort` 需执行 `movl 8(%ebp), %ecx` 从入口参数槽取首址，再按 `(%ecx,%eax,8)` 访问，详见[数组、结构体与对齐](/study/layout)）。若声明为非静态局部数组，它位于 **`main` 函数的栈帧（用户栈区）**；若加 `static` 变为静态局部数组，则改驻**可读可写数据段**。

### 3. 返回值放在哪里？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.133–136</b><span class="depth"><span class="tq">师言：“x86-64 复杂返回规则不在考试范围，只记整数返回值通过 EAX/RAX 传递”</span><span class="ts">（思源 07:06–07:25）</span></span></p>

| 平台架构 | 整数 / 指针返回值 | 浮点返回值 |
| --- | --- | --- |
| **IA-32 / Linux** | **`EAX`**（8/16 位用 `AL`/`AX`；64 位 `long long` 用 `EDX:EAX`） | x87 浮点寄存器栈顶 **`ST(0)`**（例如 2019 秋三、`fldl -0x10(%ebp)`） |
| **x86-64 / Linux** | **`RAX`**（32/16/8 位用 `EAX`/`AX`/`AL`） | SSE/AVX 寄存器 **`XMM0`** |

---

## 三、递归调用与循环的时空代价

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.132–133</b><span class="depth"><span class="tq">师言：“往年考过连调三次（add/printf/…），跳过前两次直接让你画第三次调用时的栈帧”</span><span class="ts">（录1221 31:00–32:00）</span></span></p>

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.1.4（纸书 P.132–133）</span>
    <span>第 4 章课件 P17–18、47–48</span>
    <span>复习课件 P19</span>
  </dd>
</dl>

把“求 $0 + 1 + 2 + \dots + n$”分别写成递归版 `nn_sum(n)` 和循环版，从机器级视角比较二者开销：

- **递归版**：每深入一层调用 `nn_sum(n-1)`，都要执行完整的准备阶段、保存现场（如 `EBX` 存本层 `n`）、准备新实参 `n-1`、`call` 压返址和结束阶段。栈上同时最多存在 **$n + 1$ 个 `nn_sum` 栈帧**。按教材统计，每层栈帧占 16B，总栈开销达 **$(16n + 12)\text{ B}$**，时间上比循环多执行至少 **$16n$ 条指令**。若系统默认栈大小上限为 2 MB，当递归深度 $n \approx 2\text{ MB} / 16\text{ B} = 2^{17} = 131072$ 时，栈指针越过栈区底界，触发<strong>栈溢出（Stack Overflow）</strong>崩溃。
- **循环版**：只需 1 个极简栈帧（仅保存旧 `EBP` 占 4B，局部变量 `i` 和 `result` 全放寄存器 `EDX`/`EAX`），无反复建帧、毁帧与压返址开销。

::: qa 递归调用 `nn_sum(n)` 时，栈里压入的 $n+1$ 个返回地址全部相同吗？
**不完全相同。** 最外层由调用者 `P` 调用 `nn_sum(n)` 时，压入的是 `P` 中 `call nn_sum` 的下一条指令地址；而后面 `nn_sum(n)` 调 `nn_sum(n-1)` …… 一直到调 `nn_sum(0)` 的这 $n$ 次自调用，因为全由 `nn_sum` 内部**同一条 `call` 指令**发出，所以压入的 $n$ 个返回地址**完全相同**。
:::

---

## 四、IA-32 与 x86-64 调用约定全对比（含 x87 与 XMM）

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 4.1.6（纸书 P.136–141）、*4.1.7（P.141–142 不考）</span>
    <span>第 4 章课件 P33–39、50–54</span>
    <span>复习课件 P15–16</span>
  </dd>
</dl>

> **64 位考纲界定**：必考三件事——① `long`/指针 8B；② 按自身宽度 8B 对齐；③ 前 6 个整型/指针参数走寄存器（熟查不同位宽子名）且第 7 起走栈。`*4.1.7` 浮点 `XMM` 传参与复杂返回值明确不考。

IA-32 只有 8 个通用寄存器，参数被迫全走内存栈；x86-64 把通用寄存器扩充到 16 个（新增 `R8`–`R15`），并把 128 位 `XMM` 寄存器扩充到 16 个（`XMM0`–`XMM15`），彻底摆脱了低效的 x87 浮点栈，绝大多数过程调用**直接在寄存器里完成传参，甚至无需建栈帧**。

### 1. IA-32 vs x86-64 调用约定核心对照表

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.136–141</b><span class="depth"><span class="tq">师言：“64 位其他不考，但数据宽度、对齐、前 6 参走寄存器/第 7 起走栈要知道，可以翻书”</span><span class="ts">（教超 00:08 / 录1221 32:03–35:33）</span></span></p>

| 比较维度 | IA-32 / Linux (`i386 System V ABI`) | x86-64 / Linux (`AMD64 System V ABI`) |
| --- | --- | --- |
| 地址宽度与压栈粒度 | 32 位（4B），`call` 使 `ESP -= 4` | 64 位（8B），`callq` 使 `RSP -= 8` |
| 整型 / 指针参数传递 | **全部通过栈**，从右向左压栈，每个基本类型按 **4B 对齐** | 前 **6** 个依次放 **`RDI, RSI, RDX, RCX, R8, R9`**（按宽度取 `EDI/DI/DIL` 等子寄存器）；第 7 个起通过栈传递，每个基本类型占 **8B** |
| 浮点架构与浮点参数 | 默认 **x87 FPU**（80 位扩展精度寄存器栈 `ST(0)..ST(7)`）；浮点实参通过**内存栈**传递（`float` 占 4B、`double` 占 8B；但传给 `printf` 等可变参数函数时 **`float` 自动提升为 8B `double`**） | 默认 **SSE / AVX**（128 位 `XMM` 寄存器）；前 **8** 个浮点参数依次放 **`XMM0`–`XMM7`**，第 9 个起通过栈传递（各占 8B） |
| 整型与浮点混合传参 | 按从右到左顺序全部依次入栈 | **两套寄存器队列各自独立编号。** 整型/指针按序占 `RDI..R9`，浮点按序占 `XMM0..XMM7` |
| 返回值寄存器 | 整数 `EAX`（64 位 `EDX:EAX`）；浮点 **`ST(0)`** | 整数 `RAX`；浮点 **`XMM0`** |
| **调用者保存寄存器** | `EAX, ECX, EDX` | `RAX, R10, R11`，参数寄存器 `RDI, RSI, RDX, RCX, R8, R9`，以及**全部 `XMM0`–`XMM15`** |
| **被调用者保存寄存器** | `EBX, ESI, EDI`（及 `EBP, ESP`） | **`RBX, RBP, R12, R13, R14, R15`**（及 `RSP`） |
| 帧指针使用 | 通常用 `EBP` 指帧底 | 默认**省去帧指针**，直接用 `RSP` 寻址，`RBP` 改作普通被调用者保存寄存器 |

> **附注（Win64/MSVC 差异，见 课件 P53）**：Windows 64 位只用 **4** 个寄存器传参（整型 `RCX, RDX, R8, R9`，浮点 `XMM0`–`XMM3`），且混合传参时按位置严格一一对应而非独立编号；考试未特别说明时默认一律按 **Linux / GCC** 规范作答。

::: ex 混合传参编号演示（选看 · 教材 *4.1.7 浮点 XMM 传参复习课明确不考）
函数原型：`double funct(int i, double x, long j, double y, double *yptr)`
在 x86-64/Linux 下各参数落点如下（千万别把 `j` 算成第 3 个整型）：
- 整型/指针队列：`i`（第 1 个）→ **`EDI`**，`j`（第 2 个）→ **`RSI`**，`yptr`（第 3 个）→ **`RDX`**；
- 浮点队列：`x`（第 1 个）→ **`XMM0`**，`y`（第 2 个）→ **`XMM1`**；
- 返回值 → **`XMM0`**。
:::

:::: skip-sec

### 2. 跨架构神题：`double a = 10; printf("a = %d\n", a);` 为什么结果全不同？

<p class="book-pg skip"><span class="lvl">不考</span><b class="pg">纸书 P.136–142</b><span class="depth"><span class="tq">师言：“4.1.7 浮点参数传递划掉不考”“肯定不会加 Windows”</span><span class="ts">（思源 05:46, 08:24 / 录1221 32:43）</span></span></p>

这是 课件 P50–54 和 教材 4.1.6–4.1.7（纸书 P.136–142，*4.1.7 不考） 的王牌对比案例。先写出 `double 10.0` 的 64 位 IEEE 754 编码：$10 = 1.01_2 \times 2^3$，阶码 $1023 + 3 = 1026 = \text{0x402}$，尾数高 2 位 `01`，故 64 位机器数为 **`0x40240000_00000000`**（低 32 位全 `0`，高 32 位 `0x40240000`）。

1. **IA-32 / Linux（输出 `a = 0`）**：参数全部压栈。调用者用 `fldl` / `fstpl`（若 `a` 是 `float` 则先 `flds` 读成 80 位再 `fstpl` 存成 64 位 `double`）把 `a` 的 8 字节按小端存入参数槽：`4(%esp)..7(%esp)` 放低 32 位 `00 00 00 00`，`8(%esp)..11(%esp)` 放高 32 位 `00 00 24 40`。而 `printf` 看到 `%d`，只去读紧跟格式串指针后面的 **4 字节** `4(%esp)..7(%esp)`——恰好全 0，因此稳定打印 **`a = 0`**。
2. **x86-64 / Linux（输出随机不确定值）**：调用者把格式串地址放进 `EDI`，把浮点实参 `a` 放进 **`XMM0`**（并且按变参约定设 `EAX = 1` 表示用了 1 个 XMM 寄存器）。但 `printf` 看到 `%d`，认为第 2 个参数是整数，于是根本不看 `XMM0`，直接去读第 2 个整型参数寄存器 **`ESI`**。`ESI` 里装的却是进入 `main` 之前遗留的未知残值，因此打印一个不确定的数。
3. **Win64 / MSVC（输出 `a = 0`）**：Win64 针对可变参数函数，除了把 `a` 放进 `XMM1`，还会同时镜像一份 64 位比特流到对应的通用寄存器 **`RDX`**；`printf` 读 `EDX`（`RDX` 低 32 位），正好是全 0，因此又打出了 `0`。

::::

---

## 五、动手画栈帧：方法论、交互实验与真题精解

考场上几乎必有一道 **6–10 分的画栈帧大题**。画栈帧绝不能凭感觉猜，严格按以下五步追踪机器指令即可百发百中：

::: prin 画 IA-32 栈帧的“五步机械追踪法”
1. **定零点（找帧底）**：找到 `push %ebp; mov %esp, %ebp`，标定 **`EBP + 0`**（放调用者的旧 `EBP`，占 4B：`ebp+0 .. ebp+3`），其上方 `EBP + 4` 为返回地址，`EBP + 8, +12, ...` 为调用者传入的实参。
2. **步步算 `ESP`**：从 `mov %esp, %ebp`（此时 `ESP = ebp`）出发，每遇到一条改 `%esp` 的指令就更新账本：
   - `push reg/imm`：`ESP -= 4`（并在新 `ESP` 处记下压入的内容）；
   - `sub $k, %esp` 或 `lea -k(%esp), %esp`：`ESP -= k`；
   - `add $k, %esp`：`ESP += k`；
   - `call target`：**执行后 `ESP -= 4`**，新 `ESP` 处存入 `call` 的下一条指令地址（返回地址）。注意看清题目问的是“执行 `call` **之前**”还是“执行 `call` **之后**”。
3. **按 `-k(%ebp)` 填局部槽位**：扫一遍函数体里所有以 `(%ebp)` 为基址的内存访问，把对应的 C 局部变量填到准确偏移（注意字节宽：`char` 1B、`short` 2B、`int`/指针 4B、`double` 8B，**起始地址是该变量的最低字节地址**）。
4. **填出口参数区**：把 `call` 子函数前通过 `push` 或 `mov ..., k(%esp)` 写入的参数标清楚（按 C 变量名或表达式标注）。
5. **检查收尾标注**：标明**高地址在上 / 低地址在下**、明确标出 `EBP` 和 `ESP` 箭头，以及题目要求的偏移表示形式（如 `ebp-0xc`）或绝对虚拟地址。
:::

先在下面的交互栈帧实验室里单步跟踪 `push` / `sub` / `call` / `leave` / `ret` 如何推动 `EBP` 和 `ESP` 移动：

<StackBench />

### 真题 1：官方样卷六 & 样卷九（`sort` 栈帧与绝对虚拟地址）

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.122–125, 133–136</b><span class="depth"><span class="tq">师言：“样卷考执行到某条指令时栈帧和 EBP/ESP；分清 &#36;24（十进制）与 0x24（十六进制）”</span><span class="ts">（录1221 23:47, 25:10, 1:20:52）</span></span></p>

<dl class="sources">
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷第 1、3、4 页</a></span>
  </dd>
</dl>

看 `sort()` 开头指令：
```text
1  8048530:  push  %ebp
2  8048531:  mov   %esp, %ebp
3  8048533:  sub   $0x10, %esp          # ESP = ebp - 16
4  8048536:  movl  $0x0, -0x8(%ebp)     # swapped = 0  → 占 ebp-8 .. ebp-5 (4B)
5  804853d:  movl  $0x0, -0x4(%ebp)     # i = 0        → 占 ebp-4 .. ebp-1 (4B)
...
16 8048571:  mov   %al, -0x10(%ebp)     # temp.key     → 占 ebp-16 (1B，后有 3B 填充 ebp-15..-13)
19 804857e:  mov   %eax, -0xc(%ebp)     # temp.pdata   → 占 ebp-12 .. ebp-9 (4B)
```

| 相对 EBP 偏移 | 字节范围（若进 `sort` 前 `R[esp]=0xbffa003c`） | 存放内容 |
| --- | --- | --- |
| `EBP + 4`（`main` 帧） | `0xbffa003c ~ 0xbffa003f` | `call sort` 压入的返回地址 |
| **`EBP + 0`**（帧底） | **`0xbffa0038 ~ 0xbffa003b`** | 调用者 `main` 的旧 `EBP` 值（4B） |
| `EBP - 4` | `0xbffa0034 ~ 0xbffa0037` | 局部变量 `int i`（4B） |
| `EBP - 8` | `0xbffa0030 ~ 0xbffa0033` | 局部变量 `int swapped`（4B） |
| `EBP - 12` | `0xbffa002c ~ 0xbffa002f` | `temp.pdata`（4B 指针） |
| **`EBP - 16`（`ESP`）** | **`0xbffa0028 ~ 0xbffa002b`** | `temp.key`（占最低 1B `0xbffa0028`）+ 3B 结构内部填充 |

> **样卷九关键推导**：跳转到 `sort` 第一条指令尚未执行时，`call` 已把返回地址压在 `0xbffa003c`（4B），此时 `R[esp] = 0xbffa003c`。执行 `push %ebp` 后 `R[esp]` 减 4 变成 **`0xbffa0038`** 并存入 `EBP`（旧 EBP 占 `0xbffa0038..0xbffa003b`）；再 `sub $0x10, %esp` 后 `R[esp] = 0xbffa0028`。所以 `sort` 栈帧的虚拟地址范围是 **`0xbffa0028 ~ 0xbffa003b`**（底部 `EBP = 0xbffa0038`，顶部 `ESP = 0xbffa0028`）。注意 `0xbffa0000 ~ 0xbffa003f` 恰好同属一个 64B 主存块，因此 `main` 的 `call` 写返回地址时已经把该块调入数据 Cache 第 0 组，后面访问 `sort` 所有局部变量**全命中、零缺失**。

### 真题 2：2019 秋第四题（`main` 与 `fun` 栈帧 + 浮点 `double` 布局）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.122–132</b><span class="depth">历年真题 · 练双栈帧衔接（注：<span class="tq">师言：“今年汇编肯定不出现浮点指令”</span><span class="ts">（录1221 00:35）</span>）</span></p>

<dl class="sources">
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋第 1–2 页</a></span>
  </dd>
</dl>

`fun(int i)` 中声明了 `volatile double d[1] = {-19.5}; volatile int a[2];`，反汇编关键行：
```text
804841d:  push  %ebp
804841e:  mov   %esp, %ebp
8048420:  sub   $0x10, %esp                 # ESP = ebp - 16
8048423:  fldl  0x8048530                   # 从 .rodata 载入 -19.5 到 ST(0)
8048429:  fstpl -0x10(%ebp)                 # 存 d[0] 到 ebp-16 .. ebp-9 (8B)
804842c:  mov   0x8(%ebp), %eax             # 取入口参数 i
804842f:  movl  $-1020, -0x8(%ebp,%eax,4)   # a[0] 在 ebp-8，a[1] 在 ebp-4。
8048437:  fldl  -0x10(%ebp)                 # 返回值 d[0] 放进浮点栈顶 ST(0)
```
于是 `main` 与 `fun` 衔接处的完整栈帧自高向低依次为：
- `EBP + 8`（`main` 帧）：入口参数 `i`（4B）
- `EBP + 4`（`main` 帧）：返回地址（`0x804845b`，即 `main` 中 `call fun` 的下一条指令地址，4B）
- **`EBP + 0`**（`fun` 帧底）：`EBP` 的旧值（4B）
- `EBP - 4`：`a[1]`（4B）
- `EBP - 8`：`a[0]`（4B）
- **`EBP - 16`（`ESP`）**：`d[0]`（占 8B：`ebp-16 .. ebp-9`；当 `i = 2` 时 `a[2]` 越界写到 `ebp+0` 覆盖旧 EBP，返回 `main` 后访问 `j` 或后续操作触发段故障，见 2019 秋五）

### 真题 3：2021 秋第一题（`main` 调用 `getbyte` 的双栈帧衔接）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.122–125</b><span class="depth">历年高频母题 · 双栈帧衔接必练，逐条核对 call/leave/ret 后的 ESP</span></p>

<dl class="sources">
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋第 1–2 页</a></span>
  </dd>
</dl>

本题要求画出 `main` 调用 `getbyte(0xab, 0x2)` 时**包含两个函数**的完整栈帧，并分别以各自函数主体执行时的 `EBP` 标出偏移量。逐条追踪 `m2.o <main>` 与 `m1.o <getbyte>`：

- **`main` 侧指令**：`push %ebp; mov %esp,%ebp` → `push %ecx`（`-0x4`）→ `sub $0x14,%esp`（`-0x18`，局部变量 `char c` 在 `23: mov %al,-0x9(%ebp)`）→ `sub $0x8,%esp`（`-0x20`，8B 对齐填充）→ `push $0x2`（`-0x24`，参数 `idx`）→ `push $0xab`（`-0x28`，参数 `key`）→ `call getbyte`（`-0x2c`，返回地址 `main+0x20`）。
- **`getbyte` 侧指令**：`push %ebp; mov %esp,%ebp`（`EBP_getbyte = EBP_main - 0x30`）→ `sub $0x10,%esp`（`ESP = EBP_getbyte - 0x10`）→ `movb $0xff,-0x9(%ebp)`（`char b`）→ `mov %eax,-0x4(%ebp)`（`struct Record *p`）→ `movl $0x0,-0x8(%ebp)`（`struct Record *pp`）。

| 所属栈帧 | 相对本帧 `EBP` 的起始地址 | 另一帧 `EBP` 的对照位置 | 存放内容（C 变量 / 表达式） |
| --- | --- | --- | --- |
| `main` 帧 | `EBP_main + 0` | `EBP_main + 0` | 调用 `main` 的旧 `EBP`（4B） |
| `main` 帧 | `EBP_main - 0x4` | `EBP_main - 0x4` | 保存的 `%ecx`（4B） |
| `main` 帧 | `EBP_main - 0x9` | `EBP_main - 0x9` | 局部变量 `char c`（1B，前后 `-0x8..-0x5` 与 `-0x20..-0xa` 为填充/未用区） |
| `main` 帧（出口参数区） | `EBP_main - 0x24` | `EBP_getbyte + 0xc` | 第 2 实参 `idx = 0x2`（4B） |
| `main` 帧（出口参数区） | `EBP_main - 0x28` | `EBP_getbyte + 0x8` | 第 1 实参 `key = 0xab`（4B） |
| `main` 帧（返回地址） | `EBP_main - 0x2c` | `EBP_getbyte + 0x4` | 返回地址（`main+0x20` 处 `add $0x10,%esp` 的地址，4B） |
| **`getbyte` 帧底** | **`EBP_getbyte + 0`** | `EBP_main - 0x30` | `main` 的旧 `EBP`（4B） |
| `getbyte` 帧 | `EBP_getbyte - 0x4` | `EBP_main - 0x34` | 局部变量 `struct Record *p`（4B，占 `-0x4..-0x1`） |
| `getbyte` 帧 | `EBP_getbyte - 0x8` | `EBP_main - 0x38` | 局部变量 `struct Record *pp`（4B，占 `-0x8..-0x5`） |
| `getbyte` 帧 | `EBP_getbyte - 0x9` | `EBP_main - 0x39` | 局部变量 `char b`（1B，初值 `0xff`） |
| **`getbyte` 帧顶（`ESP`）** | **`EBP_getbyte - 0x10`** | `EBP_main - 0x40` | 未用/对齐填充空间（7B，占 `-0x10..-0xa`） |

### 真题 4：2023 秋未编号栈帧题（含 x87 `float` 提升为 `double` 传给 `printf`）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.122–125</b><span class="depth">历年真题 · 练实参压栈顺序与 printf 槽位（忽略已划掉的 x87 浮点指令细节）</span></p>

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span><a href="https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf" target="_blank" rel="noopener">学长全解 P270–271</a></span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋第 2 页</a></span>
  </dd>
</dl>

题干要求画出 `main.o` 执行完 `0x31: call 32`（即调用 `printf("%f\n", f)`）**之后**、被调函数返回前的 `main` 栈帧状态。逐条算 `ESP` 账本：

```text
 a: push %ebp                # ebp+0 : 旧 EBP (4B),  ESP = ebp
 b: mov  %esp, %ebp          # 帧底 EBP
 d: push %ecx                # ebp-0x4 : 保存的 ECX (4B),  ESP = ebp-0x4
 e: sub  $0x14, %esp         # 开 20B 空间,  ESP = ebp-0x18 (-24)
11: call test                # 返回后 ESP 仍为 ebp-0x18
16: flds 0x8000              # 将 float ar[0x2000] (-2.125) 压入 x87 浮点栈 ST(0)
1c: fstps -0xc(%ebp)         # 存入局部变量 float f（4B，位于 ebp-0xc .. ebp-0x9）
1f: flds -0xc(%ebp)          # 再将 f 压入 ST(0) 准备传参
22: sub  $0x4, %esp          # ESP = ebp-0x1c (-28)，4B 对齐填充。
25: lea  -0x8(%esp), %esp    # 等价于 sub $0x8, %esp → ESP = ebp-0x24 (-36)。
29: fstpl (%esp)             # 把 ST(0) 存成 8B double 写入 ebp-0x24..-0x1d（printf 第 2 参数）
2c: push $0x0                # ESP = ebp-0x28 (-40)，压入 "%f\n" 地址（printf 第 1 参数，4B）
31: call printf              # ESP = ebp-0x2c (-44)，压入返回地址 main+0x36（4B）。
```

::: warn 这道 2023 真题的三个高频扣分点
1. **`lea -0x8(%esp), %esp` 就是 `sub $0x8, %esp`**：别看到 `lea` 就跳过不改 `ESP`。目的操作数是 `%esp`，所以栈顶向下移动了 8 字节。
2. **`fstpl` 存的是 8 字节 `double`，不是 4 字节 `float`**：因为 `printf` 是可变参数函数，C 标准默认实参提升规定 `float` 必须自动转为 `double`（8B）压栈，这正是 `flds`（读 32 位）配 `fstpl`（写 64 位）的原因。
3. **审题看清“执行 `call` 之后”**：必须在最底端画上 **`call printf` 的返回地址（`main+0x36`）**，最终 **`ESP = ebp - 0x2c`（即 `ebp - 44`）**。
:::

---

## 六、本节速记与自测 {#practice}

::::: recap

::: card IA-32 栈帧速查
高地址向低地址生长。`EBP+8/+12` 实参（4B 对齐）、`EBP+4` 返址、`EBP+0` 旧 EBP、负偏移局部变量。`leave` = `mov %ebp,%esp; pop %ebp`。调用者保存 `EAX/ECX/EDX`，被调用者保存 `EBX/ESI/EDI`。
:::

::: card x86-64 传参速查（4.1.6 必考）
前 6 个整型/指针：`RDI, RSI, RDX, RCX, R8, R9`（熟查各宽度子名）；第 7 起走栈各占 8B；整型返回值放 `RAX`。被调用者保存：`RBX, RBP, R12–R15`。（`*4.1.7` 浮点 `XMM0–XMM7` 传参复习课已划掉不考）
:::

::: card 作用域与传参本质
`static` 局部变量虽只在函数内可见，但住 `.data/.bss`、全局生存期；`auto` 住栈帧、未初始化为残值。按值传副本、按址传指针；`printf` 变参会把 `float` 提升为 8B `double`。
:::

::: card 递归与省帧/对齐
递归每层新建独立栈帧，时空开销大、过深栈溢出。GCC 默认保证 `call` 前 16B 栈对齐（造成对齐空洞）；x86-64 默认省去 `RBP` 帧指针，直接用 `RSP` 寻址。
:::

:::::

### 自测练习

**自测 1（x86-64 参数映射与反汇编逆向，改编自 第 4 章习题 24）**
函数 `abc()` 过程体为：
```c
*b += c;
*a += *b;
```
在 x86-64/Linux 下编译得到的汇编为：
```text
abc:
    addl   (%rdx), %edi
    movl   %edi, (%rdx)
    movslq %edi, %rdi
    addq   %rdi, (%rsi)
    ret
```
请判断参数 `a`、`b`、`c` 的形参排列顺序，并写出 `abc()` 的合理 C 函数原型（说明为什么 `c` 可以有多种类型）。

::: details 点击查看逐步解答
1. x86-64/Linux 前三个整型/指针参数依次在 `RDI`、`RSI`、`RDX` 中。
2. 对照过程体与指令：
   - 第 1、2 行把 `(%rdx)` 与 `%edi` 相加再写回 `(%rdx)`，说明第 3 个参数（`RDX`）是 **`b`**（指向 32 位整型），第 1 个参数（`RDI`）是 **`c`**；
   - 第 3 行 `movslq %edi, %rdi` 对 `%edi`（即 `*b` 的新值）做**32 位到 64 位有符号扩展**，说明 `*b` 是**有符号 32 位 `int`**，即 `int *b`；
   - 第 4 行 `addq %rdi, (%rsi)` 做 64 位加法写回 `(%rsi)`，说明第 2 个参数（`RSI`）是 **`a`**，指向 64 位整数（`long *a` 或 `unsigned long *a`）。
3. **关于 `c` 的类型**：`addl` 只取 `RDI` 低 32 位 `%edi`，且二进制补码加法对有符号与无符号完全相同，因此 `c` 可以是 `int`、`unsigned int`、`long` 或 `unsigned long` 任意一种。
4. 典型原型：`void abc(int c, long *a, int *b);`（首参换为 `unsigned` / `long` / `unsigned long` 皆可）。
:::

**自测 2（IA-32 栈帧手算与 `ESP` 追踪）**
在 IA-32/Linux 下，某函数 `foo` 被调用前，进入 `foo` 第一条指令时 `R[esp] = 0xbfff1000`。`foo` 的前几条指令如下：
```text
08048420 <foo>:
 8048420:  push  %ebp
 8048421:  mov   %esp, %ebp
 8048423:  push  %ebx
 8048424:  sub   $0x14, %esp
 8048427:  movl  $0x5, (%esp)
 804842e:  call  8048400 <bar>
 8048433:  ...
```
请问执行完 `0x804842e` 处的 `call bar` 指令后（刚跳到 `bar` 第一条指令、尚未执行 `bar` 的 `push %ebp` 时）：
1. `R[ebp]` 和 `R[esp]` 的精确十六进制值分别是多少？
2. 此时栈顶 `(%esp)` 和 `4(%esp)` 里分别存着什么内容？

::: details 点击查看逐步解答
1. 逐条更新 `ESP`：
   - 刚进 `foo` 时：`R[esp] = 0xbfff1000`（此处存 `foo` 的返回地址）；
   - `push %ebp`：`R[esp] = 0xbfff0ffc`；`mov %esp, %ebp` $\Rightarrow$ **`R[ebp] = 0xbfff0ffc`**；
   - `push %ebx`：`R[esp] = 0xbfff0ff8`（保存旧 `EBX`）；
   - `sub $0x14, %esp`：`R[esp] = 0xbfff0ff8 - 0x14 = 0xbfff0fe4`；
   - `movl $0x5, (%esp)`：把 `bar` 的第 1 个实参 `5` 写入 `0xbfff0fe4`，不改 `ESP`；
   - `call bar`：`R[esp]` 再减 4 $\Rightarrow$ **`R[esp] = 0xbfff0fe0`**。
2. 此时：
   - `(%esp)`（地址 `0xbfff0fe0`）存放 `call bar` 的**返回地址 `0x08048433`**；
   - `4(%esp)`（地址 `0xbfff0fe4`）存放传递给 `bar` 的**第 1 个实参 `0x00000005`**。
:::

**自测 3（x86-64 八个整型/指针参数传递与子寄存器名 · 紧扣 4.1.6 必考）**
在 x86-64/Linux 下有函数 `long calc(char a, short b, int c, long d, unsigned e, int *f, long g, int h);`（注意：复习课已明确 `*4.1.7` 浮点 XMM 传参不考，重点考 `4.1.6` 整型/指针 6 寄存器 + 第 7 起走栈）：
1. 前 6 个形参 `a`、`b`、`c`、`d`、`e`、`f` 分别存放在哪几个寄存器的精确位宽子寄存器中？
2. 第 7、8 个形参 `g`、`h` 存放在哪里？刚进入 `calc`（`call` 已压入 8 字节返回地址，尚未执行 `push %rbp`）时，它们相对 `%rsp` 的偏移分别是多少？
3. 函数返回值存放在哪个寄存器？

::: details 点击查看逐步解答
1. **前 6 个整型/指针参数依次使用 `RDI, RSI, RDX, RCX, R8, R9`，并按各自宽度对应子寄存器**：
   - `a`（1 B `char`）→ **`%dil`**；
   - `b`（2 B `short`）→ **`%si`**；
   - `c`（4 B `int`）→ **`%edx`**；
   - `d`（8 B `long`）→ **`%rcx`**；
   - `e`（4 B `unsigned`）→ **`%r8d`**；
   - `f`（8 B 指针 `int *`）→ **`%r9`**。
2. **第 7、8 个参数走用户栈（每个参数槽占 8 B，按从右到左顺序压栈 / 放入调用者参数区）**：
   - `call calc` 执行前，`g` 位于 `(%rsp)`、`h` 位于 `8(%rsp)`；
   - `call calc` 压入 8 字节返回地址后（刚进入 `calc` 入口时），`(%rsp)` 为返回地址，故 **`g` 在 `8(%rsp)`**、**`h` 在 `16(%rsp)`**。
3. 返回值是 64 位 `long`，存放在 **`%rax`** 中。
:::

**自测 4（静态局部变量 vs 自动局部变量与栈溢出）**
若把递归函数 `nn_sum(int n)` 中的 `int result;` 改为 `static int result;`，对函数每次递归的栈帧大小和执行正确性会有什么影响？

::: details 点击查看逐步解答
- **栈帧与存储位置变化**：`result` 从当前栈帧搬进了可读可写数据段（`.bss`），全程序只有唯一一份存储单元，不再随每次递归新建副本。
- **正确性影响**：在本例 `result = n + nn_sum(n - 1); return result;` 中，因为先算完 `nn_sum(n-1)` 得到返回值，再与本层保存在寄存器/栈帧中的 `n` 相加写进 `result` 并立刻返回，偶然还能算出正确和；但如果逻辑是在递归调用**之前**往 `static` 变量里存本层中间状态、回来还要读它，下层递归就会把上层的值**彻底覆盖破坏**——这正是为什么**可重入/递归函数切忌用静态局部变量保存跨调用的私有状态**。
:::

> **纸上练习**：完成教材第 4 章第 3、4、11、12、24 题，先独立画栈帧和写汇编，再对照 第 4 章作业答案 校核。

<Finish id="stack" />
