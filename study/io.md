# 文件与系统调用

<FirstPass />

<dl class="sources chapter-sources">
  <dt>资料</dt>
  <dd>
    <span>教材 9.1–9.3、9.5（纸书 P.370–398、409–417）</span>
    <span>第 9 章课件 P1–58</span>
    <span>复习课件 P49–51</span>
    <span>第 9 章习题 4–6</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷十</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2015 秋七</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋九</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋七</a></span>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋六.9</a></span>
  </dd>
  <dt class="ex-must">必考</dt>
  <dd class="ex-line">最好拿分的压轴文字题（<span class="ts">教超 38:15</span>）！<span class="tq">师言：“核心就两件事：printf 到 sys_write、以及设备无关/设备驱动/中断服务三者关系，其他没有”</span><span class="ts">（录1221 1:15:28–1:18:18）</span>（系统调用号放 eax 不用背，考 fread 翻例 9.7 P.416–417；时间允许尽量写细，<span class="ts">教超 35:04</span>，P.370–398）。</dd>
  <dt class="ex-skip">不考</dt>
  <dd class="ex-line muted">第 9 章软件主干无划掉项（<span class="ts">思源 26:53</span>）；sys_write 往下底层细节<span class="tq">师言：“不用特别了解，大致了解框架就行”</span><span class="ts">（录1221 1:16:48）</span>。</dd>
</dl>

在 C 语言里敲下 `printf("hello\n")` 或 `fread(...)` 只要一行，但它背后横跨了用户态 C 标准库、系统调用接口、操作系统内核四五个子层，一直触达主板总线与外设控制器。上一节[进程、异常与中断](/study/exception)已经解释了 `int $0x80` 这类陷阱指令如何把 CPU 安全送进内核态；本节顺着一条 I/O 请求自顶向下走通整个软件栈，打通历年期末考必出的 `printf`/`fread` 全过程论述题、缓冲陷阱题与文件描述符共享题。

## 1. I/O 子系统概述与用户空间两层函数

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 9.1、9.2.1（纸书 P.370–375）</span>
    <span>第 9 章课件 P4–15</span>
    <span>作业 9.4–9.6</span>
  </dd>
</dl>

### 1.1 为什么用户程序不能自己直接操作外设？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.370–372</b><span class="depth"><span class="tq">师言：“一个中心：用户空间（高/低层函数）和内核空间（设备无关+驱动+ISR）如何协作”</span><span class="ts">（思源 26:53–27:44）</span></span></p>

操作系统在 I/O 子系统中不可替代，由 I/O 设备的三个固有特性决定（第 9 章课件 P4）：
1. **共享性**：几十个进程同时共用同一块磁盘、网卡和屏幕，必须由 OS 统一仲裁权限并调度，防止进程互相擦坏数据。
2. **复杂性**：不同厂商、不同外设的控制寄存器布局、时序和物理协议千差万别，必须由 OS 通过驱动程序隐藏底层细节，向上暴露统一抽象。
3. **异步性**：CPU 执行指令是纳秒级，外设动作是毫秒级，速度相差百万倍。外设干完活靠异步外部中断通知 CPU，而中断响应和处理必须由内核态（`CPL=0`）接管。

因此，Linux 把整个 I/O 软件从高到低（离用户程序由近及远、离硬件由远及近）分为**四个软件层**：
- **用户态（第 1 层）**：用户空间 I/O 软件（含 **C 标准 I/O 库函数** 与 **系统调用封装函数**）；
- **内核态（第 2–4 层）**：**与设备无关的 I/O 软件层** → **设备驱动程序层** → **中断服务程序层**。

### 1.2 C 标准库函数 vs 系统级 I/O 函数 vs 直接汇编

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.372–375</b><span class="depth"><span class="tq">师言：“标准库 I/O → 底层系统调用封装 → 陷入指令进内核，时间允许尽量写细”</span><span class="ts">（教超 35:04–35:47）</span></span></p>

在用户空间中，程序员可以通过三种越来越“贴近内核”的方式完成同样的输出任务（见 作业 9.4、9.5、9.6）：

| 层次与写法 | 代表函数 / 指令 | 运行态 | 可移植性与便捷性 | 执行性能 |
|---|---|---|---|---|
| **C 标准 I/O 库函数** | `printf`、`scanf`、`fopen`、`fread`、`fwrite`、`getc`/`putc` | **用户态** | **最好**：只要有 C 环境（Linux/Windows/macOS）即可编译，且自带格式化与用户缓冲 | 批量小字节读写时极快（大幅减少系统调用）；单次输出比裸汇编多几层库函数调用 |
| **系统级 I/O 函数**（系统调用封装） | `open`、`read`、`write`、`close`、`lseek`、`stat`、`dup2` | **用户态** | **中等**：仅限类 UNIX/POSIX 系统（Windows 需改用 Win32 API 如 `ReadFile`），无用户态缓冲 | 省去标准库格式解析层，直接封装寄存器传参与 `int $0x80` |
| **裸写汇编系统调用** | 直接 `mov` 装寄存器后执行 `int $0x80`（作业 9.4） | **用户态** | **最差**：深度绑定具体 CPU 架构与 OS 调用号，改个参数都要改汇编 | 单次输出**执行时间最短**（省去所有高级语言函数调用与栈帧开销） |

::: warn 易错点：C 标准库和 `read()`/`write()` 封装函数都在用户态运行。
不要因为名字里有“系统调用封装函数”，就误以为 `write()` 函数本身运行在内核态。`printf()`、`fread()` 以及 `libc` 里的 `write()`、`read()` 封装函数**全部位于用户空间、运行在用户态（`CPL=3`）**。只有当封装函数执行到那条**陷阱指令**（`int $0x80` / `sysenter` / `syscall`）的下一个时钟周期，CPU 才真正切换至内核态（`CPL=0`），开始执行 `system_call()` 与 `sys_write()`/`sys_read()`（第 9 章课件 P15、复习课件 P50）。
:::

### 1.3 既然标准 I/O 移植性好又带缓冲，为什么还要保留系统级 I/O？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.375, 380–381</b><span class="depth">课件重点 · 了解设备文件、网络套接字与信号处理安全场景即可</span></p>

