# Cache 映射、写策略与程序命中率分析

<FirstPass />

<dl class="sources chapter-sources">
  <dt>资料</dt>
  <dd>
    <span>教材 6.4（纸书 P.253–273）</span>
    <span>第 6 章课件 P73–125</span>
    <span>第 6 章习题解答</span>
    <span>复习课件 P30–38</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷二/九</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2014 秋八</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2015 秋四/五</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2016 秋十</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋八</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋六</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋四</a></span>
  </dd>
  <dt class="ex-must">必考</dt>
  <dd class="ex-line">第六章核心大题！① <b>地址映射与总容量</b>：<span class="tq">师言：“两件最基本的事情：算 Cache 大小（不管是考研还是什么都会考）和算命中率”</span><span class="ts">（录1221 57:32, 1:03:02）</span>，数据区千万乘 8、指令 Cache 无 Dirty、没提脏位不用加（<span class="ts">录1221 58:52, 1:01:49, 1:27:30</span>，P.254–261）；② <b>命中率应用大题</b>：<span class="tq">师言：“明确出应用题，求缺失率/命中率”</span><span class="ts">（思源 21:45）</span>，注意取指预装入与低 12 位不变性（<span class="ts">教超 29:52 / 录1221 1:28:15</span>，P.270–273）。</dd>
  <dt class="ex-skip">不考</dt>
  <dd class="ex-line muted">除 LRU 外的替换算法：<span class="tq">师言：“无非就是 LRU，不用去管那个替换，到目前为止好像还没怎么考过”</span><span class="ts">（录1221 57:13）</span>（P.261–264），3.1 节跳过。</dd>
</dl>

Cache 是 ICS 期末卷中**出镜率最高、计算变化最多、也最容易一步算错满盘皆输**的核心模块。从最基础的“地址三段怎么切、总容量加不加脏位和 LRU 位”，到“非对齐数组跨了几个块”、“行列优先为什么差 16 倍缺失率”，再到“结合反汇编追踪代码 Cache 到底缺不缺”，几乎每份真题都有 10 到 25 分的大题围绕 Cache 展开。这一篇把所有规则、口径和历年真题的套路一次串起。

<RevealAll />

---

## 1. Cache 工作原理与三种映射方式

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 6.4.1–6.4.2（纸书 P.253–261）</span>
    <span>第 6 章课件 P73–96</span>
    <span>复习课件 P30–33</span>
  </dd>
</dl>

Cache 用高速 **SRAM** 制作在 CPU 芯片内部，用来存放主存中近期高频使用的指令和数据的**副本**。主存被划分成等大的**主存块（Block）**，Cache 也被划分成等大的**Cache 行 / 槽（Line / Slot）**，两者之间始终以**块**为单位整块搬运。

::: warn 透明性辨析：Cache 对谁透明，对谁不透明？ @P75、P79
- **对应用程序员与编译器透明**：普通 C 代码和机器指令里完全没有“读 Cache 第几行”的操作，命中判断与缺失调块全由硬件自动完成（当然，懂 Cache 原理可以写出快几十倍的高局部性代码）。
- **对操作系统程序员不透明**：开机复位、进程上下文切换或 DMA 写入主存后，部分 Cache 副本会过期失效，CPU 通常专门提供“Cache 冲刷（Flush）”特权指令，通过将有效位清 0 来维护一致性。
:::

### 1.1 物理地址三段切分与三种映射规则

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.254–261</b><span class="depth"><span class="tq">师言：“第一个必须掌握的是映射关系，如果这个还不知道那就没办法了”</span><span class="ts">（录1221 56:08 / 教超 31:01）</span> · Tag/CI/CO</span></p>

设按字节编址的**物理地址**宽 $m$ 位，主存块大小为 $B = 2^b$ 字节，Cache 数据区总容量为 $C$ 字节，则：
- **Cache 总行数**：$L = \dfrac{C}{B}$；
- 若为 **$E$ 路组相联**，则 **Cache 组数**：$S = \dfrac{L}{E} = 2^s$。

任意一个 $m$ 位物理地址被硬件机械地切成三段（从高位到低位）：

```text
|<-------------- m 位物理地址 -------------->|
┌─────────────────────┬────────────┬─────────┐
│     标记 Tag (t)    │ 组索引 (s) │ 块内(b) │
└─────────────────────┴────────────┴─────────┘
  t = m - s - b          s = log₂S    b = log₂B
```

| 映射方式 | 关联度 $E$ | 组数 $S$ | 地址切分特点 | 映射公式与硬件查找方式 | 优缺点 |
| --- | --- | --- | --- | --- | --- |
| **直接映射**（Direct-Mapped） | $E = 1$ | $S = L$ | 行索引 $s = \log_2 L$ | $\text{行号} = \text{主存块号} \bmod L$；直接按索引定位唯一一行，只需 **1 个**比较器 | 硬件最简、命中时间最短、**无需替换算法**；极易发生冲突缺失 |
| **全相联**（Fully Associative） | $E = L$ | $S = 1$ | **无索引位**（$s = 0$），$t = m - b$ | 任意主存块可放任意行；必须用 **$L$ 个长比较器**同时比对所有行的 Tag（按内容访问 CAM） | **冲突缺失 = 0**、空间利用率最高；电路庞大昂贵、查找慢 |
| **组相联**（Set Associative） | $1 < E < L$（常用 2/4/8 路） | $S = L / E$ | 组索引 $s = \log_2 S$ | **组间模映射，组内全映射**：$\text{组号} = \text{主存块号} \bmod S$；定位该组后用 **$E$ 个**比较器并行比对组内 $E$ 行 | 兼顾冲突率与电路延迟，是现代处理器主流方案 |

::: prin 关联度 $E$ 增大时的三条权衡规律（固定总容量 $C$ 与块大小 $B$） @P96
随着关联度 $E$ 增大（直接映射 $\to$ 2 路 $\to$ 4 路 $\to$ 全相联）：
1. 组数 $S = L/E$ 减半，索引位 $s$ 减少，因此**每行 Tag 位数 $t = m - s - b$ 递增**（总标记空间增大）；
2. 冲突缺失显著减少，**命中率提高**；
3. 组内并行比较器增多且多路选择器变宽，**命中时间变长、硬件成本升高**。
:::

### 1.2 查表判断命中的硬规则（与 2015 秋四真题演练）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.254–261</b><span class="depth"><span class="tq">师言：“可能像作业一样给出该行/组标记位，让你判在不在 Cache 里”</span><span class="ts">（录1221 56:30）</span> · 严查 V==1 且 Tag 相等</span></p>

硬件拿到物理地址 `(Tag, Index, Offset)` 后，执行严格的三步：
1. 用 `Index` 选出唯一的 Cache 组（直接映射即选出唯一一行）；
2. 并行比对该组内所有 $E$ 行的标记，**命中当且仅当同时满足两个条件**：
   $$\text{Valid} == 1 \quad \textbf{且} \quad \text{行内 Tag} == \text{地址 Tag}$$
3. 命中后，根据 `Offset` 从该行数据区取出对应字节（多字节读取再结合小端/大端拼装）。若组内没有任何一行同时满足上述两条，则判定 **Cache 缺失（Miss）**。

::: exam 真题实练 · 2015 秋四（10 分）：`Valid = 0` 易错点
**题目（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2015 卷四</a>）**：按字节编址，物理地址 12 位，4 路组相联 Cache，共 32 行，块大小 2 B。给定 Cache 状态表（下表节选涉及的三组），求地址划分并查出 `0x7D7`、`0x01A`、`0x3DD` 的访问结果。

