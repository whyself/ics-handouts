# PA 2-2 & PA 2-3 实战通关与排坑速查表

<div class="lec-kicker">编码速查手册 &middot; 涉及修改文件、核心骨架、运算符优先级与高频 Bug 定位</div>

在写 `kernel/src/elf/elf.c`、`nemu/src/monitor/expr.c` 与 `elf.c` 时，随时打开这一页逐项核对接口签名、规则顺序、指针步长和边界用例。

<Chips :items="[
  '修改文件总表',
  'PA 2-2 loader() 验收核对',
  'PA 2-3 rules[] 与优先级速查',
  '10 大翻车现象速诊表',
  '推荐边界测试用例集',
]" />

<RevealAll />

## 一、涉及修改文件全景表

| 实验阶段 | 核心文件 | 你要完成的核心任务 |
| --- | --- | --- |
| **PA&nbsp;2&#8209;2** | `testcase/Makefile` | 将 `LDFLAGS` 的 `-Ttext=0x30000` 改为 **`-Ttext=0x100000`**（改完务必 `make clean` 重编 testcase！） |
| **PA&nbsp;2&#8209;2** | `kernel/src/elf/elf.c` (`loader`) | 遍历 `Program Headers`，遇到 `PT_LOAD` 拷贝 `p_filesz` 并把 `[p_vaddr + p_filesz, p_vaddr + p_memsz)` 清零 |
| **PA&nbsp;2&#8209;3** | `nemu/src/monitor/expr.c` | 补充 `enum` 与 `rules[]` 正则、`make_token()` 扫描、`-` 与 `*` 消歧、BNF `check_parentheses` 与 `eval()` |
| **PA&nbsp;2&#8209;3** | `nemu/src/monitor/elf.c` | 确认（或补全）节头表读取 `.shstrtab` / `.symtab` / `.strtab` 及 `look_up_symtab()` 查找逻辑 |
| **PA&nbsp;2&#8209;3** | `nemu/src/monitor/ui.c` / `watchpoint.c` | 实现 `cmd_p`、`cmd_x`、`cmd_w`、`cmd_d` 与监视点池链表管理，并在 `cpu_exec` 每步比对旧值变化 |

---

## 二、PA 2-2 编码与测试核对要点

::: prin loader() 四条检查铁律
1. **指针偏移步长**：计算 `ph` 起点时写成 `(void *)elf + elf->e_phoff`（按字节加），不要漏掉 `(void *)` 强转。
2. **只装 `PT_LOAD`**：必须写 `if (ph->p_type == PT_LOAD)`，切勿无条件拷贝 `PT_PHDR` / `PT_GNU_STACK` 等表项。
3. **两步操作缺一不可**：
   - `memcpy((void *)ph->p_vaddr, (void *)elf + ph->p_offset, ph->p_filesz);`
   - `memset((void *)(ph->p_vaddr + ph->p_filesz), 0, ph->p_memsz - ph->p_filesz);`
4. **验收命令与预期差异**：运行 `make clean && make test_pa-2-2` 时，所有测试均应输出 `{kernel} Hello, NEMU world!` 并通过（`HIT GOOD TRAP at eip = 0x00100...`）；仅 **`test-float`** 在本阶段因尚未实现浮点指令而报 `HIT BAD TRAP` 属正常预期（PPT P61）。
:::

---

## 三、PA 2-3 正则顺序与 C 运算符优先级速查

### 3.1 `rules[]` 正确书写顺序参考（从最长/最特殊到一般）

```c
static struct rule {
  char *regex;
  int token_type;
} rules[] = {
  {" +", NOTYPE},                                // 空白字符，匹配后直接跳过不存
  {"==", EQ},                                    // 双字符必须在单字符前面！
  {"!=", NEQ},
  {"&&", AND},
  {"\\|\\|", OR},
  {"0[xX][0-9a-fA-F]+", HEX},                    // 必须在十进制 [0-9]+ 前面！
  {"[0-9]+", NUM},
  {"\\$(eax|ebx|ecx|edx|esp|ebp|esi|edi|eip|ax|bx|cx|dx|al|ah|bl|bh|cl|ch|dl|dh)", REG},
  {"[a-zA-Z_][a-zA-Z0-9_]*", SYMB},              // 变量/函数符号名（须放 HEX 后面防止截断 x）
  {"\\+", '+'},
  {"-", '-'},
  {"\\*", '*'},
  {"/", '/'},
  {"\\(", '('},
  {"\\)", ')'},
  {"!", '!'},
};
```

::: warn REG 规则顺序防截断提醒
如果在正则里只写 `\\$[a-z]+` 固然简短，但严谨匹配特定寄存器名时要把双字母/三字母寄存器列表用括号分组写全；另外 `$eax` 与普通字母变量区分靠前导 `\\$`。注意在 `eval()` 解析 `REG` 值时统一转小写或按标准表比对 32 位 / 16 位 / 8 位（如 `cpu.eax`、`cpu.gpr[0]._16`、`cpu.gpr[0]._8[0]` 等框架定义，具体请核对 `nemu/include/cpu/reg.h`）。
:::

### 3.2 优先级、结合性与 `dominant operator` 选择速查表

在寻找括号外（`paren_depth == 0`）**优先级最低**的主运算符时：

