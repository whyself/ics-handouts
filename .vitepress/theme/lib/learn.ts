import {ref,onMounted,watch} from 'vue'
import course from '../../course.json'
export const modules = course.map(([name,...items])=>({name:String(name),items:items.map(([id,title])=>({id:String(id),title:String(title)}))}))
export const lessons=modules.slice(0,6).flatMap(d=>d.items)
export function saved<T>(key:string,initial:T){
 const value=ref(initial)
 onMounted(()=>{
  try{value.value=JSON.parse(localStorage.getItem('ics:'+key)||'null')??initial}catch{}
  watch(value,()=>{try{localStorage.setItem('ics:'+key,JSON.stringify(value.value))}catch{}},{deep:true})
 })
 return value
}