标准 I/O 库底层就是调用系统级 I/O 实现的，但它有四个无法替代系统级 I/O 的短板（教材 9.2.4 节）：
1. **不支持文件锁与并发安全控制**：多进程同时操作同一文件时，标准 I/O 缺乏底层并发安全保障；
2. **仅支持同步阻塞模式**：无法直接使用非阻塞或异步 I/O 特性；
3. **无法访问文件元数据**：查文件大小、权限、修改时间、主次设备号必须调用系统级函数 `stat()` / `fstat()`；
4. **不适合网络套接字编程**：标准 I/O 流在输入/输出切换时要求 `fflush`/`fseek`，而套接字不支持定位操作且缓冲极易导致死锁。

## 2. 文件概念、内核三张表与共享偏移

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 9.2.2–9.2.3（纸书 P.375–380）</span>
    <span>第 9 章课件 P20–23、P42–46</span>
  </dd>
</dl>

### 2.1 一切皆文件与三个默认文件描述符

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.375–376</b><span class="depth">课件重点 · stdin=0、stdout=1、stderr=2，外设统一抽象为字节流</span></p>

Linux 最核心的抽象哲学是<strong>“一切皆文件”</strong>：无论是硬盘上的文档、目录，还是键盘、显示器、打印机、网卡，在逻辑上全部被抽象成一个纯粹的**字节序列（字节流）**：
- **普通文件**：存放在外存上的字节序列，按内容可读性分为 **ASCII 文本文件**（如 `.c`、`.txt`，每行以 `\n` 结尾）和 **二进制文件**（如 `.o`、可执行文件 `hello`、图片）；内核对两者一视同仁。
- **目录文件**：存放一组目录项，每项把“文件名”映射到唯一的索引节点号（`inode` 号）。
- **设备文件**：把物理外设映射为 `/dev` 下的文件名，分**字符设备文件**（键盘、终端、打印机，按字符流读写）和**块设备文件**（磁盘、SSD、光盘，按数据块读写）。每个设备文件的 `inode` 包含**主设备号**（确定设备类型，用于选定对应设备驱动程序）与**次设备号**（区分同类设备中的具体某一台，作为参数传给驱动程序，第 9 章课件 P46）。

每个 Linux 进程启动时，内核都会自动为其打开三个标准文件，占用最小的三个非负整数**文件描述符（File Descriptor，`fd`）**：

| 文件描述符 `fd` | POSIX 常量 | C 标准流指针 | 默认关联设备与缓冲属性 |
|---:|---|---|---|
| **`0`** | `STDIN_FILENO` | `stdin` | 终端键盘（标准输入） |
| **`1`** | `STDOUT_FILENO` | `stdout` | 终端显示器（标准输出，连终端时**行缓冲**） |
| **`2`** | `STDERR_FILENO` | `stderr` | 终端显示器（标准错误，**无缓冲**） |

其他文件必须先用 `open()` 或 `creat()` 显式打开，内核遵循<strong>“总是分配当前最小未使用的非负整数”</strong>原则返回新的 `fd`（通常是 `3`、`4`……）。

### 2.2 内核如何跟踪打开的文件？——三张核心表

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.376–377</b><span class="depth">课件重点 · 进程描述符表 → 打开文件表（含 offset）→ v-node 表</span></p>

当进程仅凭一个整数 `fd` 调用 `read(fd, buf, n)` 时，内核靠三级数据结构精准定位数据位置与共享关系（第 9 章课件 P44–45）：

```text
  进程 A（私有）                内核全局共享（全系统唯一）            内核全局共享（全系统唯一）
┌─────────────────┐          ┌───────────────────────────┐        ┌──────────────────────────┐
│ 打开文件描述符表 │          │      系统打开文件表         │        │     v-node / inode 表     │
├────┬────────────┤          ├───────────────────────────┤        ├──────────────────────────┤
│fd=0│ ──→ stdin  │          │ 表项 X：                   │        │ 文件 A 的 inode：          │
│fd=1│ ──→ stdout │   ┌────→ │  · 当前读写偏移 offset     │ ────→  │  · 文件类型/大小/权限/属主  │
│fd=2│ ──→ stderr │   │      │  · 打开模式 (O_RDONLY等)   │        │  · 磁盘数据块寻址信息      │
│fd=3│ ───────────┼───┘      │  · 引用计数 refcnt = 2     │        │  · (设备文件含主/次设备号)  │
│fd=4│ ───────────┼───┐      │  · inode 指针              │        └──────────────────────────┘
└────┴────────────┘   │      ├───────────────────────────┤                     ▲
                      └────→ │ 表项 Y (offset 独立, ref=1)│ ────────────────────┘
                             └───────────────────────────┘
```

务必分清三张表**归谁管、存什么**：
1. **打开文件描述符表（Descriptor Table）**：**每个进程私有一份**（在 PCB 中），以 `fd` 为数组下标，存放指向“系统打开文件表”的指针。
2. **系统打开文件表（Open File Table）**：**全系统所有进程共享一张**。每执行一次成功的 `open()` 就会新建一个表项，记录该次打开的**动态状态**：**当前读写位置（`offset`）**、打开模式（只读/只写/追加）、<strong>引用计数（`refcnt`）</strong>以及指向 `inode` 表的指针。调用 `close(fd)` 时，仅断开本进程的 `fd` 表项并将 `refcnt` 减 1；只有当 `refcnt == 0` 时内核才真正销毁该表项。
3. **`v-node` / `inode` 表**：**全系统所有进程共享一张**。每个真实文件只占一项，记录文件的**静态元数据（metadata）**：大小、类型、访问权限、所有者以及磁盘数据块寻址信息。

### 2.3 三种核心场景：何时“独立偏移”，何时“共享偏移”？

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.376–379</b><span class="depth">课件重点 · 两次 open 独立偏移；dup2 共享同一打开文件表项则共享偏移</span></p>

几乎所有文件描述符追踪题都逃不出以下三种指针关系（第 9 章课件 P45）：

| 场景 | 产生的表项指针关系 | 读写偏移是否共享？ | 典型效果 |
|---|---|---|---|
| **A. 两次 `open()` 同一文件** | 创建**两个独立**的系统打开文件表项，两者指向同一个 `inode` | **独立** | `fd1` 读完第 1 字节，`fd2` 依然从第 0 字节开始读；互不干扰 |
| **B. `fork()` 派生子进程** | 子进程复制父进程的描述符表，父子相同 `fd` 指向**同一个**打开文件表项（`refcnt++`） | **共享。** | 子进程 `read` 走第 1 字节把 `offset` 推到 1，父进程再 `read` 读到的是第 2 字节。 |
| **C. `dup2(oldfd, newfd)` 重定向** | 先关闭旧 `newfd`，再把 `oldfd` 的指针复制给 `newfd`，指向**同一个**打开文件表项（`refcnt++`） | **共享。** | Shell 执行 `./hello > out.txt` 时，先 `open("out.txt")` 得 `fd=3`，再调 `dup2(3, 1)`，此后所有写 `fd=1`（`stdout`）都流进 `out.txt` |

