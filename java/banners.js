/* School Air Alert: the timetable switches between English and Hindi, as the product does. Words are from its site. */
{
  const HI = ['बच्चों को अंदर रखें', 'बहुत खराब', 'प्रार्थना सभा', 'अंदर', 'खेल / PT', 'अंदर', 'आधी छुट्टी', 'अंदर', 'छुट्टी', 'बाहर, कम समय']
  const words = $$('.day b, .day i'), EN = words.map(w => w.textContent)
  let hindi = false, seen = false
  new IntersectionObserver(([e]) => { seen = e.isIntersecting }).observe($('.day'))
  if (!calm) setInterval(async () => {
    if (!seen || document.hidden) return
    await Motion.animate(words, { opacity: 0, y: -5 }, { duration: .18, delay: Motion.stagger(.025) })
    hindi = !hindi
    words.forEach((w, i) => { w.textContent = (hindi ? HI : EN)[i]; w.lang = hindi ? 'hi' : 'en' })
    Motion.animate(words, { opacity: [0, 1], y: [5, 0] }, { duration: .25, delay: Motion.stagger(.025) })
  }, 4500)
}

/* AirCast: the two error curves draw themselves when the card comes into view, and again on hover. */
if (!calm) {
  const draw = () => {
    Motion.animate('.line', { pathLength: [0, 1] }, { duration: 1.3, ease: 'easeInOut' })
    Motion.animate('.gap', { opacity: [0, .13] }, { duration: .5, delay: 1 })
    Motion.animate('.dot, .chart .name', { opacity: [0, 1] }, { duration: .3, delay: 1.2 })
  }
  Motion.inView('.chart', () => { draw() })
  $('.chart').closest('article').addEventListener('pointerenter', draw)
}