| 组号 (Index) | 路 0 (Tag / V / B0 / B1) | 路 1 (Tag / V / B0 / B1) | 路 2 (Tag / V / B0 / B1) | 路 3 (Tag / V / B0 / B1) |
| :---: | :---: | :---: | :---: | :---: |
| `3` | `29 / 0 / 38 / 68` | `87 / 0 / F2 / 29` | **`7D / 1 / 64 / 39`** | `8B / 1 / AE / 34` |
| `5` | `A7 / 1 / 05 / 3C` | `AB / 1 / A4 / 04` | `E3 / 0 / EE / D2` | **`01 / 0 / 04 / E2`** |
| `6` | `F3 / 1 / 3C / A4` | **`3D / 1 / DB / 8F`** | `4A / 1 / A5 / 0C` | `D9 / 1 / 3A / 0D` |

**逐步推导**：
1. **12 位物理地址划分**（最低位为 bit 0）：
   - 块大小 $2\text{ B} = 2^1\text{ B}$ $\Rightarrow$ 块内偏移 `CO` 占 **1 位**（`bit 0`）；
   - 总行数 32，4 路 $\Rightarrow$ 组数 $S = 32 / 4 = 8 = 2^3$ $\Rightarrow$ 组索引 `CI` 占 **3 位**（`bit 3..1`）；
   - 标记 `Tag` $= 12 - 3 - 1 =$ **8 位**（`bit 11..4`）。
2. **逐个拆位查表**：
   - **`0x7D7`** $= \texttt{0111 1101} \;|\; \texttt{011} \;|\; \texttt{1}_2$ $\Rightarrow$ `Tag = 0x7D`，`Index = 3`，`Offset = 1`。查第 3 组路 2：`Tag == 7D` 且 **`V == 1`** $\Rightarrow$ **命中**，取 `Byte 1` = **`0x39`**。
   - **`0x01A`** $= \texttt{0000 0001} \;|\; \texttt{101} \;|\; \texttt{0}_2$ $\Rightarrow$ `Tag = 0x01`，`Index = 5`，`Offset = 0`。查第 5 组路 3：虽然 `Tag == 01` 相等，但 **`V == 0`（无效）**，其余三路 Tag 均不匹配 $\Rightarrow$ **缺失**，返回 **`n/a`**。（不要填成 `0x04`）
   - **`0x3DD`** $= \texttt{0011 1101} \;|\; \texttt{110} \;|\; \texttt{1}_2$ $\Rightarrow$ `Tag = 0x3D`，`Index = 6`，`Offset = 1`。查第 6 组路 1：`Tag == 3D` 且 **`V == 1`** $\Rightarrow$ **命中**，取 `Byte 1` = **`0x8F`**。
:::

现在用下面的交互实验台亲手切分几个地址，体验不同映射方式、组数、块大小和替换过程：

<CacheFields />

<CacheBench />

---

## 2. Cache 总容量计算：标记、有效、脏位与 LRU 位口径

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.254–261, 264–266</b><span class="depth"><span class="tq">师言：“两件最基本的事之一：算 Cache 大小”“别忘乘 8；指令 Cache 无 Dirty；没提脏位不用加”</span><span class="ts">（录1221 57:32–1:02:16, 1:27:30 / 教超 31:37）</span></span></p>

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>第 6 章课件 P79–81、P118</span>
    <span>复习课件 P34–36</span>
    <span>作业 6.8</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷二</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2016 秋十</a></span>
  </dd>
</dl>

题干给出“数据区容量为 $C$”时，这个 $C$ **只包含数据块本身**；一旦题目问 **“Cache 的总容量（位数 / 字节数）”**，必须把每行的控制位和标记位全部加上。这是最容易因为少算一位或搞混口径丢分的考点，请逐项核对下表：

| 组成部分 | 是否计入？ | 每行占用位数 | 判定条件与注意事项 |
| --- | --- | :---: | --- |
| **数据区（Data）** | 必计 | $B \times 8$ 位 | 注意单位统一成**位（bit）**。$64\text{ B} = 512\text{ bit}$ |
| **标记位（Tag）** | 必计 | $t = m - s - b$ 位 | 取决于物理地址位数 $m$（如 256 MB 地址空间 $m=28$，4 GB 空间 $m=32$） |
| **有效位（Valid）** | 必计 | **1 位** | 永远需要，标记该行是否已装入有效块 |
| **修改位 / 脏位（Dirty）** | 看写策略与类型 | 回写数据 **1 位** / 直写或指令 **0 位** | **主口径**：写回（Write Back）数据 Cache 必加 1 位；直写（Write Through）为 0 位；**指令/代码 Cache 只读默认无 Dirty 位**；题干未提脏位不加。（*仅当旧题如 2016 十强行声明代码 Cache 按回写建行时才特例加 1 位*） |
| **替换算法位（LRU 位）** | 看映射方式 | 直接映射 **0 位**；$E$ 路组相联见下方两种口径 | 只有存在多路替换（$E \ge 2$）且题干注明采用 LRU（或未豁免替换位）时才计入 |

::: exam 核心辨析 · LRU 位的两种官方口径（两种都要会算）
当 Cache 为 **$E$ 路组相联**、总行数 $L$、组数 $S = L / E$ 且采用 LRU 替换算法时：
1. **通用口径（按行设计数器，南大真题主口径）**：每行设一个 $\log_2 E$ 位的 LRU 计数器记录使用次序（2 路每行 1 位，4 路每行 2 位，8 路每行 3 位）：
   $$\text{总位数} = L \times \big(\underbrace{B\times 8}_{\text{数据}} + \underbrace{t}_{\text{Tag}} + \underbrace{1}_{\text{Valid}} + \underbrace{d}_{\text{Dirty: 0或1}} + \underbrace{\log_2 E}_{\text{LRU}}\big)$$
2. **2 路特例口径（按组共享 1 位，见奔腾课件 P118 与样卷二官方括号附注）**：当且仅当 **$E = 2$**（每组仅 2 路）时，每组只需要 **1 位**（`0` 表示下次淘汰第 0 路，`1` 表示下次淘汰第 1 路）就能实现精确 LRU，无需每行各放 1 位：
   $$\text{总位数（2 路按组共享）} = S \times 1 + L \times (B\times 8 + t + 1 + d)$$
3. **题干豁免口径**：若题目明确写出“**不考虑用于一致性和替换的控制位**”（如课件 P122 / 复习 P35），则**只算 `Data + Tag + Valid`**（不加脏位，也不加 LRU 位）。
:::

直接用两道官方真题和一道作业题验证全部三种情形：

| 题目来源 | 参数配置 | 地址划分 `(t, s, b)` | 每行位构成 `(Data + Tag + V + D + LRU)` | 官方标准答案 |
| --- | --- | --- | --- | --- |
| **作业 6.8** | 1 GB 主存（$m=30$），64 KB 直接映射，128 B 块，直写 | `14 / 9 / 7`（512 行） | `1024 + 14 + 1 + 0 + 0 = 1039` 位 | $512 \times 1039 = 531{,}968\text{ bit} = 519.5\text{ Kbit}$ |
| **样卷二**（7 分） | 32 位地址，8 KB 2 路，64 B 块，LRU，**直写** | `20 / 6 / 6`（128 行 / 64 组） | 主口径：`512 + 20 + 1 + 0 + 1 = 534` 位<br>2 路组共享：每行 `533` 位 + 每组 `1` 位 | 主口径：$128 \times 534 = \mathbf{68{,}352\text{ bit}}$<br>附注：$64\times 1 + 128\times 533 = \mathbf{68{,}288\text{ bit}}$ |
| **2016 秋十**（7 分） | 32 位地址，32 KB 8 路，64 B 块，LRU，**回写** | `20 / 6 / 6`（512 行 / 64 组） | `512 + 20 + 1 + 1 + 3 = 537` 位（8 路 $\log_2 8 = 3$ 位 LRU） | $512 \times 537 = \mathbf{274{,}944\text{ bit}}$ |