::: ex 逐步追踪 · `open` / `close` / `fork` 读文件 `foobar.txt`（内容为 `"foobar"`）
**片段 1（两次 `open` + `close` 复用 `fd`）**：
```c
int fd1 = open("foobar.txt", O_RDONLY, 0); // 最小未用 fd=3，建表项 X(offset=0)
int fd2 = open("foobar.txt", O_RDONLY, 0); // 最小未用 fd=4，建表项 Y(offset=0)
char c1, c2;
read(fd1, &c1, 1);   // 表项 X: 读出 'f'，offset: 0→1
read(fd2, &c2, 1);   // 表项 Y: 独立从 0 读出 'f'，offset: 0→1
close(fd1);          // 释放 fd=3，表项 X 的 refcnt: 1→0 被回收
int fd3 = open("foobar.txt", O_RDONLY, 0); // 重新分配最小未用 fd=3。
printf("c1=%c, c2=%c, fd3=%d\n", c1, c2, fd3);
// 输出：c1=f, c2=f, fd3=3
```

**片段 2（`fork` 后父子共享偏移）**：
```c
int fd = open("foobar.txt", O_RDONLY, 0);  // fd=3 → 表项 X(offset=0, refcnt=1)
char c;
if (fork() == 0) {                         // fork 后父子 fd=3 均指表项 X(refcnt=2)
    read(fd, &c, 1);                       // 子进程读出 'f'，共享 offset: 0→1
    exit(0);                               // 子进程退出关闭 fd，refcnt: 2→1
}
wait(NULL);                                // 父进程确保等子进程读完
read(fd, &c, 1);                           // 父进程接着共享 offset=1 读出 'o'。
printf("c=%c\n", c);
// 输出：c=o
```
:::

### 2.4 系统级 I/O 核心函数速查

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.377–380</b><span class="depth">开卷速查 · 熟悉 open / read / write / lseek / close / dup2 语义</span></p>

| 函数原型 | 核心行为与常见注意点 |
|---|---|
| `int open(char *name, int flags, mode_t perms)` | 打开或创建文件，成功返回最小未用 `fd`，失败 `-1`。常用 `flags`：`O_RDONLY`、`O_WRONLY`、`O_RDWR`、`O_CREAT`、`O_APPEND`。仅当含 `O_CREAT` 时 `perms` 生效，否则传 `0`。 |
| `ssize_t read(int fd, void *buf, size_t n)` | 从当前偏移 `k` 读最多 `n` 字节入 `buf`，返回实际字节数 `m`（偏移变为 `k+m`）；遇文件尾 EOF 返回 `0`；出错 `-1`。注意终端/管道/网络可能返回小于 `n` 的**不足值（short count）**。 |
| `ssize_t write(int fd, const void *buf, size_t n)` | 向 `fd` 写入最多 `n` 字节，返回实际写入数；对 `O_RDONLY` 打开的 `fd` 写必返回 `-1`。 |
| `long lseek(int fd, long offset, int origin)` | 修改打开文件表中的偏移：`origin=0`（开头 `SEEK_SET`）、`1`（当前 `SEEK_CUR`）、`2`（末尾 `SEEK_END`）。 |
| `int stat(const char *name, struct stat *buf)` / `fstat(int fd, ...)` | 读取 `inode` 中文件的元数据（大小、权限、创建时间等）；`stat` 传文件名，`fstat` 传 `fd`。 |
| `int close(int fd)` | 关闭描述符并使对应打开文件表项的 `refcnt` 减 1。 |

## 3. C 标准库缓冲机制与 2015 秋第七题

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 9.2.4（纸书 P.380–385）</span>
    <span>第 9 章课件 P24–33</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2015 秋七</a></span>
  </dd>
</dl>

### 3.1 为什么要在用户态加一层缓冲区？——一笔惊人的性能账

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.380–382</b><span class="depth">历年高频 · 减少用户态↔内核态切换开销，攒批陷入内核</span></p>

一次系统调用的开销高达**数千个时钟周期**（远高于普通函数调用的十几周期），原因有四：
1. **硬件特权切换与安全校验**：查 IDT/GDT、检 CPL/DPL、读 TSS 切换内核栈、压栈保存断点与现场；
2. **软件上下文保存与查表分发**：保存全部通用寄存器，按调用号查 `sys_call_table`；
3. **深层内核路径与两次拷贝**：Linux 内核内部单向调用往往超过 **20 层**（第 9 章课件 P18），且要在用户缓冲区与内核缓存间拷贝数据；
4. **微架构代价**：进出内核冲刷流水线、降低 Cache/TLB 局部性，并可能引发进程阻塞调度。

现在比较复制一个 $n$ 字节文件的两种写法（第 9 章课件 P33）：
- **逐字节系统调用**（`while (read(fd1, &c, 1) != 0) write(fd2, &c, 1);`）：每搬 1 个字节陷入内核 2 次，总系统调用次数高达 **$2n$**（复制 1MB 文件陷入内核 200 万次）。
- **C 标准 I/O 库**（`while ((c = getc(infp)) != EOF) putc(c, outfp);`）：`stdio.h` 将打开文件封装为 `FILE` 结构体，在用户空间配有一块大小为 `BUFSIZ`（教材经典示例为 **1024 字节**）的流缓冲区：
  - 首次 `getc()` 触发 `_fillbuf()`，一次 `read()` 批量读入 1024B，后 1023 次 `getc()` 全在用户态移动指针 `ptr++`，**一次内核都不进**；
  - `putc()` 先攒进写缓冲区，攒满 1024B（或遇 `\n`）才调 `_flushbuf()` 执行一次 `write()`。
  - 总系统调用次数骤降至约 $2 \times \frac{n}{1024} = \frac{n}{512}$ 次——**直接减少了 1024 倍。**

`FILE` 结构体核心字段（第 9 章课件 P24）：
```c
typedef struct _iobuf {
    int   cnt;   // 缓冲区中剩余未读 / 剩余可写的字节数
    char *ptr;   // 指向下一个待读 / 待写字符的指针
    char *base;  // 流缓冲区的起始地址（首次读写时动态 malloc 分配）
    int   flag;  // 存取模式标志（_READ、_WRITE、_UNBUF、_EOF、_ERR）
    int   fd;    // 底层对应的文件描述符（如 0、1、2）
} FILE;
```

