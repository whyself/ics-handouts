import course from './course.json'

const groups = course.map(([text,...items])=>({text,items:items.map(([id,title])=>({text:title,link:'/study/'+id}))}))
import { defineConfig } from 'vitepress'
import container from 'markdown-it-container'

// 提示框类型 → 默认标签
const BOXES: Record<string, string> = { def: '定义', prin: '原则', ex: '示例', warn: '注意', exam: '核心' }

// 解析容器标题：`::: def [自定义标签] 标题文字 @P58–60`
function parseTitle(info: string, md: any) {
  let s = info.trim(), tag = '', page = ''
  const mt = s.match(/^\[([^\]]+)\]\s*/)
  if (mt) { tag = mt[1]; s = s.slice(mt[0].length) }
  const mp = s.match(/\s*@(P\S+)$/)
  if (mp) { page = mp[1]; s = s.slice(0, mp.index) }
  return { tag, title: s ? md.renderInline(s) : '', page: page ? `<span class="src">${page}</span>` : '' }
}

export default defineConfig({
  lang: 'zh-CN',
  title: 'ICS · 计算机系统基础',
  description: '南京大学 · 计算机系统基础 期末交互讲义',
  base: '/ics-handouts/',


  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/ics-handouts/favicon.svg?v=2' }]],
  cleanUrls: true,
  srcExclude: ['README.md'],
  lastUpdated: true,
  markdown: {
    math: true,
    config(md) {
      for (const [name, label] of Object.entries(BOXES)) {
        md.use(container, name, {
          render(tokens: any[], idx: number) {
            const t = tokens[idx]
            if (t.nesting !== 1) return '</div>\n'
            const { tag, title, page } = parseTitle(t.info.trim().slice(name.length), md)
            return `<div class="box ${name}"><div class="box-h"><span class="tag">${tag || label}</span><span>${title}</span>${page}</div>\n`
          }
        })
      }
      // 先想再看：标题是问题，正文是答案
      md.use(container, 'qa', {
        render(tokens: any[], idx: number) {
          const t = tokens[idx]
          if (t.nesting !== 1) return '</QaCard>\n'
          const { title, page } = parseTitle(t.info.trim().slice(2), md)
          return `<QaCard><template #q>${title}${page}</template>\n`
        }
      })
      md.use(container, 'tldr', { render: (tk: any[], i: number) => tk[i].nesting === 1 ? '<div class="tldr">\n' : '</div>\n' })
      md.use(container, 'recap', { render: (tk: any[], i: number) => tk[i].nesting === 1 ? '<div class="recap">\n' : '</div>\n' })
      md.use(container, 'skip-sec', { render: (tk: any[], i: number) => tk[i].nesting === 1 ? '<div class="skip-sec">\n' : '</div>\n' })
      md.use(container, 'card', {
        render(tokens: any[], idx: number) {
          const t = tokens[idx]
          if (t.nesting !== 1) return '</div>\n'
          const { title } = parseTitle(t.info.trim().slice(4), md)
          return `<div class="card"><b>${title}</b>\n`
        }
      })
      // 短行内代码（含空格且 <= 26 字符，如 `SUB dst, src`、`movl %eax, %edx`）整体不折断
      const defaultCodeInline = md.renderer.rules.code_inline!
      md.renderer.rules.code_inline = (tokens: any[], idx: number, options: any, env: any, self: any) => {
        const token = tokens[idx]
        if (token.content.includes(' ') && token.content.length <= 26) {
          token.attrJoin('class', 'nw')
        }
        return defaultCodeInline(tokens, idx, options, env, self)
      }
    }
  },
  themeConfig: {
    nav: [
      { text:'讲义首页', link:'/' },{text:'录音划重点',link:'/study/audio-review'},{text:'考点地图',link:'/study/map'},
      { text:'真题',items:groups[5].items },{text:'纸书页码',link:'/study/book'},
      { text:'错题本',link:'/study/check' },{text:'参考资料',link:'/study/library'}
    ],
    sidebar: [...groups, { text:'附录 · 原 PA 讲义',collapsed:true,items:[
      {text:'装载过程',link:'/lectures/pa-2-2'},{text:'调试与求值',link:'/lectures/pa-2-3'},{text:'实验速查',link:'/lectures/checklist'}
    ]}, {text:'参考资料',items:[{text:'教材、课件与学长资料',link:'/study/library'}]}],
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最后更新' },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色',
    darkModeSwitchTitle: '切换到深色',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索讲义', buttonAriaLabel: '搜索讲义' },
          modal: { noResultsText: '没有找到结果', resetButtonTitle: '清除', footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' } }
        }
      }
    }
  }
})