::: tip 考场稳妥写法
遇到 2 路组相联计算总容量时，先按通用口径（每行 1 位 LRU）算出主答案，再加一句“（若按每组共享 1 位 LRU，则少 $S$ 位，为……）”，直接与样卷二官方标准答案完全对齐。
:::

---

## 3. 替换算法与写策略

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 6.4.3–6.4.4（纸书 P.261–266）</span>
    <span>第 6 章课件 P97–108</span>
  </dd>
</dl>

:::: skip-sec

### 3.1 替换算法：为什么 LRU 比 FIFO 更可靠？

<p class="book-pg skip"><span class="lvl">不考</span><b class="pg">纸书 P.261–264</b><span class="depth"><span class="tq">师言：“无非就是 LRU，不用去管那个替换，到目前为止好像还没怎么考过”</span><span class="ts">（录1221 57:13）</span> · 仅懂 LRU 即可</span></p>

组相联或全相联 Cache 发生缺失且目标组已满时，必须挑出一行淘汰：
- **FIFO（先进先出）**：淘汰最早进入该组的块，不管它最近有没有被频繁使用。FIFO **不是栈算法**，增大每组行数反而可能导致命中率下降（即 Belady 异常，见课件 P99）。
- **LRU（最近最少使用，Least Recently Used）**：淘汰**最长时间未被访问**的那一块，最贴合时间局部性。LRU 属于**栈算法**，每组行数增加时命中率**单调不降**。硬件实现时**并不真的在 SRAM 里搬动数据块**，而是通过更新每行的 **LRU 计数器位**来记录新旧顺序。
- **LFU（最不经常使用）** 与 **Random（随机替换）**：LFU 统计访问频次但历史包袱重；随机替换硬件最简单，在高相联度大容量缓存下表现接近 LRU。

::::

### 3.2 写策略与 Cache 一致性

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.264–266</b><span class="depth"><span class="tq">师言：“Write-back 回写策略每行千万别忘多加 1 个 Dirty 位”</span><span class="ts">（教超 32:22）</span> · 写回+写分配 vs 直写+非写分配</span></p>

写操作比读操作复杂，因为修改了 Cache 副本后，必须处理 **Cache 与主存数据一致**的问题（课件 P106–108）：

| 场景 | 策略名称 | 具体动作 | 优缺点与配套机制 |
| --- | --- | --- | --- |
| **写命中**（Write Hit） | **直写 / 全写**（Write Through） | **同时**写入 Cache 和主存 | 一致性简单、**无需脏位**；但每次写都访主存极慢，通常配一个 FIFO **写缓冲（Write Buffer，如 4 项）**，频繁写时写缓冲仍会饱和阻塞 |
| **写命中**（Write Hit） | **写回 / 回写**（Write Back） | **只写 Cache**，把该行**脏位 `Dirty = 1`**；直到该行被替换淘汰时才整块写回主存 | 大幅节省主存写带宽（同一块多次写合并为 1 次写回）；控制较复杂，每行须增 1 位脏位 |
| **写缺失**（Write Miss） | **写分配**（Write Allocate） | 先从主存把整个块**调入 Cache**，再在 Cache 中修改目标单元 | 充分利用空间局部性（随后写同块其余字节会命中）；**通常与 Write Back 搭档** |
| **写缺失**（Write Miss） | **非写分配**（Not Write Allocate） | **直接写主存**，不把该块调入 Cache | 避免为只写一次的数据污染 Cache；**常与 Write Through 搭档** |

::: qa 为什么 Write Back 通常配 Write Allocate，而 Write Through 常配 Not Write Allocate？ @P107
- 在 **Write Back + Write Allocate** 下，缺失调块进 Cache 后，后续对同块邻近元素的多次写入（例如循环给数组赋值）都能在 Cache 里高速写命中且只改脏位，不必每次惊动主存；
- 在 **Write Through** 下，就算把块调进 Cache，之后的写命中还是得写主存，调块的收益不大，因此配 **Not Write Allocate** 更简单直接。
- 顺带记住 **Cache 一致性** 的两个外部来源（课件 P106、P118）：① **DMA 读写主存**（DMA 读前需把脏 Cache 写回，DMA 写后需让对应 Cache 行失效）；② **多核私有 Cache 共享主存/L3**（采用 **MESI** 等一致性协议维护 M 修改 / E 互斥 / S 共享 / I 无效四种状态）。
:::

---

## 4. AMAT、3C 缺失模型与程序执行性能

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 6.4.1、6.4.5–6.4.6（纸书 P.253–254、266–273）</span>
    <span>第 6 章课件 P91–93、P109–114</span>
  </dd>
</dl>

### 4.1 3C 缺失分类与平均访存时间（AMAT）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.266–269</b><span class="depth">课件重点 · 强制/容量/冲突缺失 + AMAT = T_hit + MR × T_penalty</span></p>

所有 Cache 缺失按成因分为三大类（**3C 模型**）：
1. **强制缺失 / 冷缺失（Compulsory / Cold Miss）**：数据块**第一次**被访问时不在空 Cache 中，哪怕 Cache 无限大也无法避免。增大块大小 $B$ 可借空间局部性摊薄冷缺失，但块太大反而使行数减少、冲突加剧且缺失损失变大（课件 P109）。
2. **冲突缺失（Conflict Miss）**：Cache 总容量其实装得下，但多个活跃主存块恰好映射到**同一个组**且超过路数 $E$，互相挤出。提高关联度 $E$ 可大幅降低冲突缺失（**全相联下冲突缺失 = 0**）。
3. **容量缺失（Capacity Miss）**：程序当前活跃的工作集本身超过了 Cache 总容量 $C$，即使改成全相联也装不下。

衡量 Cache-主存层次速度的核心指标是**平均访存时间（AMAT，$T_a$）**：

$$\text{AMAT} = T_a = p \cdot T_c + (1 - p) \cdot (T_c + T_m) = T_c + (1 - p) \cdot T_m$$

其中 $T_c$ 为 **命中时间（Hit Time）**（含判断命中与读 Cache），$p$ 为 **命中率（Hit Rate）**，$1 - p$ 为 **缺失率（Miss Rate, MR）**，$T_m$ 为 **缺失损失（Miss Penalty）**（缺失后访问主存调块增加的额外耗时）。

- **为什么缺失时耗费 $T_c + T_m$ 而不是单纯 $T_m$？** 因为按“先查 Cache、确认缺失后再访主存”的串行逻辑，查 Cache 确认缺失本身就花掉了 $T_c$，所以最终化简为极其干净的 $\text{Hit Time} + \text{Miss Rate} \times \text{Miss Penalty}$。
- **多级 Cache 嵌套公式**（如 L1 + L2）：
  $$\text{AMAT} = T_{\text{hit}, L1} + \text{MR}_{L1} \times \big(T_{\text{hit}, L2} + \text{MR}_{L2} \times T_{\text{penalty}, L2}\big)$$
  由此可以理解课件 P110 的经典设计原则：**L1 Cache 采用指令/数据分立结构，优先压低命中时间 $T_{\text{hit}, L1}$**（因为每次访存都必付 L1 命中时间，且分立避免取指和取数争端口）；**L2/L3 采用统一联合结构，优先追求大容量和低缺失率**（因为 L2 缺失要去主存，缺失损失极大）。