### 3.2 三种输出流缓冲策略与 2015 秋第七题

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.382–385</b><span class="depth">历年高频（2015 秋七 / 2021 秋七） · 磁盘全缓冲、终端 stdout 行缓冲、stderr 无缓冲</span></p>

用户态输出流有三种刷新（Flush，即真正调用 `write()` 把用户缓冲区内容送进内核）策略（第 9 章课件 P26–27）：

| 缓冲策略 | 默认适用对象 | 触发 `write()` 刷新的条件 | 考场核心现象 |
|---|---|---|---|
| **全缓冲（`_IOFBF`）** | 普通磁盘文件；**重定向到文件的 `stdout`** | 缓冲区写满、显式 `fflush()`、或程序正常 `exit()` / `return` | 遇到 `\n` **不会**立刻刷新。若紧接着 `fork()`，未刷新的缓冲区会被复制到子进程，导致退出时重复输出两次 |
| **行缓冲（`_IOLBF`）** | **连接终端显示器的 `stdout`** | 遇到换行符 **`\n`**、缓冲区满、`fflush()` 或程序正常退出 | 不带 `\n` 的内容会暂时滞留在用户态缓冲区里，直到遇 `\n` 或程序正常结束才上屏 |
| **无缓冲（`_IONBF`）** | **标准错误流 `stderr`**（带 `_UNBUF` 标志） | **立即调用 `write()`**，不经用户缓冲 | 确保报错信息第一时间显示，即使程序下一纳秒崩溃也不丢信息 |

::: exam 真题精解 · 2015 秋第七题（5 分）：为什么 `world!` 跑到了 `hello` 前面？
在 Linux 终端直接运行以下三个程序 A、B、C（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2015 秋卷 P5–6</a>、第 9 章课件 P27），写出各自的输出结果：

```c
/* 程序 A */
int main() {
    fprintf(stdout, "hello");
    fprintf(stderr, "world!");
    return 0;
}

/* 程序 B */
int main() {
    fprintf(stdout, "hello");
    fprintf(stderr, "world!\n");
    return 0;
}

/* 程序 C */
int main() {
    fprintf(stdout, "hello\n");
    fprintf(stderr, "world!");
    return 0;
}
```

**逐步推导**：在终端运行时，`stdout` 是**行缓冲**，`stderr` 是**无缓冲**。
- **程序 A**：第 1 句写入 `"hello"` 到 `stdout`，因为**没有 `\n`** 且没写满缓冲区，`"hello"` 留在用户缓冲区里尚未输出；第 2 句写入 `"world!"` 到无缓冲的 `stderr`，立刻调用 `write(2, ...)` 输出 `world!`；最后 `return 0` 正常结束进程，C 运行时退出例程自动刷新 `stdout`，这时才输出 `hello`。
  → 输出：`world!hello`
- **程序 B**：同理，`"hello"` 暂存 `stdout` 缓冲区；`"world!\n"` 经 `stderr` 立刻输出并换行；最后退出时刷新 `stdout` 在下一行输出 `hello`。
  → 输出：
  ```text
  world!
  hello
  ```
- **程序 C**：第 1 句 `"hello\n"` 带有换行符 `\n`，触发行缓冲的 `stdout` **立即刷新**并换行；随后 `stderr` 立即输出 `world!`。
  → 输出：
  ```text
  hello
  world!
  ```
:::

::: warn 延伸常见变式：缓冲遇上 `fork()` 与 Shell 重定向
1. **`printf("hello\n"); fork();` 重定向变式**：
   - 在终端运行 `./a.out`：`stdout` 为行缓冲，`\n` 在 `fork()` 前就把 `"hello\n"` 刷空了；子进程继承的是空缓冲区，共打印 **1 次**。
   - 重定向到文件 `./a.out > out.txt`：C 库检测到 `fd=1` 指向普通文件，自动把 `stdout` 切为**全缓冲**。`\n` 不刷新，`"hello\n"` 留在用户态缓冲区里；紧接着 `fork()` 把整个用户地址空间（连同未刷新的流缓冲区）拷贝给了子进程；最后父、子进程退出时各自刷新一次，导致 `out.txt` 里出现 **2 行 `hello`**。
   - **规避原则**：在 `fork()` 或混用 `printf`/`write` 之前，务必显式调用 `fflush(stdout);`。
2. **Shell 重定向命令行速查**（第 9 章课件 P28）：
   - `./hello > out.txt`：`stdout(1)` 进 `out.txt`，`stderr(2)` 仍到屏幕；
   - `./hello 2> err.txt`：`stdout(1)` 到屏幕，`stderr(2)` 进 `err.txt`；
   - `./hello > combine.txt 2>&1`：先把 `fd=1` 重定向到 `combine.txt`，再把 `fd=2` 复制指向 `fd=1` 同一打开文件表项，两者共享偏移顺序写入 `combine.txt`（注意不可写成 `> combine.txt 2> combine.txt`，那是两次独立 `open`，偏移不共享会互相覆盖）。
:::

## 4. 从 `fread`/`printf` 到 `read`/`write`：汇编解剖与 32/64 位差异

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 8.3.3、9.2.1（纸书 P.345–348、372–375）</span>
    <span>第 9 章课件 P12–17、P34–35</span>
    <span>作业 9.6</span>
  </dd>
</dl>

### 4.1 逐行读懂 IA-32 的 `write()` 封装函数

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.372–375, 345–348</b><span class="depth"><span class="tq">师言：“核心一：printf→调用号放 eax（不用背）→int 0x80→system_call→sys_write”</span><span class="ts">（录1221 1:15:28–1:16:43）</span></span></p>

当 `printf` 攒够数据调用 `write(1, buf, 14)` 时，调用者按 IA-32 栈传参规则自右向左压入 `14`、`buf`、`1`，然后 `call write` 压入返回地址。进入 `write` 封装函数后，其机器级代码高度规范（作业 9.6(6)、第 9 章课件 P17）：

