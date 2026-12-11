const students = [];
let nextId = 1;

const f = document.getElementById('form');
const n = document.getElementById('name');
const e = document.getElementById('email');
const m = document.getElementById('marks');
const s = document.getElementById('search');
const h = document.getElementById('high');
const l = document.getElementById('list');
const msg = document.querySelector('#msg');

function showMsg(a, b) {
  msg.textContent = a;
  msg.className = b ? 'msg ok' : 'msg';
}

function addStudent(a, b, c) {
  const x = a.trim();
  const y = b.trim();
  const z = Number(c);

  if (!x || !y || c === '') {
    showMsg('Please fill in all three fields.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(y)) {
    showMsg('Please enter a valid email address.');
    return;
  }
  if (!Number.isFinite(z) || z < 0 || z > 100) {
    showMsg('Marks must be a number from 0 to 100.');
    return;
  }

  students.push({ id: nextId++, name: x, email: y, marks: z });
  f.reset();
  showMsg('Student added.', true);
  render();
  n.focus();
}

function render() {
  const q = s.value.trim().toLowerCase();
  const a = students.filter(x => x.name.toLowerCase().includes(q) && (!h.checked || x.marks > 75));
  l.innerHTML = '';
  document.getElementById('empty').hidden = a.length > 0;

  a.forEach(x => {
    const row = document.createElement('article');
    row.className = 'row';
    const name = document.createElement('strong');
    name.textContent = x.name;
    const email = document.createElement('span');
    email.textContent = x.email;
    const marks = document.createElement('span');
    marks.className = 'score';
    marks.textContent = `${x.marks} marks`;
    const del = document.createElement('button');
    del.type = 'button';
    del.dataset.id = x.id;
    del.textContent = 'Delete';
    del.setAttribute('aria-label', `Delete ${x.name}`);
    row.append(name, email, marks, del);
    l.append(row);
  });

  document.getElementById('total').textContent = students.length;
  const avg = students.length ? students.reduce((a, x) => a + x.marks, 0) / students.length : 0;
  document.getElementById('avg').textContent = avg.toFixed(1);
  const max = students.length ? students.reduce((a, x) => Math.max(a, x.marks), -Infinity) : -1;
  const top = students.find(x => x.marks === max);
  document.getElementById('top').textContent = top ? `${top.name} · ${top.marks}` : '—';
}

f.addEventListener('submit', a => {
  a.preventDefault();
  addStudent(n.value, e.value, m.value);
});

s.addEventListener('input', render);
h.addEventListener('change', render);

l.addEventListener('click', a => {
  const id = Number(a.target.dataset.id);
  if (!id) return;
  const i = students.findIndex(x => x.id === id);
  if (i !== -1) {
    students.splice(i, 1);
    showMsg('Student deleted.', true);
    render();
  }
});

render();