### 4.2 Cache 缺失对 CPU 执行时间（CPI）的影响

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.270–273</b><span class="depth">课件重点（例 6.11） · CPI_实际 = CPI_理想 + MR_I·P + f_mem·MR_D·P</span></p>

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 6.4.6 例 6.11（纸书 P.270–273）</span>
  </dd>
</dl>

对于顺序流水线处理器，缺失会造成 CPU 流水线阻塞：

$$\text{CPU 时间} = \big(\text{CPI}_{\text{理想}} + \text{每条指令平均缺失阻塞周期}\big) \times I \times T_{\text{clk}}$$

其中若指令 Cache 缺失率为 $\text{MR}_I$、数据 Cache 缺失率为 $\text{MR}_D$、访存指令占比为 $f_{\text{mem}}$（每条指令必取指 1 次，访存指令额外访问数据 1 次），缺失损失均为 $P$ 个周期，则：

$$\text{CPI}_{\text{实际}} = \text{CPI}_{\text{理想}} + \text{MR}_I \cdot P + f_{\text{mem}} \cdot \text{MR}_D \cdot P$$

::: ex 经典算例 · 为什么 CPU 越快，Cache 越生死攸关？（教材例 6.11）
设 $\text{CPI}_{\text{理想}} = 1$，$\text{MR}_I = 1\%$，$\text{MR}_D = 4\%$，$f_{\text{mem}} = 36\%$，$P = 200$ 周期：
- 每条指令取指阻塞 $= 1\% \times 200 = 2.0$ 周期，取数阻塞 $= 36\% \times 4\% \times 200 = 2.88$ 周期；
- $\text{CPI}_{\text{实际}} = 1 + 2.0 + 2.88 = \mathbf{5.88}$。约 **83%**（$4.88/5.88 \approx 82.99\%$）的时间 CPU 都在干等主存。
- 若把 CPU 主频翻倍而主存物理速度不变，则缺失损失 $P$ 从 200 周期翻倍成 400 周期，$\text{CPI}_{\text{实际}} = 1 + 9.76 = 10.76$，实际只加速了 $\dfrac{5.88}{10.76/2} \approx \mathbf{1.09}$ **倍**（远非 2 倍）。
- **结论**：理想 CPI 越小、时钟频率越高，Cache 缺失对系统性能的拖累越大。
:::

另外留意课件 P111–114 的**主存组织降低缺失损失**算例（每块 4 个字；发地址 1 周期、主存读初始化 10 周期、总线传 1 字 1 周期）：
- 单字宽单存储体：串行读 4 次 $= 4 \times (1 + 10 + 1) = \mathbf{48}$ 周期；
- 四字宽总线：1 次并发读完 $= 1 + 10 + 1 = \mathbf{12}$ 周期（最快但总线成本高）；
- **四体交叉编址 + 单字宽总线**：同时启动 4 体，1 次发地址 + 1 次初始化并行读取 + 连续 4 拍经总线送出 4 字 $= 1 + 10 + 4 \times 1 = \mathbf{15}$ 周期（性价比最高）。

---

## 5. 期末真题四大核心题型精讲

真题计算几乎全部落入以下四种模型。掌握每种模型的**定位公式、边界陷阱与判断套路**，就能在考场上稳拿满分。

### 5.1 题型一：非块对齐数组的跨块计数与顺序命中率

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.270–273</b><span class="depth"><span class="tq">师言：“明确出应用题，给一小段程序求缺失率/命中率”“不会考太复杂，每块首次 miss 后续 hit”</span><span class="ts">（思源 21:45 / 录1221 1:03:02）</span></span></p>

::: warn 顶级避坑公式：起始地址不对齐时，跨块数不是“总大小 / 块大小”。
设数组首地址为 $A_{\text{start}}$，总字节数为 $N$，则最后一个字节的地址为 $A_{\text{end}} = A_{\text{start}} + N - 1$，块大小为 $B = 2^b$：
$$\text{首块号} = \lfloor A_{\text{start}} / B \rfloor, \qquad \text{末块号} = \lfloor A_{\text{end}} / B \rfloor, \qquad \textbf{总跨块数} = \text{末块号} - \text{首块号} + 1$$
如果 $N$ 恰好是 $B$ 的整数倍，只要 $A_{\text{start}} \bmod B \neq 0$（低 $b$ 位非零），数组就会像“骑跨格线”一样多占 **1 个主存块**。
:::

::: exam 真题实练 · 2014 秋八（10 分）与样卷九（17 分）
**例 A（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2014 卷八</a>）**：32 位物理地址，数据 Cache 为 `32 KB`、4 路组相联、块大小 `64 B`。`int a[100]` 初始在主存不在 Cache，首地址 `0x406dc`，循环按序读完 `a[0]..a[99]`。求映射到的组号与命中率。
1. **地址划分**：总行数 $32\text{KB}/64\text{B} = 512$，组数 $S = 512/4 = 128 = 2^7$ $\Rightarrow$ `Tag = 19` 位，`CI = 7` 位（`bit 12..6`），`CO = 6` 位（`bit 5..0`）。
2. **首尾地址与组号**：
   - 共 100 个 `int`（400 B），首元素 `a[0]` 地址 `0x406dc`；末元素 `a[99]` 首地址 `0x406dc + 99×4 = 0x406dc + 0x18c = 0x40868`（末字节 `0x4086b`，与 `0x40868` 同块）。
   - 展成二进制看 `bit 12..6`：
     - `0x406dc` $= \texttt{...0 0110 11 | 01 1100}_2$ $\Rightarrow$ 组索引 `0011011₂` = **第 27 组**；
     - `0x40868` $= \texttt{...0 1000 01 | 10 1000}_2$ $\Rightarrow$ 组索引 `0100001₂` = **第 33 组**。
   - 映射到 **第 27、28、29、30、31、32、33 组**，共 $33 - 27 + 1 = \mathbf{7}$ **个主存块**（虽然 $400/64 = 6.25$，若对齐也占 7 块；这里首尾均未对齐，直接靠首末块号相减最稳妥）。
3. **命中率**：7 个块远小于 128 组且无冲突，每块仅首次访问冷缺失 $\Rightarrow$ 缺失 7 次，总访问 100 次，命中率 $= (100 - 7)/100 = \mathbf{93\%}$。

**例 B（<a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷九</a>）**：32 位地址，数据 Cache `8 KB`、2 路组相联、LRU、直写、`64 B` 块（`128 行 / 64 组`，`Tag=20, CI=6, CO=6`）。关键地址：`rec_num` 在 `0x8048680`；`INDEX rec_idx[256]`（每项 8 B，共 2048 B）首址 `0x804a060`；进 `sort` 前（`call` 已将返回地址压至 `0xbffa003c`）`R[esp] = 0xbffa003c`。
1. **`rec_num`（`0x8048680`）映射到哪一组？**
   低 12 位 `0x680` $= \texttt{0110 10 | 00 0000}_2$ $\Rightarrow$ 组号 `011010₂` = **第 26 组**。
2. **`rec_idx` 映射到哪些组？**
   总大小 $256 \times 8 = 2048\text{ B} = 32 \times 64\text{ B}$。但首址 `0x804a060` 的低 12 位 `0x060` $= \texttt{0000 01 | 10 0000}_2$，块内偏移 `0x20 ≠ 0`（从组 1 半中间开始）。末字节 `0x804a060 + 0x7ff = 0x804a85f`，低 12 位 `0x85f` $= \texttt{1000 01 | 01 1111}_2$（组 33）$\Rightarrow$ 映射到 **第 1 ~ 33 组，共 $32 + 1 = \mathbf{33}$ 组**。