```asm
write:
  pushl  %ebx                    # 1. 保存被调用者保存寄存器 %ebx（%esp 下移 4B）
  movl   0x10(%esp), %edx        # 2. 取第 3 参 n（14）   → %edx（栈布局：+0旧EBX, +4返址, +8 fd, +12 buf, +16 n）
  movl   0xc(%esp),  %ecx        # 3. 取第 2 参 buf 首址  → %ecx
  movl   0x8(%esp),  %ebx        # 4. 取第 1 参 fd（1）   → %ebx
  movl   $0x4,       %eax        # 5. 装入系统调用号 4（sys_write）→ %eax
  int    $0x80                   # 6. 陷阱指令。触发 128 号系统门异常，陷入内核执行 system_call
  popl   %ebx                    # 7. 内核 iret 返回此处，恢复 %ebx 旧值（返回值在 %eax）
  cmpl   $0xfffff001, %eax       # 8. 将返回值与 0xfffff001（即 -4095）比较
  jae    __syscall_error         # 9. 无符号大于等于 → 说明 %eax 在 [-4095, -1]，跳去取负写入 errno 并返 -1
  ret                            # 10. 正常返回实际写入字节数（在 %eax 中）
```

::: qa 为什么用 `cmpl $0xfffff001, %eax` 配合无符号 `jae` 就能一次区分成功与出错？最大错误号是多少？
- **原理**：`write` 成功时返回非负的写入字节数（最高位为 `0`，或者远小于 `0xfffff001`）；出错时内核在 `%eax` 中返回**错误码的负值**（`-errno`）。
- 在 32 位补码下，`-1` 到 `-4095` 对应无符号区间 **`0xffffffff` 到 `0xfffff001`**。只要按**无符号数**比较 `%eax >= 0xfffff001`（`jae`），就精准命中所有错误码。随后 `__syscall_error` 执行 `negl %eax` 得到正的错误号存入全局变量 `errno`，并把 `%eax` 置为 `-1` 返回给调用者。
- **最大错误号**：作业 9.6 阈值为 `0xfffff001`（补码 `-4095`），故最大错误号为 **4095**（错误号范围 `1–4095`）；第 9 章课件 P17 的早期版本示例写 `cmpl $-125, %eax; jbe .L1`（注意此处 `.L1` 是**正常返回目标**，无符号小于等于 `-125` 时直接跳转返回，不跳则落在 `[-124, -1]` 出错，对应错误号 `1–124`，跳转方向与 `jae __syscall_error` 恰好相反）。做题时只需把阈值按补码取负再减 1（或看是否含等号）即可秒算。
:::

### 4.2 32 位（IA-32）vs 64 位（x86-64）系统调用差异全对比

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.347–348, 374–375</b><span class="depth">课件对照 · 64 位用 syscall、%rax 存号、第 4 参改 %r10（%rcx 存返回 RIP）</span></p>

第 9 章课件 P16 专门抛出了一个思考题：“这是 32 位系统代码，64 位系统代码有何不同？”下表汇总全部差异（教材 8.3.3 节）：

| 对比维度 | IA-32（32 位 Linux） | x86-64（64 位 Linux） |
|---|---|---|
| **陷入与返回指令** | 经典：`int $0x80` / `iret`（需查 IDT/GDT/TSS，较慢）<br>改进：`sysenter` / `sysexit`（靠 MSR 寄存器快切） | 专用快速系统调用指令 **`syscall` / `sysret`**（不查 IDT，直接从 MSR 加载内核入口，速度大幅提升） |
| **系统调用号寄存器** | `%eax` | **`%rax`** |
| **常用系统调用号** | `exit = 1`、`fork = 2`、**`read = 3`**、**`write = 4`**、`open = 5`、`close = 6`、`execve = 11` | **`read = 0`**、**`write = 1`**、`open = 2`、`close = 3`、`fork = 57`、`execve = 59`、`exit = 60` |
| **1–6 号参数寄存器** | `%ebx`、`%ecx`、`%edx`、`%esi`、`%edi`、`%ebp` | **`%rdi`、`%rsi`、`%rdx`、`%r10`、`%r8`、`%r9`** |
| **第 4 参数的特别注意** | 第 4 参用 `%esi` | 普通 64 位函数调用第 4 参是 `%rcx`，但 `syscall` 硬件规定用 `%rcx` 存返回地址 `%rip`（`%r11` 存 `%rflags`），所以系统调用第 4 参改用 **`%r10`**。 |
| **返回值寄存器** | `%eax`（出错为 `-errno`） | `%rax`（出错为 `-errno`） |
| **封装函数自身入参来源** | 从调用者**用户栈**（`8(%esp)` 等）读出再搬进 `%ebx/%ecx/%edx` | 调用者已把前 3 参放在 `%rdi/%rsi/%rdx`，与 `syscall` 刚好完全对齐。只需装入 `%rax` 调用号即可直接 `syscall` |

## 5. 内核空间 I/O 三层：设备无关层、驱动与中断

<dl class="sources">
  <dt>资料</dt>
  <dd>
    <span>教材 9.3（纸书 P.385–398）</span>
    <span>第 9 章课件 P6、P38–58</span>
    <span>复习课件 P50–51</span>
  </dd>
  <dt>真题</dt>
  <dd>
    <span><a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋六.9</a></span>
  </dd>
</dl>

跨过 `int $0x80`（或 `syscall`）进入内核态后，先由总入口 **`system_call()`** 保存所有通用寄存器现场，再以 `%eax` 中的系统调用号为索引，查**系统调用跳转表（`sys_call_table`）**，跳转到具体的**系统调用服务例程**（如 `sys_read`、`sys_write`）。

对照上图，内核空间 I/O 软件从宏观上划分为**三层**（也是样卷十、2019 九等大题的标准得分结构）：

### 5.1 第一层：与设备无关的 I/O 软件层

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.385–389</b><span class="depth"><span class="tq">师言：“设备无关层处理通用抽象功能：缓存管理、错误号返回等”</span><span class="ts">（录1221 1:17:05–1:17:32）</span></span></p>

处理所有设备公共的逻辑，做到“换一台新设备、换一种文件系统，上层代码不用改”。它包含六项核心职能（第 9 章课件 P40–49）：
1. **统一设备驱动接口与统一命名**：为所有驱动程序规定统一接口；将设备名与普通文件名统一管理，经 `inode` 中的主/次设备号映射到具体驱动。
2. **虚拟文件系统（VFS）与具体逻辑文件系统**：
   - **VFS** 提供超级块、目录项、`inode`、打开文件表等统一内存数据结构，屏蔽底层 `Ext4`、`NTFS`、`FAT` 等逻辑文件系统的存储结构差异；
   - **逻辑文件系统层**根据具体文件系统格式，把“文件第 `k` 字节起的 `n` 字节”翻译为访问外存逻辑块的 I/O 请求。
