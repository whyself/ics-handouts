// PA 2-3 真实可运行词法分析、BNF 表达式求值树、与 ELF 符号表模拟引擎

export type TokType =
  | 'NUM' | 'HEX' | 'REG' | 'SYMB'
  | 'EQ' | 'NEQ' | 'AND' | 'OR'
  | '+' | '-' | '*' | '/' | '(' | ')' | '!'
  | 'NEG' | 'DEREF' | 'NOTYPE';

export interface Token {
  type: TokType;
  str: string;
  origType?: TokType;
  disambigNote?: string;
}

export interface LexerStep {
  pos: number;
  remaining: string;
  matched: string;
  ruleName: string;
  pattern: string;
  kept: boolean;
  token?: Token;
}

export interface EvalEnv {
  regs: Record<string, number>;
  syms: Record<string, { addr: number; size: number; type: 'OBJECT' | 'FUNC' }>;
  mem: Record<number, number>;
}

export const DEFAULT_ENV: EvalEnv = {
  regs: {
    eax: 0x00000004,
    ebx: 0x00032000,
    ecx: 0x00000008,
    edx: 0x00032020,
    esp: 0x07ffff00,
    ebp: 0x07ffff20,
    esi: 0x00000000,
    edi: 0x00100000,
    eip: 0x00100105,
  },
  syms: {
    test_data: { addr: 0x00032020, size: 32, type: 'OBJECT' },
    ans: { addr: 0x00032000, size: 28, type: 'OBJECT' },
    main: { addr: 0x00100080, size: 96, type: 'FUNC' },
    start: { addr: 0x00100000, size: 32, type: 'FUNC' },
  },
  mem: {
    0x00032000: 0x00000000,
    0x00032004: 0x00000001,
    0x00032020: 0x0000000a, // test_data[0] = 10
    0x00032024: 0x00000014, // test_data[1] = 20
    0x00032028: 0x0000001e, // test_data[2] = 30
    0x00032060: 0x12345678, // $edx + $eax * 4 + 0x30 等测试读内存
    0x00032070: 0x0000dead, // test_data + 0x50 或 $edx + 0x50
    0x00100080: 0x83e58955,
    0x00100105: 0x000000b8,
  },
};