3. **`sort` 局部变量是否发生数据 Cache 缺失？**
   `sort` 栈帧中 `old %ebp` 压在 `0xbffa0038..0xbffa003b`（`R[ebp] = 0xbffa0038`），再 `sub $0x10, %esp` 后 `R[esp] = 0xbffa0028`，局部变量全在 `0xbffa0028..0xbffa0037`。它们与 `call` 刚刚压入返回地址的 `0xbffa003c..0xbffa003f` **全部落在同一 64 B 主存块 `0xbffa0000..0xbffa003f`（第 0 组）** 内。压返回地址时已顺手把该块调入第 0 组（假设写分配或已驻留），且第 0 组与 `rec_idx`（组 1~33）及 `rec_num`（组 26）**毫无重合** $\Rightarrow$ **不会发生缺失**。
4. **`rec_num` 所在块会不会被 `rec_idx` 替换出去？**
   `rec_num` 在第 26 组，虽然 `rec_idx` 也有 1 个块映射到第 26 组，但 Cache 是 **2 路组相联**，第 26 组恰好可以同时容纳这两块（每组 2 行）$\Rightarrow$ **不会被替换**。
5. **若 `rec_idx` 已按升序排好序，访问 `rec_idx` 的命中率是多少？**
   已升序 $\Rightarrow$ 外层 `do-while` 只跑 **1 轮**，内层 `for (i = 0; i < 255; i++)` 共 255 次迭代，且 `if (rec_idx[i].key > rec_idx[i+1].key)` 永不成立、无交换。每轮访问 `rec_idx[i].key` 和 `rec_idx[i+1].key` 共 2 次 $\Rightarrow$ 总访问次数 $= 255 \times 2 = \mathbf{510}$ 次；33 个主存块仅各自首次访问缺失 1 次 $\Rightarrow$ 命中率 $= \dfrac{510 - 33}{510} = \dfrac{477}{510} \approx \mathbf{93.5\%}$。
:::

### 5.2 题型二：行优先 vs 列优先与冲突抖动（2023 秋四 + 2015 秋五）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.270–273</b><span class="depth">历年高频大题（2023 秋四） · 算映射周期 S×B，步长撞整数倍即同组全冲突抖动</span></p>

计算二维数组访问缺失率时，养成<strong>先算“组映射周期”再看“步长模同余”</strong>的铁律：

$$\text{Cache 单路容量（组映射周期）} = S \times B = \frac{C}{E}$$

物理地址相差 $S \times B$（即 $S$ 个主存块）的整数倍的两个字节，**必定映射到同一个 Cache 组**。一旦内层循环的访问步长恰好撞上 $S \times B$ 的整数倍，而且活跃冲突块数超过路数 $E$，就会爆发灾难性的**组冲突抖动（Thrashing）**。

::: exam 真题实练 · 2023 秋四（13 分）：行优先 3.125% vs 列优先 50% 抖动
**题干（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 卷四</a>）**：数据 Cache 数据区 `16 KB`、**8 路组相联**、LRU、**Write Back + Write Allocate**、块大小 `64 B`，初始为空。`struct R { short n1, n2; } ar[1024][1024];`（每元素 4 B，整行 $1024 \times 4 = 4096\text{ B}$，总计 4 MB）连续存放在物理主存且首址块对齐。循环体依次写 `ar[i][j].n1 = j;` 与 `ar[i][j].n2 = i | 0xc000;`（`i, j` 在寄存器中）。

1. **基本参数（3 分）**：
   - 总行数 $L = 16\text{KB} / 64\text{B} = \mathbf{256}$ 行；
   - 组数 $S = 256 / 8 = 32 = 2^5$ $\Rightarrow$ **组索引 5 位**，**块内地址 6 位**；
   - **关键周期**：组映射周期 $S \times B = 32 \times 64\text{ B} = \mathbf{2048\text{ B}}$（32 块）。
2. **行优先遍历缺失率（4 分）**：
   - 按行顺序写入，每 64 B 主存块包含 $64/4 = 16$ 个 `struct R` 元素。
   - 每个元素写 `n1`（2 B）和 `n2`（2 B）共 **2 次**访存，故每块共 $16 \times 2 = \mathbf{32}$ **次访存**。
   - 因采用**写分配（Write Allocate）**，每块仅在写第 1 个元素的 `n1` 时发生 **1 次**写缺失（把 64 B 块调入 Cache），紧接着写它的 `n2` 以及同块后 15 个元素的 `n1, n2`（共 31 次）**全部命中**。
   - 缺失率 $= \dfrac{1}{32} = \mathbf{3.125\%}$。
3. **交换内外循环改为列优先后的访存数、替换数、缺失率与原因（6 分）**：
   - 固定外循环列号 `j`，内循环 `i = 0..1023` 遍历该列 1024 个元素：
     - **单列访存次数**：每个元素写 `n1`、`n2` 各 1 次 $\Rightarrow 1024 \times 2 = \mathbf{2048}$ **次**。
     - **组冲突分析**：`ar[i][j]` 与 `ar[i+1][j]` 地址相差一整行 $= \mathbf{4096\text{ B}} = 2 \times 2048\text{ B}$（恰好是组映射周期的 **2 倍**）。于是这一列的全部 **1024 个不同主存块全部映射到同一个 8 路 Cache 组**（组号 $\lfloor j/16 \rfloor \bmod 32$）。
     - **单列缺失与替换次数**：每次迭代写 `ar[i][j].n1` 必然缺失（该组只有 8 行，容不下 1024 块），写分配调入该块后，紧接着写同一块内的 `ar[i][j].n2` 必然命中。因此单列共 **1024 次缺失**：
       - **当该组初始为空时**（首次访问该组，对应 `j = 0, 16, 32, ..., 496` 共 32 列，含首列 `j = 0`）：前 8 次缺失（`i = 0..7`）填入空闲行不替换，后 `1024 - 8` 次触发 LRU 替换 $\Rightarrow$ **发生 `1016` 次替换**；
       - **当该组已被之前列填满后的稳态下**（其余 992 列，如 `j = 1..15`）：进入内循环时该组驻留的是上一列末尾 `i = 1016..1023` 的 8 块，从 `i = 0` 起每次缺失就必须淘汰旧块 $\Rightarrow$ **发生 `1024` 次替换**。（考场建议两种情况一并写明，最为严密）
     - **全程缺失率**：每个元素都是 `n1` 缺、`n2` 中 $\Rightarrow \dfrac{1024}{2048} = \mathbf{50\%}$。
     - **性能变差 4 倍（0.012s $\to$ 0.048s）的原因**：① 列优先破坏空间局部性且步长 4096 B 恰为组周期的整数倍，1024 块剧烈冲击同一 8 路组，每调入 64 B 只用到 4 B 就被踢出，缺失率从 3.125% 暴增 16 倍到 50%；② **Write Back + Write Allocate** 导致每次替换不仅要从主存读入 64 B 新块，还要把脏位为 1 的旧块写回主存，主存带宽开销巨大（且步长 4 KB 还会引发频繁 TLB 缺失）。
:::