3. **内核高速缓存层（磁盘高速缓存 / Page Cache）**：
   - VFS 收到读写请求后**首先查内核高速缓存**：命中则直接在主存缓存中完成读写，根本不用惊动慢速磁盘（写操作采用**写回策略**，定期刷盘）；未命中才往下层发起块 I/O，并将读入的大块数据留存在缓存中供后续利用局部性。
   - **三大关键好处**（第 9 章课件 P48）：
     - ① 减少慢速磁盘读写次数；
     - ② **避免用户页被换出导致 I/O 失败**：用户进程等 I/O 期间会被挂起，其用户空间缓冲区所在页可能被虚拟存储系统换出磁盘；而内核缓存分配在内核空间不会被换出，设备始终能安全读写内核缓存。
     - ③ **支撑 `mmap()` 内存映射**：常规 `read`/`write` 需要“磁盘 ↔ 内核缓存”和“内核缓存 ↔ 用户缓冲区”**两次拷贝**；而 `mmap()` 把文件直接映射到用户虚拟地址空间（指向同一物理缓存页），省去了内核与用户之间的第二次拷贝。
4. **通用块设备 I/O 层**：为磁盘、SSD、光盘等块设备提供统一抽象和**统一的逻辑块大小**，屏蔽物理扇区差异；内含 **I/O 请求调度器**，可把请求队列中相邻连续的块请求**合并**、并对磁盘访问请求**重排序**以大幅降低磁头寻道与旋转等待时间。
5. **错误报告框架与文件开闭管理**：编程类错误（如写只读设备、无效缓冲区地址）直接由设备无关层报错返回；硬件级错误（磁盘坏扇区、打印缺纸）由驱动检测后交由本层汇总上报；`open`/`close` 只改内核数据结构，也在本层完成。

### 5.2 第二层：设备驱动程序层（与设备紧密相关）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.389–395</b><span class="depth"><span class="tq">师言：“设备驱动程序由用户进程直接触发（一次 I/O 的初次调用），启动设备操作”</span><span class="ts">（录1221 1:17:33–1:17:48）</span></span></p>

驱动程序知道具体设备控制器里有哪些 **I/O 端口**（控制/状态/数据寄存器）及每一位的含义，负责把抽象的读写请求翻译成一系列**特权 I/O 指令**（如 IA-32 的 `in`/`out`，或 MMIO 访存指令）启动外设工作（第 9 章课件 P50–52）。

不同 I/O 控制方式下，驱动程序控制进程状态的方式完全不同：
- **程序查询（轮询）方式**：驱动程序在内核态死循环 `while (status != READY);`，一直霸占 CPU 干等到全部字符传完，当前进程**不会被阻塞**；
- **中断控制方式**：驱动程序往数据端口写第 1 个字符并发送“启动”命令后，立即**阻塞当前进程 P** 并调用 `scheduler()` 切换去运行其他就绪进程 Q，让 CPU 与外设并行工作；
- **DMA 方式**：驱动程序只需把主存缓冲首址、传输字数、外设地址、传输方向写入 DMA 控制器并发送“启动 DMA”命令，随即阻塞当前进程 P 并调度其他进程运行。

### 5.3 第三层：中断服务程序层（ISR）

<p class="book-pg high"><span class="lvl">常考</span><b class="pg">纸书 P.395–398</b><span class="depth"><span class="tq">师言：“设备完成后中断触发 ISR 收尾；你要知道的就是这三者的关系，其他没有”</span><span class="ts">（录1221 1:17:48–1:18:18）</span></span></p>

当外设完成一个字符（中断方式）或整块数据（DMA 方式）的传送后，向 CPU 发出外部中断请求。硬件响应中断后转入对应设备的**中断服务程序**：
- 在中断控制方式下，ISR 若发现还有未传字符，就继续往数据端口送下一字符并再次启动外设；若整批数据全部传完（`n == 0`），则调用 `unblock_user()` **解除用户进程 P 的阻塞**，让它回到就绪队列等待再次调度，最后发中断应答并 `iret` 返回。
- 在 DMA 方式下，整批数据由硬件搬完后仅发一次中断，ISR 做状态校验并直接唤醒被阻塞的进程 P。（关于轮询、中断、DMA 硬件细节与 CPU 占用率定量计算，见下一篇[设备、总线与 DMA](/study/devices)）

::: exam 真题检验 · 2023 秋六.9（2 分）：软件层执行顺序
> **题目**（<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2023 秋卷 P7</a>）：IA-32 + Linux 系统中，用户程序调用 `gets` 库函数从标准输入设备读入一个字符串的过程中，以下不同层软件的执行顺序是：  
> I. 用户程序　II. `gets` 标准库函数　III. 系统调用服务例程(`sys_read`)　IV. 系统调用处理程序(`system_call`)　V. 设备驱动程序　VI. `read()` 系统调用封装函数  
> A. I→II→III→IV→VI→V　B. I→II→VI→V→IV→III　C. I→II→VI→IV→III→V　D. I→II→IV→III→V→VI

**解析**：先用户态再内核态，内核态里先总入口再分例程再驱动。
1. `I. 用户程序` → `II. gets 标准库函数` → `VI. read() 系统调用封装函数`（**用户态三连**，到 `int $0x80` 为止）；
2. 陷入内核态后，先进入总分发入口 `IV. system_call` → 按调用号 3 查表跳进 `III. sys_read` → 经设备无关层最终调用 `V. 设备驱动程序`。
顺序为 **`I → II → VI → IV → III → V`**，选 **C**。
:::

## 6. 历年高频真题套路：把 `printf` 与 `fread` 讲透

<StageBench topic="io" />

> 覆盖 <a href="https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf" target="_blank" rel="noopener">样卷十</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2014 秋十二</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2016 秋十二</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf" target="_blank" rel="noopener">2019 秋九</a>、<a href="https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf" target="_blank" rel="noopener">2021 秋七</a>

下列五份材料都问到了标准库与操作系统之间的关系。先区分每题要求说明哪一步。