| 优先层（由低到高） | Token 类型 | 结合性 | 同级如何取 `op` 索引？ |
| --- | --- | --- | --- |
| **Level 1（最低）** | `OR` (`\|\|`) | 左结合 | 取最右侧（`<= min_prec` 更新） |
| **Level 2** | `AND` (`&&`) | 左结合 | 取最右侧（`<= min_prec` 更新） |
| **Level 3** | `EQ` (`==`), `NEQ` (`!=`) | 左结合 | 取最右侧（`<= min_prec` 更新） |
| **Level 4** | `+`, `-` | 左结合 | 取最右侧（`<= min_prec` 更新） |
| **Level 5** | `*`, `/` | 左结合 | 取最右侧（`<= min_prec` 更新） |
| **Level 6（最高）** | `NEG` (`-`), `DEREF` (`*`), `!` | **右结合** | 同级单目**取最左侧**（`< min_prec` 更新，不覆盖） |

::: tip 一行记住单目 vs 双目结合性写法
只有先遍历找优先级数字最小的层：只要 `prec <= min_prec` 就更新（双目左结合向右推），**除非**当前候选和先前选定的同级符号都是单目运算符（单目右结合保留更左边的那个），这样 `--5`、`**ptr` 和 `10 - 3 - 2` 会同时算对！
:::

---

## 四、10 大常见翻车症状速诊表

| 翻车现象 | 最可能根因 | 立即修复方案 |
| --- | --- | --- |
| 运行 `make run-kernel` 跑到一半报 `invalid opcode` 或死循环 | 忘了改 `testcase/Makefile` 为 `-Ttext=0x100000`，或者改完忘了 `make clean` 重编 | `readelf -l testcase/bin/add` 查 `VirtAddr` 是否为 `0x00100000`；若仍是 `0x30000`，去 `testcase/` `make clean` 后重编 |
| 个别测试全局数组非零，测试莫名 `HIT BAD TRAP` | `loader()` 只做了 `memcpy`，忘了把 `.bss` 段清零 | 补上 `memset((void *)(ph->p_vaddr + ph->p_filesz), 0, ph->p_memsz - ph->p_filesz);` |
| Kernel 在 `0x30000` 打印都没出现就直接退 | `loader()` 把整个循环外的 `PT_PHDR` 也复制把 `0x0` 或低地址写坏了，或没删 `panic("Please implement...")` | 确认 `if (ph->p_type == PT_LOAD)` 与 `panic` 已删除 |
| 输入 `p 0x10` 报错或被识别出未知符号 `x10` | `[0-9]+` 写在了 `0[xX][0-9a-fA-F]+` 前面 | 将 `HEX` 规则挪到 `NUM` 规则之前 |
| 输入 `p (4+3)*(2-1)` 报错括号不匹配 | `check_parentheses(p, q)` 只检查首尾是否是 `(` 和 `)`，中途归零没返回 `false` | 用计数深度扫 `[p, q-1]`：只要在达到 `q` 之前出现 `depth == 0`，就返回 `false` |
| 输入 `p 10 - 3 - 2` 结果是 `9` 而不是 `5` | 找主运算符时用 `<` 保留了最左的 `-`，算成了 `10 - (3 - 2)` | 双目运算改用 `<=` 更新 `dominant operator` 到最右侧同级符号 |
| 输入 `p -5 + 3` 报错或崩溃 | 未做第一步 Plus 消歧，把开头 `-` 当成二目减法 | 遍历 `tokens[]` 对位于 `i == 0` 或前驱为运算符 / `'('` 的 `*` 与 `-` 改标为 `DEREF` / `NEG` |
| 输入 `p 1 / 0` 直接导致 NEMU 闪退 `Floating point exception` | 除法未拦截 `rv == 0` | 做 `/` 前先判断右值 `== 0`，置 `*success = false; return 0;` |
| 长数字或长符号把后面 token 弄乱甚至段错误 | `tokens[i].str` 长度超 `32` 导致溢出或未补 `'\0'`，或连续测试没清零 `nr_token` | `make_token` 开头重置 `nr_token = 0;`；拷贝时检查 `substr_len >= 32` 及时报错，并使用 `memset` + `\0` 结尾 |
| 输入 `x 4 test_data` 报错找不到符号 | `look_up_symtab` 没用 `ELF32_ST_TYPE(symtab[i].st_info)` 提取低 4 位，或未带 `--testcase` 加载 ELF | 核对 `ELF32_ST_TYPE(...) == STT_OBJECT \|\| ... == STT_FUNC`，并检查启动参数包含可执行 ELF 路径 |

---

## 五、推荐动手测试清单（覆盖全部边界）

写完 `expr.c` 与监视点后，在 `(nemu)` 终端逐一敲一遍下面 8 个用例验证鲁棒性：

```text
(nemu) p 4 + 3 * (2 - 1)             # 7      (基础运算与括号)
(nemu) p (4 + 3) * (2 - 1)           # 7      (check_parentheses 防剥离陷阱)
(nemu) p 10 - 3 - 2                  # 5      (左结合检查，不能得 9!)
(nemu) p --5 + 2                     # 7      (右结合单目取负)
(nemu) p 0x100 + 16                  # 272    (HEX 在 DEC 前面)
(nemu) p $eax + 0x10 == $eax + 16    # 1      (寄存器 + 关系运算)
(nemu) x 4 test_data + 4             # 读内存 (符号表 + 解地址 + x 命令)
(nemu) p 5 / (3 - 3)                 # 报错提示而非 NEMU 崩退出 (除零防护)
```

:::: recap

::: card 一页过关核心口诀
- **PA 2-2**：改链接址 `-Ttext=0x100000` 并 `make clean` &rarr; 只装 `PT_LOAD` &rarr; 复制后清零 `.bss`。
- **PA 2-3**：`HEX` 在 `NUM` 前 &rarr; 扫完消歧 `DEREF`/`NEG` &rarr; `check_parentheses` 防中途归零 &rarr; 双目取最右、单目取最左 &rarr; 除零设 `*success = false`。
:::

::::