::: warn 反直觉防坑警示：遇到列优先，千万别凭直觉直接写“缺失率 100%”。（2015 秋五）
来看 **<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2015 秋五</a>**：直接映射 Cache `32 KB`、块大小 `32 B`（1024 组，每块 8 个 `int`），`src` 从地址 0 存放、`dest` 紧随其后，循环计算 `sum += src[i][j] + dest[ROWS-1-i][j]`。
- **(1) `ROWS=64, COLS=64`（行优先）**：`src` 占 16 KB（组 0–511），`dest` 占 16 KB（组 512–1023），零冲突 $\Rightarrow$ 缺失率 $1/8 = \mathbf{12.5\%}$。
- **(2) `ROWS=128, COLS=64`（行优先）**：`src` 占 32 KB、`dest` 也占 32 KB，按常理感觉两个矩阵一样大、全重叠要冲突？错。注意下标是**反向行 `127 - i`**。同一步 `src[i][j]` 组号为 $8i + \lfloor j/8 \rfloor$，`dest[127-i][j]` 组号为 $8(127-i) + \lfloor j/8 \rfloor$。令两者相等得 $2i = 127$ **无整数解**。同行访问的两个块永远错开，每个元素只读一次不回头，缺失率依然是 **$12.5\%$**。
- **(3) `ROWS=64, COLS=96`（改为列优先）**：每行 $96 \times 4 = 384\text{ B} = 12$ 块，每列只有 64 行（`src` 64 块 + `dest` 64 块 = 128 块 = 4 KB $\ll$ 32 KB Cache）。检验模 1024 同余：
  - `src` 自冲突需 $12(i_1-i_2) \equiv 0 \pmod{1024} \iff i_1 \equiv i_2 \pmod{256}$，而 $|i_1-i_2| \le 63$，**无自冲突**；
  - `src[i_1]` 与 `dest[63-i_2]` 互冲突需 $12(i_1+i_2) \equiv 500 \pmod{1024} \iff i_1+i_2 \equiv 127 \pmod{256}$，而 $0 \le i_1+i_2 \le 126$，**无互冲突**。
  - 结果：跑 `j = 0` 时把 128 个块全装进 Cache（无一踢出），紧接着跑 `j = 1..7` 时这 128 个块全部留在 Cache 里 **100% 命中**。总缺失率依然是 **$1/8 = \mathbf{12.5\%}$**。
- **教训**：列优先是否产生冲突缺失，必须同时检验两点——① 单列涉及的不同块数是否装得下 Cache；② 块号对组数 $S$ 取模是否发生同余碰撞。
:::

### 5.3 题型三：代码 Cache 分析与反汇编控制流追踪

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.270–273, 293</b><span class="depth"><span class="tq">师言：“取指先查前序指令是否已装入该块”“虚实低 12 位不变性要稍微提一下”</span><span class="ts">（教超 29:52 / 录1221 1:28:15）</span></span></p>

近十年南大期末最经典的特色题之一就是**代码 Cache（指令 Cache）大题**（**2016 秋十** 20 分、**2019 秋八** 24 分）。它把反汇编地址、页内偏移与 Cache 组号巧妙绑在一起：

::: prin 黄金捷径：为什么能直接用“虚拟地址低 12 位”求 Cache 组号？
在 IA-32/Linux（页大小 $4\text{ KB} = 2^{12}\text{ B}$）中，地址转换只改变高 20 位（虚页号 $\to$ 物理页框号），**低 12 位页内偏移量（VPO = PPO）原封不动**。
只要 Cache 的 `组索引位数 s + 块内偏移 b <= 12`（即**单路容量 $S \times B \le 4\text{ KB}$**，例如 8 KB 2 路、16 KB 4 路、32 KB 8 路，单路都是 $64 \times 64\text{ B} = 4\text{ KB}$）：
- 物理地址的低 12 位 = 虚拟地址的低 12 位；
- 其中 **bit 11..6（6 位）直接就是 Cache 组号 `CI`**，**bit 5..0（6 位）直接就是块内偏移 `CO`**。
- 更进一步：如果两条指令在**同一虚拟页**（高 20 位相同），那么它们在物理主存中也必在**同一物理页框**，于是只要低 12 位的高 6 位（组号）相同，它们就一定落在**同一个 64 B 主存块**中。
:::

掌握这条黄金捷径后，2016 秋十和 2019 秋八两道 20+ 分大题立刻变得透明清晰：

::: exam 真题实练 · 2016 秋十（20 分）与 2019 秋八（24 分）双题对比
**例 A（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2016 卷十</a>）**：页大小 4 KB，代码 Cache `32 KB`、8 路、64 B 块（`64 组`，单路 4 KB $\Rightarrow$ 虚址低 12 位的高 6 位即组号）。函数 `i_max` 代码地址 `0x804844b ~ 0x8048484`，调用者 `main` 中 `call i_max` 在 `0x80484b4` 附近。
1. **看分界点**：64 B 块以 `0x40`（64）为界。
   - `0x804844b ~ 0x804847f`：低 12 位 `0x44b ~ 0x47f` $= \texttt{0100 01 | xxxxxx}_2$ $\Rightarrow$ 全部落入 **第 17 组（`010001₂`）**；
   - `0x8048480 ~ 0x8048484`：低 12 位 `0x480 ~ 0x484` $= \texttt{0100 10 | xxxxxx}_2$ $\Rightarrow$ 全部落入 **第 18 组（`010010₂`）**。
   故 `i_max` 跨越 **2 个 Cache 组**（组 17 和组 18）。
2. **执行 `i_max` 发生几次代码 Cache 缺失？**
   - 先看后半段（组 18，`0x8048480..0x8048484`）：调用 `i_max` 前刚执行完 `main` 中 `0x80484b4` 处的 `call` 指令，它的低 12 位 `0x4b4` $= \texttt{0100 10 | 110100}_2$，与 `0x8048480..0x8048484` **在同一页且同一主存块（组 18）**。所以进入 `i_max` 之前，组 18 这块已经被 `main` 顺带装进 Cache，且 `i_max` 前半段在组 17 绝不会冲掉组 18 $\Rightarrow$ **后半段 0 次缺失**。
   - 再看前半段（组 17，`0x804844b..0x804847f`）：如果此前未执行过同块其他代码，第一条指令发生 **1 次**冷缺失；若之前恰好执行过同块其他代码则 **0 次**缺失。
   - **结论**：可能发生 **0 次或 1 次**代码 Cache 缺失。

**例 B（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 卷八</a>）**：页大小 4 KB，代码 Cache `16 KB`、4 路、64 B 块（`64 组`，单路 4 KB）。反汇编：`fun` 在 `0x804841d ~ 0x804843b`；紧接着 `main` 入口 `push %ebp` 就在 **`0x804843c`**。循环体中 `j=0` 时控制流为 `0x804843c..0x804844e` $\to$ `jmp` 跳到 `0x8048478..0x804847e` $\to$ `jle` 跳回 `0x804844f..0x804845a`（`call fun`）；之后 `call printf@plt`；下一轮 `j=1` 再次调用 `fun`。
1. **`fun` 在同一页、同一块吗？映射到哪一组？**
   `0x804841d ~ 0x804843b` 高 20 位全是 `0x80484`（同一页）；低 12 位 `0x41d = 0100 00 | 011101₂`、`0x43b = 0100 00 | 111011₂`，高 6 位全是 `010000₂` = **第 16 组** $\Rightarrow$ **同一页、同一主存块，映射到第 16 组**。
2. **`j = 0` 调用 `fun(0)` 时会不会发生代码 Cache 缺失？**
   **不会。** 因为 `main` 入口 `0x804843c` 的低 12 位 `0x43c = 0100 00 | 111100₂`，**恰好也在第 16 组同一个 64 B 块（`0x8048400..0x804843f`）里**。刚进 `main` 执行 `0x804843c` 时，硬件就把包含整个 `fun` 的主存块顺手装入了第 16 组；随后 `main` 执行的 `0x8048445..0x804847e` 全部落在 `0x8048440..0x804847f`（**第 17 组**），绝不会替换第 16 组。
