# 只带教材，怎样快速翻到需要的地方

本地 《计算机系统：基于 x86+Linux 平台》 版权页列出袁春风、朱光辉、余子濠编著，机械工业出版社，2024 年，ISBN 9787111738824。它与课程内容和样卷平台一致。第一章课件 P29 写了开卷。这里按限带教材的条件训练，所有电子资料和学长手册仅用于考前。

<BookIndex />

## 在纸书里练三次定位

电子版有重复分页，同一大节可能出现多份。网站的电子书索引按正文实际出现的小节标题定位。纸书优先认**章号、小节号、图表标题**。用手边书计时，试试能不能在半分钟内翻到一处。

| 题干线索 | 直接翻这里 | 先在纸上写 |
|---|---|---|
| 同样的位串，类型不同 | 2.2.2、2.6.3 | 源宽、源符号、最终宽 |
| 单精度、非规格化、舍入 | 2.3.3、2.6.7 | 阶码有没有全零或全一 |
| cmp、jbe、movzbl | 3.2.2、3.3.1、3.3.4 | 源、目的、比较宽度 |
| 比例变址、SIB | 3.2.3–4 | 位移、基址、下标、比例 |
| 调用前后、栈图 | 4.1.1、4.1.6 | 哪一条刚执行完 |
| 二维数组、联合、对齐 | 4.3.1–4 | 行宽、元素宽、成员偏移 |
| 符号表和段 | 5.2、5.3 | 哪个文件是定义方 |
| E8、rel.data、PIC | 5.4.2、5.5.4 | 圈字段首址，写 S、A、P |
| 位平面、转速 | 6.2.2、6.2.5、6.3.2 | 地址数与数据位分开 |
| Cache | 6.4.2–4、6.4.6 | 组数、块长、路数、策略 |
| TLB、页目录、查表 | 7.2.4、7.3.2、7.5.2 | 两套切分各画一行 |
| 中断、缺页、系统调用 | 8.2.2、8.3.2–3 | 同步性、断点、向量、返回 |
| 文件和设备 | 9.2–9.4、9.5 | 用户态和内核态之间画一条线 |

练习一，索引 4.1.1 的图 4.1，遮住图重画返回地址。练习二，从 7.3.2 找到 TLB 缺失路径，口述一次不缺页的情况。练习三，从 9.2 的封装函数翻到 8.3.3，再回到 9.3 说出内核分层。若某一步翻书很慢，下次专练这一对章节。

## 材料怎样取舍

[查看参考资料与下载（含学长资料与往年卷原件链接） →](/study/library)

- **老师的复习课件** 提供重点顺序。P2–11 看运算与指令，P12–21 看调用和数据布局，P22–28 看链接，P29–45 看 Cache 与地址转换，P46–51 看异常与 I/O。
- **各章理论课** 负责补齐原理和图例。课程作业用于练算，优先做 3.7、4.21、5.11、6.13、7.4、8.4、9.13。这里的作业编号指章末题号。
- **DongYaoZe 的三份材料** 分别用于补推导、核对习题、快速查漏。2023 秋的[学长全解](https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf)和[样卷全解](https://github.com/DongYaoZe/review-textbooks/releases/download/2026-fall-v1.2/14-ics-solutions.pdf)在同一份 PDF 里。两份解答的身份不同，样卷有官方参考答案，2023 秋参考的是空白原卷。
- **haolin 的[提纲](https://github.com/haolin-nju/NJU-Review/blob/master/3-Sophomore%20Autumn/ICS_1.pdf)和[易错点](https://github.com/haolin-nju/NJU-Review/blob/master/3-Sophomore%20Autumn/ICS_2.pdf)** 用于检查类型、单位、有效位、重定位偏移。[手写提纲](https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%B5%84%E6%96%99/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB%E5%A4%8D%E4%B9%A0%E6%8F%90%E7%BA%B2%EF%BC%88%E6%89%8B%E5%86%99%E7%89%88%EF%BC%89.pdf)适合对照 PC 相对寻址图。旧资料中的平台默认值要按当题假设调整。
- **PA 资料** 适合把读地址、ELF 装载和分页理解成动作。原站保留[装载模拟](/lectures/pa-2-2)和[表达式与调试](/lectures/pa-2-3)。理论主线按本地课件第 1–9 章组织，选学目录第 10–12 章没有列为独立考试章。历年卷涉及的性能、局部性、进程并发等已放到对应主题。

## 原卷入口

[官方样卷（含解）](https://github.com/NijikaIjichi/njucs-past-exam/blob/master/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80%E8%AF%95%E5%8D%B7%EF%BC%88%E4%BE%8B%EF%BC%89%E9%99%84%E7%AD%94%E6%A1%88%20.pdf) · [2014 秋](https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2014%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf) · [2015 秋](https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2015%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf) · [2016 秋](https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2016%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf) · [2019 秋（红字答案）](https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2019%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98%E5%8F%8A%E7%AD%94%E6%A1%88.pdf) · [2021 秋（有高亮标记）](https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2021%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf) · [2023 秋（空白）](https://github.com/wsthtk/NJU-CS-Exams/blob/main/%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%B3%BB%E7%BB%9F%E5%9F%BA%E7%A1%80/%E6%9C%9F%E6%9C%AB/ICS-2023%E7%A7%8B-%E6%9C%9F%E6%9C%AB-%E8%AF%95%E9%A2%98.pdf)

以上原卷与学长资料链接指向公开仓库原件；课程教材、理论课件与作业参考答案仅留本机完整版。
