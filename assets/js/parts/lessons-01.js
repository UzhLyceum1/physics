
window.addEventListener('pageshow', () => {
  const link = document.getElementById('recent');
  let last;
  try { last = localStorage.getItem('p3d.lastLesson'); } catch { return; }
  link.hidden = true;
  if (!last || !/^g(?:11f?|10|[789])-p[0-9]{2}(-[bcd])?$/.test(last)) return;
  const [tag, paragraph, variant] = last.split('-');
  const subject = tag === 'g11' ? 'Астрономія' : 'Фізика';
  const number = last === 'g9-p15-d' ? 2 : variant === 'c' ? 3 : variant === 'b' ? 2 : 1;
  link.href = pageFor(tag) + '#' + last;
  link.querySelector('b').textContent = subject + ' · ' + parseInt(tag.slice(1), 10)
    + ' клас · § ' + Number(paragraph.slice(1)) + ' · Дослід ' + number + ' →';
  link.hidden = false;
});