3. **`j = 1` 调用 `fun(1)` 时会不会发生代码 Cache 缺失？**
   **可能发生。** 因为 `j = 0` 和 `j = 1` 之间调用了庞大复杂的库函数 `printf`，`printf` 的海量代码很可能把第 16 组里原本存的 `fun` 替换出去；而再次调用 `fun(1)` 前紧邻执行的是第 17 组里的 `0x804844f..0x804845a`，不再经过 `0x804843c`，没法顺带把第 16 组重新拉回 Cache，因此可能缺失。
:::

### 5.4 题型四：多路组相联 + LRU 栈帧保活分析（2021 秋六(3)(4)）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.261–264, 270–273</b><span class="depth">历年高频母题（2021 秋六） · 多路组相联下高频栈块在 LRU 中如何免遭淘汰</span></p>

最后来看一个非常巧妙的新变式——**<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋六(3)(4)</a>**，把结构体对齐、Cache 组号和 **LRU 保活**揉成一题：

::: ex 经典推导 · 2021 秋六(3)(4)：栈块撞上 4 个数组块，LRU 下竟然 0 缺失？
**题干参数**：数据 Cache `4 KB`、**4 路组相联**、LRU、Write Back + Write Allocate、块大小 `64 B`。
- 总行数 $4\text{KB}/64\text{B} = 64$ 行，组数 $S = 64/4 = 16 = 2^4$ $\Rightarrow$ `CO = 6` 位（`bit 5..0`），`CI = 4` 位（`bit 9..6`），`Tag = 22` 位（`bit 31..10`）。
- 结构体 `struct Record { char key; union { char b[8]; short w[4]; } data; struct Record *next; }` 按 IA-32 对齐占 **16 字节**（`key` 偏移 0、填充 1 B、`data` 偏移 2..9、填充 2 B、`next` 偏移 12..15）。数组 `ST[256]` 占 $256 \times 16 = 4096\text{ B} = \texttt{0x1000 B}$，起始虚拟地址 `0x804c040`。

**(3) `ST` 首、尾结构分别映射到哪一组？**
- **`ST[0]`**：地址 `0x804c040..0x804c04f`，低 10 位 `00 0100 0000` $\Rightarrow$ `bit 9..6` = `0001₂` = **第 1 组**。
- **`ST[255]`**：地址 `0x804c040 + 255 × 16 = 0x804c040 + 0xff0 = 0x804d030`（范围 `0x804d030..0x804d03f`），低 10 位 `00 0011 0000` $\Rightarrow$ `bit 9..6` = `0000₂` = **第 0 组**。

**(4) 设 `getbyte` 执行时 `R[ebp] = 0xbffff5d8`，实参为 `getbyte(0xab, 0x2)`（`0xab` 正好是最后一个元素 `ST[255]` 的 `key`），问循环体内（偏移 `0x19..0x7d`）访问参数 `key` 和 `idx` 会不会发生数据 Cache 缺失？**
1. **定位栈块**：`key` 在 `0x8(%ebp) = 0xbffff5e0`，`idx` 在 `0xc(%ebp) = 0xbffff5e4`，局部变量 `p/pp/b` 在 `0xbffff5cf..0xbffff5d7`——它们**全部落在同一个 64 B 块 `0xbffff5c0..0xbffff5ff`** 内。其低 10 位 `01 11xx xxxx` $\Rightarrow$ 映射到 **第 7 组**。
2. **初态已装入**：进入循环体前，`main` 压参写 `key/idx` 以及 `getbyte` 入口初始化局部变量早已把该栈块装入数据 Cache 第 7 组。
3. **冲突块数与 LRU 保活**：`getbyte(0xab, 0x2)` 顺序扫描整个 `ST[0..255]`（起始 `0x0804c040` 已按 64 B 块对齐，精确跨越 **64 个** 64 B 块），其中落在第 7 组的 `ST` 主存块有 4 个（`0x804c1c0`、`0x804c5c0`、`0x804c9c0`、`0x804cdc0`），加上栈块一共 5 个块竞争第 7 组的 4 行——按直觉似乎会溢出。
   - **关键转折**：`while` 循环每检查一个结构体元素，都必须执行 `cmp %eax, 0x8(%ebp)` 读取参数 `key`（并更新局部指针 `p`、`pp`），**每轮都在刷新该栈块的使用时间戳**。
   - 因此，当第 4 个 `ST` 块进入第 7 组需要淘汰一行时，**LRU 算法淘汰的是最早被扫过、最久未用的 `ST` 旧块（`0x804c1c0`），绝不会淘汰刚刚才用过的栈块**。
4. **结论**：整个循环期间对 `key` 和 `idx` 的访问**都不会发生数据 Cache 缺失**。
:::

---

## 6. 小结与本篇自测 {#practice}

::: tldr 本篇一句话主线
做 Cache 题只需牢记三把尺子：<strong>地址三段切分（$t / s / b$）</strong>决定容量和组号，<strong>块边界对齐（首末块号相减 + 1）</strong>与<strong>组映射周期（$S \times B$）</strong>决定跨块数和冲突抖动，**页内偏移 $\ge s+b$** 让你直接从反汇编虚拟地址低 12 位秒算代码 Cache 组号。
:::

:::: recap 考前速记卡片
::: card 地址切分与容量口诀
- 组数 $S = \dfrac{\text{数据区容量}}{E \times B}$，$s = \log_2 S$，$b = \log_2 B$，$t = m - s - b$；
- 每行位 $= 8B + t + 1(V) + [\text{WB加1}(D)] + [\text{多路加}\log_2 E(\text{LRU})]$；
- 2 路组相联记得括号附注“每组 1 位 LRU”。
:::
::: card 三类高频大题起手式
- **跨块计数**：绝不直接整除，算 $\lfloor A_{\text{end}}/B \rfloor - \lfloor A_{\text{start}}/B \rfloor + 1$；
- **矩阵冲突**：先算单路容量 $S \times B$，再看步长是否撞上其整数倍；
- **代码 Cache**：验证 $s+b \le 12$，画 64 B 块界线，查调用前邻近指令是否顺手预热或被 `printf` 冲刷。
:::
::::

### 自测题（先独立推导，再展开核对）

**第 1 题（容量口径与地址划分）**
某 32 位按字节编址机器，一级数据 Cache 数据区容量为 `16 KB`，采用 **4 路组相联**、**LRU 替换**、**写回（Write Back）+ 写分配**策略，主存块大小为 `32 B`。
1. 给出 32 位物理地址的 `Tag / Index / Offset` 位数与位段范围。
2. 计算该数据 Cache 的总容量（以位和字节为单位）。若改用**直写（Write Through）+ 直接映射**，总容量又变为多少位？

::: details 点击查看逐步解答
1. **地址划分**：
   - 块大小 $32\text{ B} = 2^5\text{ B}$ $\Rightarrow$ 块内偏移 `CO` 占 **5 位**（`bit 4..0`）；
   - 总行数 $L = 16\text{ KB} / 32\text{ B} = 512$ 行；4 路组相联 $\Rightarrow$ 组数 $S = 512 / 4 = 128 = 2^7$ 组 $\Rightarrow$ 组索引 `CI` 占 **7 位**（`bit 11..5`）；
   - 标记 `Tag` 占 $32 - 7 - 5 =$ **20 位**（`bit 31..12`）。
