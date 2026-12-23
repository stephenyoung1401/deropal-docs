const nav = document.querySelector('#directory')
const toggle = document.querySelector('#toggle')
function menu(open) {
  nav.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',String(open))
}
toggle.onclick = () => menu(!nav.classList.contains('open'))
const active = nav.querySelector('[aria-current]')
if(active) nav.scrollTop = Math.max(0,active.getBoundingClientRect().top - innerHeight/2)
const search = document.querySelector('#search')
const input = search.querySelector('input')
const results = document.querySelector('#results')
const matches = results.querySelector('.matches')
const normalize = s => s.toLowerCase().replace(/[\s-]/g,'')
function find() {
  const q = normalize(input.value)
  results.hidden = !q
  matches.replaceChildren()
  if(!q) return
  const hits = window.handbookIndex.map(([url,title,group,copy])=>{
    const score = normalize(title).includes(q) ? 3 : normalize(group).includes(q) ? 2 : normalize(copy).includes(q) ? 1 : 0
    return {url,title,group,score}
  }).filter(row=>row.score).sort((a,b)=>b.score-a.score)
  results.querySelector('[role=status]').textContent = document.documentElement.lang==='en'
    ? (hits.length ? hits.length+' matching sections' : 'No results. Try a different model or keyword.')
    : hits.length ? '匹配 '+hits.length+' 个章节' : '未找到资料，请更换型号或关键词'
  for (const {url,title,group} of hits) {
    const a = document.createElement('a')
    a.href = document.body.dataset.root+url
    const label = document.createElement('small')
    label.textContent = group
    a.append(label,title)
    matches.append(a)
  }
  results.scrollTop=0
}
if (window.handbookIndex) search.hidden = false
input.oninput = find
input.onfocus = ()=>{menu(false);find()}
input.onkeydown = event=>{
  const first = matches.querySelector('a')
  if(!results.hidden && first && event.key==='Enter') first.click()
  if(!results.hidden && first && event.key==='ArrowDown') {event.preventDefault();first.focus()}
}
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){results.hidden=true;menu(false);input.blur()}
  if(event.key==='/' && event.target!==input && !event.metaKey && !event.ctrlKey){event.preventDefault();input.focus()}
})
document.addEventListener('click',event=>{
  if(!nav.contains(event.target) && event.target!==toggle) menu(false)
  if(!search.contains(event.target)) results.hidden=true
})