const RULES: { pattern: RegExp; type: TokType; label: string }[] = [
  { pattern: /^ +/, type: 'NOTYPE', label: '空格串 (丢弃)' },
  { pattern: /^==/, type: 'EQ', label: '相等判断 ==' },
  { pattern: /^!=/, type: 'NEQ', label: '不等判断 !=' },
  { pattern: /^&&/, type: 'AND', label: '逻辑与 &&' },
  { pattern: /^\|\|/, type: 'OR', label: '逻辑或 ||' },
  { pattern: /^0[xX][0-9a-fA-F]+/, type: 'HEX', label: '十六进制整数 (必须在十进制前!)' },
  { pattern: /^[0-9]+/, type: 'NUM', label: '十进制整数' },
  { pattern: /^\$(eax|ebx|ecx|edx|esp|ebp|esi|edi|eip|ax|bx|cx|dx|al|ah|bl|bh|cl|ch|dl|dh)\b/i, type: 'REG', label: 'x86 寄存器' },
  { pattern: /^[a-zA-Z_][a-zA-Z0-9_]*/, type: 'SYMB', label: 'ELF 符号/标识符' },
  { pattern: /^\+/, type: '+', label: '加号 +' },
  { pattern: /^-/, type: '-', label: '减号/负号 -' },
  { pattern: /^\*/, type: '*', label: '乘号/解引用 *' },
  { pattern: /^\//, type: '/', label: '除号 /' },
  { pattern: /^\(/, type: '(', label: '左括号 (' },
  { pattern: /^\)/, type: ')', label: '右括号 )' },
  { pattern: /^!/, type: '!', label: '逻辑非 !' },
];

export function lexExpression(input: string): { ok: boolean; error?: string; steps: LexerStep[]; rawTokens: Token[] } {
  let pos = 0;
  const steps: LexerStep[] = [];
  const rawTokens: Token[] = [];

  while (pos < input.length) {
    const sub = input.slice(pos);
    let matched = false;
    for (const r of RULES) {
      const m = sub.match(r.pattern);
      if (m) {
        const text = m[0];
        if (text.length >= 32 && r.type !== 'NOTYPE') {
          return {
            ok: false,
            error: `Token "${text}" 长度 (${text.length}) 超过 tokens[i].str[32] 缓冲区上限！`,
            steps,
            rawTokens,
          };
        }
        const tok: Token | undefined = r.type === 'NOTYPE' ? undefined : { type: r.type, str: text };
        steps.push({
          pos,
          remaining: sub,
          matched: text,
          ruleName: r.type,
          pattern: r.pattern.source.replace(/^\^/, ''),
          kept: r.type !== 'NOTYPE',
          token: tok,
        });
        if (tok) rawTokens.push(tok);
        pos += text.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      return {
        ok: false,
        error: `在位置 ${pos} 处无法识别字符 "${input[pos]}" (no match in rules[])`,
        steps,
        rawTokens,
      };
    }
  }
  return { ok: true, steps, rawTokens };
}

const CERTAIN_PREV_OPERATORS = new Set<TokType>([
  '(', '+', '-', '*', '/', 'EQ', 'NEQ', 'AND', 'OR', '!', 'NEG', 'DEREF',
]);

export function disambiguateTokens(raw: Token[]): Token[] {
  const out = raw.map(t => ({ ...t }));
  for (let i = 0; i < out.length; i++) {
    const cur = out[i];
    const prev = i > 0 ? out[i - 1] : null;
    const afterOpOrStart = i === 0 || (prev !== null && CERTAIN_PREV_OPERATORS.has(prev.type));
    if (cur.type === '*' && afterOpOrStart) {
      cur.origType = '*';
      cur.type = 'DEREF';
      cur.disambigNote = i === 0
        ? '位于表达式开头，不能作二目乘法 -> 判定为 DEREF (指针解引用)'
        : `前驱 token 为 "${prev?.str}" (${prev?.type})，而非操作数或 ")" -> 判定为 DEREF`;
    } else if (cur.type === '-' && afterOpOrStart) {
      cur.origType = '-';
      cur.type = 'NEG';
      cur.disambigNote = i === 0
        ? '位于表达式开头，不能作二目减法 -> 判定为 NEG (单目取负)'
        : `前驱 token 为 "${prev?.str}" (${prev?.type})，而非操作数或 ")" -> 判定为 NEG`;
    }
  }
  return out;
}

export interface EvalNode {
  id: number;
  p: number;
  q: number;
  exprText: string;
  ruleApplied: string;
  parenCheck?: string;
  dominantIdx?: number;
  dominantSym?: string;
  value?: number;
  error?: string;
  children: EvalNode[];
}

export type ParensResult = 'strip' | 'no_outer' | 'invalid';

export function checkParenthesesDetailed(tokens: Token[], p: number, q: number): { status: ParensResult; reason: string } {
  // 先验证整段括号是否平衡
  let depth = 0;
  let dippedZeroBeforeEnd = false;
  for (let i = p; i <= q; i++) {
    if (tokens[i].type === '(') depth++;
    else if (tokens[i].type === ')') {
      depth--;
      if (depth < 0) {
        return { status: 'invalid', reason: `索引 ${i} 出现多余的右括号 ")" (括号不匹配)` };
      }
      if (depth === 0 && i < q) dippedZeroBeforeEnd = true;
    }
  }
  if (depth !== 0) {
    return { status: 'invalid', reason: '左括号多于右括号，括号未闭合' };
  }
  if (tokens[p].type === '(' && tokens[q].type === ')') {
    if (dippedZeroBeforeEnd) {
      return {
        status: 'no_outer',
        reason: 'Trap 触发! 首尾虽分别是 "(" 和 ")"，但中间扫描时栈深度归 0 (形如 (4+3)*(2-1)) -> 返回 false，不可剥括号！',
      };
    }
    return {
      status: 'strip',
      reason: '最外层是一整对匹配括号 <expr> ::= "(" <expr> ")" -> 返回 true，剥去首尾括号继续求 eval(p+1, q-1)',
    };
  }
  return { status: 'no_outer', reason: '首尾不是成对大括号 -> 返回 false，在括号外寻找 dominant operator' };
}

function getPrecedence(t: TokType): number {
  switch (t) {
    case 'OR': return 1;
    case 'AND': return 2;
    case 'EQ':
    case 'NEQ': return 3;
    case '+':
    case '-': return 4;
    case '*':
    case '/': return 5;
    case 'NEG':
    case 'DEREF':
    case '!': return 6;
    default: return 99;
  }
}

function isUnary(t: TokType): boolean {
  return t === 'NEG' || t === 'DEREF' || t === '!';
}

function isOperator(t: TokType): boolean {
  return getPrecedence(t) < 99;
}

export function buildEvalTree(tokens: Token[], env: EvalEnv): { ok: boolean; root?: EvalNode; error?: string } {
  if (tokens.length === 0) return { ok: false, error: '空表达式' };
  let nextId = 1;

  function evalRange(p: number, q: number): EvalNode {
    const id = nextId++;
    const exprText = tokens.slice(p, q + 1).map(t => t.str).join(' ');

    if (p > q) {
      return { id, p, q, exprText: '(空)', ruleApplied: 'BAD EXPRESSION', error: `p (${p}) > q (${q})，缺少操作数`, children: [] };
    }

    if (p === q) {
      const tok = tokens[p];
      if (tok.type === 'NUM') {
        const v = (parseInt(tok.str, 10) >>> 0);
        return { id, p, q, exprText, ruleApplied: `<number> "${tok.str}" -> ${v}`, value: v, children: [] };
      }
      if (tok.type === 'HEX') {
        const v = (parseInt(tok.str, 16) >>> 0);
        return { id, p, q, exprText, ruleApplied: `<hex> "${tok.str}" -> 0x${v.toString(16)} (${v})`, value: v, children: [] };
      }
      if (tok.type === 'REG') {
        const rname = tok.str.slice(1).toLowerCase();
        const v = (env.regs[rname] ?? 0) >>> 0;
        return { id, p, q, exprText, ruleApplied: `<reg> ${tok.str} -> 0x${v.toString(16)}`, value: v, children: [] };
      }
      if (tok.type === 'SYMB') {
        const sym = env.syms[tok.str];
        if (!sym) {
          return { id, p, q, exprText, ruleApplied: `<symbol> "${tok.str}" 未定义`, error: `在 .symtab 中找不到符号 "${tok.str}"`, children: [] };
        }
        return { id, p, q, exprText, ruleApplied: `<symbol> "${tok.str}" -> st_value = 0x${sym.addr.toString(16).padStart(8, '0')}`, value: sym.addr >>> 0, children: [] };
      }
      return { id, p, q, exprText, ruleApplied: '非法单 Token', error: `"${tok.str}" 不能单独作为有效 <expr>`, children: [] };
    }

    const pCheck = checkParenthesesDetailed(tokens, p, q);
    if (pCheck.status === 'invalid') {
      return { id, p, q, exprText, ruleApplied: '括号匹配失败', parenCheck: pCheck.reason, error: pCheck.reason, children: [] };
    }
    if (pCheck.status === 'strip') {
      const inner = evalRange(p + 1, q - 1);
      return {
        id,
        p,
        q,
        exprText,
        ruleApplied: '<expr> ::= "(" <expr> ")"',
        parenCheck: pCheck.reason,
        value: inner.value,
        error: inner.error,
        children: [inner],
      };
    }

    // 寻找 dominant operator (仅检查括号深度 == 0 处的运算符)
    let depth = 0;
    let opIdx = -1;
    let minPrec = 999;
    for (let i = p; i <= q; i++) {
      const tt = tokens[i].type;
      if (tt === '(') depth++;
      else if (tt === ')') depth--;
      else if (depth === 0 && isOperator(tt)) {
        const prec = getPrecedence(tt);
        // 双目运算左结合 (<= 更新到更靠右)；单目运算右结合 (< 才更新，同级保留更靠左的)
        if (isUnary(tt)) {
          if (prec < minPrec) {
            minPrec = prec;
            opIdx = i;
          }
        } else {
          if (prec <= minPrec) {
            minPrec = prec;
            opIdx = i;
          }
        }
      }
    }

    if (opIdx === -1) {
      return { id, p, q, exprText, ruleApplied: '缺少主运算符', parenCheck: pCheck.reason, error: '括号外找不到任何合法运算符（是否缺少运算符，如 2(3)？）', children: [] };
    }

    const opTok = tokens[opIdx];
    if (isUnary(opTok.type)) {
      if (opIdx !== p) {
        return { id, p, q, exprText, ruleApplied: '单目运算符位置有误', parenCheck: pCheck.reason, error: `单目运算符 "${opTok.str}" 左侧仍有未解析符号`, children: [] };
      }
      const right = evalRange(opIdx + 1, q);
      if (right.error !== undefined || right.value === undefined) {
        return { id, p, q, exprText, ruleApplied: `<expr> ::= ${opTok.type} <expr>`, parenCheck: pCheck.reason, dominantIdx: opIdx, dominantSym: opTok.type, error: right.error, children: [right] };
      }
      let val = 0;
      let note = '';
      if (opTok.type === 'NEG') {
        val = ((-right.value) >>> 0);
        note = `<expr> ::= NEG <expr>  (-0x${right.value.toString(16)} -> 0x${val.toString(16)})`;
      } else if (opTok.type === '!') {
        val = right.value === 0 ? 1 : 0;
        note = `<expr> ::= "!" <expr>  (!${right.value} -> ${val})`;
      } else {
        const alignedAddr = right.value >>> 0;
        if (env.mem[alignedAddr] !== undefined) {
          val = env.mem[alignedAddr] >>> 0;
          note = `<expr> ::= DEREF <expr>  (paddr_read(0x${alignedAddr.toString(16)}, 4) -> 0x${val.toString(16)})`;
        } else {
          val = 0xdeadbeef >>> 0;
          note = `<expr> ::= DEREF <expr>  (演示地址 0x${alignedAddr.toString(16)} 暂未在预设映射中，按 0xdeadbeef 示意)`;
        }
      }
      return { id, p, q, exprText, ruleApplied: note, parenCheck: pCheck.reason, dominantIdx: opIdx, dominantSym: opTok.type, value: val, children: [right] };
    }

    const left = evalRange(p, opIdx - 1);
    const right = evalRange(opIdx + 1, q);
    if (left.error !== undefined || left.value === undefined) {
      return { id, p, q, exprText, ruleApplied: `<expr> ::= <expr> ${opTok.str} <expr>`, parenCheck: pCheck.reason, dominantIdx: opIdx, dominantSym: opTok.str, error: left.error, children: [left, right] };
    }
    if (right.error !== undefined || right.value === undefined) {
      return { id, p, q, exprText, ruleApplied: `<expr> ::= <expr> ${opTok.str} <expr>`, parenCheck: pCheck.reason, dominantIdx: opIdx, dominantSym: opTok.str, error: right.error, children: [left, right] };
    }

    const lv = left.value >>> 0;
    const rv = right.value >>> 0;
    let val = 0;
    let err: string | undefined;
    switch (opTok.type) {
      case '+': val = (lv + rv) >>> 0; break;
      case '-': val = (lv - rv) >>> 0; break;
      case '*': val = Math.imul(lv, rv) >>> 0; break;
      case '/':
        if (rv === 0) err = '除数为 0 (Division by zero)，必须设置 *success = false！';
        else val = Math.floor(lv / rv) >>> 0;
        break;
      case 'EQ': val = lv === rv ? 1 : 0; break;
      case 'NEQ': val = lv !== rv ? 1 : 0; break;
      case 'AND': val = (lv !== 0 && rv !== 0) ? 1 : 0; break;
      case 'OR': val = (lv !== 0 || rv !== 0) ? 1 : 0; break;
    }
    return {
      id,
      p,
      q,
      exprText,
      ruleApplied: `<expr> ::= <expr> ${opTok.str} <expr>  (主运算符索引 ${opIdx})`,
      parenCheck: pCheck.reason,
      dominantIdx: opIdx,
      dominantSym: opTok.str,
      value: err ? undefined : val,
      error: err,
      children: [left, right],
    };
  }

  const root = evalRange(0, tokens.length - 1);
  return { ok: root.error === undefined, root, error: root.error };
}

// 课件 P71-72 真实 add 用例 .shdr / .symtab / .strtab 查表数据
export const ELF_ADD_SECTIONS = [
  { nr: 0, name: '(null)', sh_name: '0x00', type: 'NULL', off: '0x000000', size: '0x000000', role: '空节' },
  { nr: 1, name: '.text', sh_name: '0x1b', type: 'PROGBITS', off: '0x001000', size: '0x000185', role: '代码节' },
  { nr: 12, name: '.symtab', sh_name: '0x61', type: 'SYMTAB', off: '0x0044cc', size: '0x000190', role: '符号表 (25 项 * 16B, sh_link=13)' },
  { nr: 13, name: '.strtab', sh_name: '0x69', type: 'STRTAB', off: '0x00465c', size: '0x000078', role: '符号名字符串池' },
  { nr: 14, name: '.shstrtab', sh_name: '0x11', type: 'STRTAB', off: '0x0046d4', size: '0x000090', role: '节名字符串池 (e_shstrndx = 14)' },
];

export interface SymRow {
  idx: number;
  name: string;
  st_name: number; // 在 .strtab 内的偏移
  st_value: number;
  st_size: number;
  infoType: 'STT_NOTYPE' | 'STT_OBJECT' | 'STT_FUNC' | 'STT_FILE';
  strtabAbs: number;
  note: string;
}

// 真实对照 P72 hexdump -C add 的偏移：0x465c 起
// 0x465c: "add.c\0" (0x01..), 0x46b0+4=0x46b4:"main\0" (0x58), 0x46b9:"ans\0" (0x5d), 0x46c9:"test_data\0" (0x6d)
export const ELF_ADD_SYMS: SymRow[] = [
  { idx: 18, name: 'add.c', st_name: 0x01, st_value: 0x00000000, st_size: 0, infoType: 'STT_FILE', strtabAbs: 0x465d, note: '0x465c 为首字节 \\0（空符号名），+0x01 = 0x465d -> "add.c\\0"（STT_FILE 应忽略）' },
  { idx: 21, name: 'main', st_name: 0x59, st_value: 0x00030040, st_size: 84, infoType: 'STT_FUNC', strtabAbs: 0x46b5, note: '0x465c + 0x59 = 0x46b5 -> "main\\0"；st_info 低4位为 STT_FUNC (2)' },
  { idx: 22, name: 'ans', st_name: 0x5e, st_value: 0x00032000, st_size: 28, infoType: 'STT_OBJECT', strtabAbs: 0x46ba, note: '0x465c + 0x5e = 0x46ba -> "ans\\0"；全局已初始化数组 STT_OBJECT (1)' },
  { idx: 24, name: 'test_data', st_name: 0x6e, st_value: 0x00032020, st_size: 32, infoType: 'STT_OBJECT', strtabAbs: 0x46ca, note: '对照课件 P72 hexdump：0x465c + 0x6e = 0x46ca -> "test_data\\0"（注：课件图示 st_name 写为 0x6d，对应不同次编译差 1 字节）' },
];

export const STRTAB_HEX_LINES = [
  { addr: '00004650', bytes: ['20','20','03','00','20','00','00','00','11','00','04','00','00','61','64','64'], ascii: '.. ..... ....add', strStart: 12 },
  { addr: '00004660', bytes: ['2e','63','00','5f','47','4c','4f','42','41','4c','5f','4f','46','46','53','45'], ascii: '.c._GLOBAL_OFFSE' },
  { addr: '00004670', bytes: ['54','5f','54','41','42','4c','45','5f','00','5f','5f','78','38','36','2e','67'], ascii: 'T_TABLE_.__x86.g' },
  { addr: '00004680', bytes: ['65','74','5f','70','63','5f','74','68','75','6e','6b','2e','61','78','00','61'], ascii: 'et_pc_thunk.ax.a' },
  { addr: '00004690', bytes: ['64','64','00','5f','5f','78','38','36','2e','67','65','74','5f','70','63','5f'], ascii: 'dd.__x86.get_pc_' },
  { addr: '000046a0', bytes: ['74','68','75','6e','6b','2e','62','78','00','5f','5f','62','73','73','5f','73'], ascii: 'thunk.bx.__bss_s' },
  { addr: '000046b0', bytes: ['74','61','72','74','00','6d','61','69','6e','00','61','6e','73','00','5f','65'], ascii: 'tart.main.ans._e' },
  { addr: '000046c0', bytes: ['64','61','74','61','00','5f','65','6e','64','00','74','65','73','74','5f','64'], ascii: 'data._end.test_d' },
  { addr: '000046d0', bytes: ['61','74','61','00','00','2e','73','79','6d','74','61','62','00','2e','73','74'], ascii: 'ata...symtab..st' },
];