2. **总容量计算**：
   - **4 路 + LRU + Write Back**：每行含数据 $32\times 8 = 256$ 位 + Tag 20 位 + 有效位 1 位 + 脏位 1 位 + LRU 位 $\log_2 4 = 2$ 位 $= 280$ 位；
     总容量 $= 512 \times 280 = \mathbf{143{,}360\text{ 位}} = \mathbf{17{,}920\text{ 字节}} = 17.5\text{ KB}$。
   - **直接映射 + Write Through**：组数变为 $512 = 2^9$（`CI = 9` 位），`Tag = 32 - 9 - 5 = 18` 位；无脏位、无 LRU 位。每行 $= 256 + 18 + 1 = 275$ 位；
     总容量 $= 512 \times 275 = \mathbf{140{,}800\text{ 位}}$（$17{,}600\text{ B}$）。
:::

**第 2 题（AMAT 与多级 Cache 性能）**
某 CPU 时钟周期 `1 ns`，理想 CPI 为 `1.5`，访存指令占 `30%`。一级指令与数据 Cache 命中时间均为 `1` 周期，L1 指令缺失率 `2%`，L1 数据缺失率 `5%`。L1 缺失后访问统一 L2 Cache（命中时间 `10` 周期，L2 局部缺失率 `20%`），L2 缺失后访问主存的缺失损失为 `100` 周期。求：
1. 数据访问的平均访存时间（数据 AMAT）；
2. 该处理器的实际 CPI。

::: details 点击查看逐步解答
1. **L1 缺失的实际平均损失（访问 L2 的 AMAT）**：
   $$T_{\text{penalty}, L1} = T_{\text{hit}, L2} + \text{MR}_{L2} \times T_{\text{penalty}, L2} = 10 + 20\% \times 100 = 30\text{ 周期}$$
   因此，数据访问的 AMAT 为：
   $$\text{AMAT}_D = T_{\text{hit}, L1} + \text{MR}_{D, L1} \times T_{\text{penalty}, L1} = 1 + 5\% \times 30 = \mathbf{2.5\text{ 周期}} = \mathbf{2.5\text{ ns}}$$
2. **实际 CPI**：
   - 每条指令平均取指阻塞 $= \text{MR}_{I, L1} \times T_{\text{penalty}, L1} = 2\% \times 30 = 0.60$ 周期；
   - 每条指令平均取数阻塞 $= 30\% \times 5\% \times 30 = 0.45$ 周期；
   - $\text{CPI}_{\text{实际}} = 1.5 + 0.60 + 0.45 = \mathbf{2.55}$。
:::

**第 3 题（步长冲突变式——作业 6.19 精选）**
数据区 `256 B`、块大小 `32 B` 的 Cache（初始为空），运行如下循环（`sizeof(int) = 4`，`i, j, c, s` 在寄存器中，`a[128]` 首址块对齐）：
```c
for (i = 0; i < 10000; i++)
    for (j = 0; j < 128; j += s)
        c = a[j];
```
分别求在 **直接映射** 与 **2 路组相联（LRU）** 下，当 `s = 64` 和 `s = 63` 时的近似缺失率。

::: details 点击查看逐步解答
块大小 $32\text{ B} = 8$ 个 `int`，总行数 $L = 256 / 32 = 8$ 行：
- 直接映射：8 组（组号 = 块号 $\bmod 8$）；
- 2 路组相联：4 组（组号 = 块号 $\bmod 4$）。

逐情况分析：
1. **`s = 64`**（每轮访问 `a[0]`、块 0 和 `a[64]`、块 8）：
   - **直接映射**：$0 \bmod 8 = 8 \bmod 8 = 0$，两块撞死在第 0 行，反复互踢 $\Rightarrow$ 缺失率 $= \mathbf{100\%}$。
   - **2 路组相联**：$0 \bmod 4 = 8 \bmod 4 = 0$，两块虽同在第 0 组，但该组有 **2 行**正好全放下 $\Rightarrow$ 仅首轮冷缺失 2 次，近似缺失率 $\approx \mathbf{0\%}$（精确为 $2 / 20000 = 0.01\%$）。
2. **`s = 63`**（每轮访问 `a[0]` 块 0、`a[63]` 块 $\lfloor 63/8 \rfloor = 7$、`a[126]` 块 $\lfloor 126/8 \rfloor = 15$）：
   - **直接映射**：块 0 落第 0 行（独享，首轮后永命中）；块 7 与块 15 模 8 都等于 7，在第 7 行互相踢出 $\Rightarrow$ 每轮 3 次访存中 2 次缺失，缺失率 $\approx \dfrac{2}{3} \approx \mathbf{66.7\%}$。
   - **2 路组相联**：块 0 落第 0 组，块 7 和块 15 同落第 3 组（$7 \bmod 4 = 15 \bmod 4 = 3$），但第 3 组有 **2 行**正好容得下这两块。$\Rightarrow$ 仅首轮冷缺失 3 次，近似缺失率 $\approx \mathbf{0\%}$（精确为 $3 / 30000 = 0.01\%$）。
:::

**第 4 题（代码 Cache 跨块分析）**
IA-32 页大小 `4 KB`，代码 Cache 为 `16 KB`、4 路组相联、块大小 `64 B`。函数 `foo` 占虚拟地址 `0x08048528 ~ 0x0804854c`，在 `main` 中地址 `0x08048570` 处有一条 `call foo` 指令（紧接着之前执行的是 `0x08048550 ~ 0x0804856f`）。假定此前未调用过 `foo` 也未调用过库函数，且 `foo` 只顺序执行一遍无循环。问：
1. `foo` 映射到哪几个 Cache 组？
2. 执行 `foo` 的过程中，代码 Cache 发生几次缺失？为什么？

::: details 点击查看逐步解答
1. **地址映射**：
   - `16 KB / 64 B = 256` 行，4 路 $\Rightarrow 64$ 组，单路容量 $64 \times 64\text{ B} = 4\text{ KB}$ = 页大小，故虚址低 12 位的高 6 位直接为组号。
   - `0x08048528 ~ 0x0804853f`：低 12 位 `0x528..0x53f` $= \texttt{0101 00 | xxxxxx}_2$ $\Rightarrow$ **第 20 组**；
   - `0x08048540 ~ 0x0804854c`：低 12 位 `0x540..0x54c` $= \texttt{0101 01 | xxxxxx}_2$ $\Rightarrow$ **第 21 组**。
   - 故 `foo` 跨越 **第 20 组和第 21 组**共 2 个主存块。
2. **缺失次数**：
   - 先看后半段（第 21 组，`0x08048540..0x0804854c`）：调用 `foo` 前刚刚在 `main` 中执行了 `0x08048550 ~ 0x08048570`，它们低 12 位均为 `0x550..0x570` $= \texttt{0101 01 | xxxxxx}_2$，与 `foo` 后半段**在同一个 64 B 主存块（第 21 组）**。因此第 21 组这块已经在 Cache 中，后半段 **0 次缺失**；
   - 再看前半段（第 20 组，`0x08048528..0x0804853f`）：此前未执行过该块指令，取 `foo` 首条指令时发生 **1 次冷缺失**，调入整个 64 B 块后前半段其余指令全命中（且组 20 不影响组 21）。
   - 综上所述，共发生 **1 次**代码 Cache 缺失。
:::

---

Cache 拿到的是**物理地址**，而程序里的指针和指令地址全都是**虚拟地址**。地址究竟是怎么从“虚拟”变成“物理”、又如何同时实现多进程隔离与内存保护的？请进入下一篇：[分段、分页与 TLB](/study/vm)。

<Finish id="cache" />