| 真题题号 | 目标函数与方向 | 字数与分值 | 必须点到的特色采分点 |
|---|---|---|---|
| **样卷十** | `fread`（读磁盘文件） | 200 字，10 分 | 先回答**会陷入内核**（1 分）；`fread → read()` 封装 → `int $0x80` → 调用号 `3` 跳 `sys_read` → 内核三层（设备无关/驱动/中断）完成读盘 |
| **2016 秋十二** | `printf`（输出到屏幕） | 200 字，12 分 | `printf`（格式化+行缓冲）→ `write()` 封装（参数装 `%ebx/%ecx/%edx`、调用号 `4` 装 `%eax`）→ `int $0x80` → `system_call` → `sys_write` → 内核三层输出到终端 |
| **2021 秋七** | `printf`（输出到屏幕） | 150 字，9 分 | 紧扣题目指定的四项：调用 `printf` → 对应 `write` 系统调用 → 如何用户态陷入内核态（`int $0x80` 查 IDT[128] 系统门换内核栈）→ 内核三层处理 |
| **2019 秋九** | **第 1 次** vs **第 2 次以后**执行 `printf` | 150 字，7 分 | **关键差异**：第 1 次执行 `printf` 必须先走**动态链接延迟绑定**（PLT → 动态链接器重定位，把 `printf` 真实地址填入 GOT 表项），再进入 `printf → write → int $0x80 → system_call → sys_write → 设备无关/驱动`；**第 2 次以后直接从 GOT 跳转，无需再重定位。** |
| **2014 秋十二** | 从 `call 8048300` 到屏幕显示 `sum=-96` | 300 字+，10+10 分 | 写足“PLT 延迟绑定 → `printf` 格式化 → `write` 封装 → `int $0x80` 硬件响应完整步骤（查 IDT[128] 系统门、GDT 0x60、TSS 切内核栈、压现场断点、CPL 3→0）→ `system_call` → `sys_write` → 内核三层 → `iret` 返回用户态”即可拿满额外 10 分。 |

::: exam 考场万能两套答题范本（按题目要求 150–300 字灵活增删）

**范本 A：`printf` 输出到屏幕全过程（适用 2014 十二 / 2016 十二 / 2019 九 / 2021 七）**
1. **（若为动态链接首次调用 / 2019 九必写）延迟绑定**：程序执行 `call printf@plt`，首次调用通过 PLT 触发动态链接器延迟绑定，解析 `printf` 在共享库 `libc.so` 中的真实地址并回填对应 GOT 表项（第 2 次以后直接经 GOT 跳转，无需重定位）。
2. **用户态库函数与封装函数**：`printf()` 在用户态完成字符串格式化并写入 `stdout` 行缓冲区；遇 `\n`（或缓冲满/退出）刷新缓冲，调用系统调用封装函数 `write(1, buf, n)`。`write()` 用若干 `mov` 指令将系统调用号 `4` 装入 `%eax`，将 `fd=1`、字符串首址、长度分别装入 `%ebx`、`%ecx`、`%edx`，随后执行陷阱指令 **`int $0x80`**。
3. **陷入内核态（异常响应）**：`int $0x80` 触发 128 号编程异常（陷阱类）。CPU 硬件查 IDT 第 128 项系统门（`DPL=3 ≥ CPL=3`）及 GDT 内核代码段（`0x60`，`DPL=0`），经 `TR` 访问 TSS 切换至内核栈并保存用户态 `SS:ESP`、`EFLAGS` 和返回断点 `CS:EIP`（下条指令），装入内核 `CS:EIP` 将特权级由用户态（`CPL=3`）切至内核态（`CPL=0`），进入系统调用处理程序 **`system_call`**。
4. **内核处理与返回**：`system_call` 保存通用寄存器现场，按 `%eax` 中的调用号 `4` 查系统调用跳转表转入 **`sys_write`**。内核经**设备无关 I/O 层**（VFS 按 `fd=1` 定位终端设备文件及内核缓存）、**设备驱动程序层**（向显示/终端设备控制器端口发命令与数据）和**中断服务程序层**完成屏幕输出，随后恢复现场并执行 `iret` 切回用户态继续执行。

**范本 B：`fread` 读磁盘文件全过程（适用样卷十）**
在执行 `bubsort` 过程中**会陷入内核执行**。用户程序调用 C 标准库函数 `fread()` 读磁盘文件；若用户态 `FILE` 输入流缓冲区为空，库函数调用系统调用封装函数 **`read(fd, buf, n)`**。`read()` 在用户态先用若干 `mov` 指令将系统调用号 **`3`** 存入 `%eax`、将文件描述符/缓冲区地址/长度存入 `%ebx`/`%ecx`/`%edx`，再执行陷阱指令 **`int $0x80`** 从用户态陷入内核态，进入 `system_call` 并按调用号 `3` 跳转至系统调用服务例程 **`sys_read`**。在内核中依次经由**设备无关 I/O 软件层**（VFS 查磁盘高速缓存，若未命中则经具体文件系统转为块请求送通用块设备层调度）、**磁盘设备驱动程序**（启动磁盘/DMA 读盘并阻塞当前进程）和**中断服务程序**（读盘完成后触发中断，唤醒进程并将数据拷回用户缓冲区），最后经 `iret` 返回用户态。
:::

### 6.1 全书大串讲：在 Shell 敲下 `./hello` 到底发生了什么？（教材 9.5 节）

<p class="book-pg must"><span class="lvl">必考</span><b class="pg">纸书 P.409–417</b><span class="depth"><span class="tq">师言：“第 8、9 章文字题这种分是最好拿的，时间允许尽量写细”</span><span class="ts">（教超 35:40, 38:15）</span> · 考 fread 翻例 9.7（P.416–417）</span></p>

把第 5、7、8、9 四章拼成一张全景图（教材 9.5 节（纸书 P.409–417））：
1. **等待输入**：`shell` 进程调用 `read(0, ...)` 读键盘，陷入内核无输入时被阻塞，CPU 调度其他进程；
2. **敲击键盘与唤醒**：用户敲 `./hello[Enter]`，每次按键触发键盘外部中断，ISR 读扫描码转 ASCII 存入内核缓冲并回显到屏幕；收到回车后 ISR 唤醒 `shell` 进程，`read` 返回命令行；
3. **派生子进程**：`shell` 解析命令得 `argc=1, argv=["./hello", NULL]`，调用 `fork()` 复制 `mm_struct`/页表（设为 COW 写时拷贝）与打开文件描述符表；
4. **懒加载与运行**：子进程调用 `execve("./hello", argv, envp)` 回收旧映射、按 `hello` 的 ELF 程序头表建新虚存区域；首次取指触发 `#PF` 缺页异常，内核通过 DMA 从磁盘把代码页读入物理页框并改页表，`iret` 回原指令执行；
5. **输出与退出**：进入 `main()` 调用 `printf("hello, world\n")` → 动态链接延迟绑定 → `write()` → `int $0x80` → `sys_write` → 终端输出；最后调用 `exit(0)` 终止，父进程 `shell` 通过 `waitpid()` 回收子进程并再次打印提示符。

## 7. 本节自测 {#practice}

**自测 1（内核三张表与 `dup2`/父子进程共享偏移追踪）**  
设磁盘文件 `data.txt` 的内容为 `"ABCDE"`，分析以下程序输出什么？（注：`fork()` 本身在复习课不单考，此处仅借父子进程演示内核三张表如何共享偏移量）

```c
int fd1 = open("data.txt", O_RDONLY, 0);
int fd2 = open("data.txt", O_RDONLY, 0);
char a, b, c;
read(fd1, &a, 1);
dup2(fd1, fd2);
read(fd2, &b, 1);
if (fork() == 0) { read(fd2, &c, 1); printf("%c%c%c\n", a, b, c); exit(0); }
wait(NULL);
```

::: details 查看自测 1 逐步解答
**答案**：输出 **`ABC`**。
- 两次 `open` 原本建立两个独立打开文件表项；`read(fd1, &a, 1)` 读出 `a='A'`，使 `fd1` 对应表项偏移变为 `1`。
- `dup2(fd1, fd2)` 关闭旧 `fd2` 并让 `fd2` 指向 `fd1` 的同一个打开文件表项，因此 `read(fd2, &b, 1)` 接着偏移 `1` 读出 `b='B'`，偏移变为 `2`。
- `fork()` 后子进程共享同一打开文件表项，故 `read(fd2, &c, 1)` 接着偏移 `2` 读出 `c='C'`。最终打印 `ABC`。
:::

::: qa 2. 某程序含 `printf("ICS");` 后紧接着发生数组越界段错误（`Segmentation fault`），结果屏幕上完全没看到 `"ICS"`。这是为什么？如何改一行让 `"ICS"` 一定显示出来？
- `stdout` 连终端时默认是**行缓冲**，`"ICS"` 末尾没有 `\n`，内容仍滞留在用户态流缓冲区中尚未调用 `write()`。
- 紧接着发生的 `Segmentation fault` 是异常终止进程，**不会**执行正常 `exit()` 的刷新用户缓冲区流程，于是 `"ICS"` 随进程内存一起被销毁。
- **改法**：在字符串末尾加换行符 `printf("ICS\n");`，或紧接一行 `fflush(stdout);`，或改用无缓冲的 `fprintf(stderr, "ICS");`。
:::

::: qa 3. 在 x86-64 Linux 平台上，普通 C 函数调用和 `syscall` 系统调用在传递第 4 个整型参数时，使用的寄存器有什么不同？为什么？
- 普通 x86-64 函数调用前 6 个整型参数寄存器依次为 `%rdi, %rsi, %rdx, %rcx, %r8, %r9`（第 4 参是 **`%rcx`**）；
- `syscall` 系统调用前 6 个参数寄存器依次为 `%rdi, %rsi, %rdx, %r10, %r8, %r9`（第 4 参改用 **`%r10`**，系统调用号放 `%rax`）。
- **原因**：x86-64 硬件规定执行 `syscall` 指令时，CPU 会自动把返回地址 `%rip` 存入 `%rcx`（把 `%rflags` 存入 `%r11`），如果把第 4 个参数放在 `%rcx` 会被硬件瞬间覆盖，因此内核 ABI 改为使用 `%r10`。
:::

**自测 4（综合分析 · 对照作业 9.6 与 2019 秋九）**  
某静态链接 IA-32 程序调用 `read(fd, buf, 64)`，其封装函数尾部的检错代码为 `cmpl $0xfffff001, %eax; jae __syscall_error`。请回答：
1. 进入 `read()` 封装函数并执行 `int $0x80` 前，四个寄存器 `%eax, %ebx, %ecx, %edx` 分别装入什么值？
2. 为什么此处跳转指令必须用 `jae`（无符号大于等于）而不能用 `jge`（有符号大于等于）？
3. 当用户程序调用标准库函数 `fread()` 从磁盘读取一段**此前从未读过**的文件数据时，简述从用户态到内核三层 I/O 软件（设备无关层 → 驱动 → ISR）的关键步骤（对照样卷十与教材例 9.7）。

::: details 查看自测 4 逐步解答
1. IA-32 Linux 下 `read` 的系统调用号为 **`3`**，故装入：`%eax = 3`、`%ebx = fd`、`%ecx = buf`（缓冲区首址）、`%edx = 64`。
2. `0xfffff001` 视为有符号 32 位数是 `-4095`，而正常成功返回值（如 `0`、`64` 等正数）在有符号比较下全部**大于** `-4095`。若误用有符号 `jge`，所有正常返回值都会被误判为出错。改用**无符号比较 `jae`** 后，只有落在无符号区间 `[0xfffff001, 0xffffffff]`（即补码 `-4095` 到 `-1`）的负错误码才会触发跳转，所有合法非负字节数均小于 `0xfffff001` 而安全放行。
3. **`fread()` 读未缓存磁盘数据的完整层次路径（教材例 9.7，纸书 P.416–417）**：
   - **用户空间**：`fread()` 发现用户态流缓冲区为空，调用系统级封装函数 `read()`，将系统调用号 `3` 装入 `%eax`、参数装入 `%ebx/%ecx/%edx`，执行 `int $0x80` 陷入内核态；
   - **设备无关 I/O 软件层**：`system_call` 转入 `sys_read` → VFS 检查文件权限与偏移，查询内核磁盘高速缓存（页缓存）未命中，将逻辑块请求经通用块层转换为磁盘扇区 I/O 请求并交由设备驱动，当前进程**阻塞挂起**让出 CPU；
   - **设备驱动程序层**：磁盘驱动向磁盘控制器和 **DMA 控制器**的 I/O 端口写入参数（扇区号、主存目标地址、传输字节数）并启动 **DMA 传送**；
   - **DMA 与中断服务程序（ISR）**：DMA 控制器直接将整块磁盘数据搬入内核页缓存；传完后发出 **DMA 结束中断**，CPU 响应中断进入磁盘 ISR，校验传输状态、唤醒阻塞进程，最终内核把数据从内核缓冲区拷贝到用户态 `fread` 缓冲区，经 `iret` 返回用户态继续执行。
:::

<Finish id="io" />
