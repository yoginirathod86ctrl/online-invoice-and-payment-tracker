const $ = s => document.querySelector(s);
const money = n => '₹' + n.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const day = (offset = 0) => { const d = new Date(Date.now() + offset * 864e5); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const round = n => Math.round(n * 100) / 100;
const total = v => round(v.items.reduce((s, i) => s + i.qty * i.price, 0) * (1 + v.tax / 100));
const paid = v => round(v.payments.reduce((s, p) => s + p.amount, 0));
const balance = v => round(total(v) - paid(v));
const status = v => balance(v) <= 0 ? 'Paid' : v.due < day() ? 'Overdue' : paid(v) > 0 ? 'Partial' : 'Unpaid';

const sample = (no, client, price, due, amount) => ({no, client, email: '', date: day(-20), due: day(due), tax: 18,
  items: [{name: 'Web design service', qty: 1, price}], payments: amount ? [{amount, method: 'UPI', date: day(-5)}] : []});
let data;
try { data = JSON.parse(localStorage.getItem('invoices')); } catch (e) {}
data = data || [sample(1001, 'Asha Traders', 10000, 10, 11800), sample(1002, 'Kiran Stores', 8000, 5, 3000), sample(1003, 'Metro Cafe', 5000, -3, 0)];
let filter = 'All', editing = null, payingNo = null;

function save(message) {
  try { localStorage.setItem('invoices', JSON.stringify(data)); } catch (e) { message = 'Could not save in this browser'; }
  render();
  if (message) toast(message);
}
function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('show');
  setTimeout(() => $('#toast').classList.remove('show'), 2200);
}
function render() {
  const sum = list => list.reduce((s, n) => s + n, 0);
  const billed = sum(data.map(total)), got = sum(data.map(paid));
  $('#billed').textContent = money(billed);
  $('#received').textContent = money(got);
  $('#pending').textContent = money(billed - got);
  $('#overdue').textContent = money(sum(data.filter(v => status(v) === 'Overdue').map(balance)));
  const rate = billed ? Math.round(got / billed * 100) : 0;
  $('#bar').style.width = rate + '%';
  $('#rate').textContent = rate + '% of billed amount collected';
  $('#filters').innerHTML = ['All', 'Paid', 'Partial', 'Unpaid', 'Overdue']
    .map(f => `<button class="${f === filter ? '' : 'ghost'}" data-filter="${f}">${f}</button>`).join('');
  const q = $('#search').value.toLowerCase();
  const list = data.filter(v => (filter === 'All' || status(v) === filter) && `inv-${v.no} ${v.client}`.toLowerCase().includes(q));
  $('#rows').innerHTML = list.map(v => `<tr><td>INV-${v.no}</td><td>${esc(v.client)}</td><td>${v.due}</td>
    <td>${money(total(v))}</td><td>${money(balance(v))}</td><td><span class="stamp ${status(v)}">${status(v)}</span></td>
    <td data-no="${v.no}"><button data-act="view">View</button>${balance(v) > 0 ? '<button data-act="pay">Pay</button>' : ''}<button class="ghost" data-act="edit">Edit</button><button class="ghost" data-act="del">Delete</button></td></tr>`).join('')
    || '<tr><td colspan="7">No invoices found. Click "New invoice" or change the filter.</td></tr>';
}

function addItem(i = {name: '', qty: 1, price: ''}) {
  const row = document.createElement('div');
  row.className = 'item';
  row.innerHTML = `<input placeholder="Item" value="${esc(i.name)}" required><input type="number" min="1" value="${i.qty}" aria-label="Quantity" required><input type="number" min="0" step="0.01" placeholder="Price" value="${i.price}" required><button type="button" class="ghost" aria-label="Remove item">×</button>`;
  row.querySelector('button').onclick = () => { if ($('#items').children.length > 1) row.remove(); preview(); };
  $('#items').append(row);
}
const readItems = () => [...$('#items').children].map(r => {
  const [name, qty, price] = r.querySelectorAll('input');
  return {name: name.value.trim(), qty: +qty.value, price: +price.value};
});
const preview = () => $('#formTotal').textContent = money(total({items: readItems(), tax: +$('#form').tax.value}));

function openForm(v) {
  const f = $('#form');
  f.reset(); $('#items').innerHTML = '';
  editing = v || null;
  $('#formTitle').textContent = v ? `Edit INV-${v.no}` : 'New invoice';
  ['client', 'email', 'date', 'due', 'tax'].forEach(k => { if (v) f[k].value = v[k]; });
  if (!v) { f.date.value = day(); f.due.value = day(15); }
  v ? v.items.forEach(addItem) : addItem();
  preview();
  $('#formBox').showModal();
}
$('#form').onsubmit = e => {
  e.preventDefault();
  const f = e.target;
  const inv = {no: editing ? editing.no : Math.max(1000, ...data.map(v => v.no)) + 1,
    client: f.client.value.trim(), email: f.email.value, date: f.date.value, due: f.due.value,
    tax: +f.tax.value, items: readItems(), payments: editing ? editing.payments : []};
  if (inv.due < inv.date) return alert('Due date cannot be before the invoice date.');
  if (total(inv) < paid(inv)) return alert('Total cannot be less than the amount already paid.');
  editing ? data[data.indexOf(editing)] = inv : data.unshift(inv);
  $('#formBox').close();
  save('Invoice saved');
};
$('#payForm').onsubmit = e => {
  e.preventDefault();
  const f = e.target, v = data.find(x => x.no === payingNo);
  v.payments.push({amount: +f.amount.value, method: f.method.value, date: f.date.value});
  $('#payBox').close();
  save('Payment recorded');
};
function view(v) {
  $('#sheet').innerHTML = `<h2>Invoice INV-${v.no}</h2><p><b>${esc(v.client)}</b> ${esc(v.email)}<br>Date: ${v.date} | Due: ${v.due}</p>
    <table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>${v.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.qty * i.price)}</td></tr>`).join('')}</table>
    <p class="total">Tax: ${v.tax}%<br>Total: <b>${money(total(v))}</b><br>Paid: ${money(paid(v))}<br>Balance: <b>${money(balance(v))}</b></p>
    <span class="stamp ${status(v)}">${status(v)}</span><h3>Payment history</h3>
    ${v.payments.map(p => `<p>${p.date}: ${money(p.amount)} by ${p.method}</p>`).join('') || '<p>No payments yet.</p>'}`;
  $('#viewBox').showModal();
}

$('#rows').onclick = e => {
  const act = e.target.dataset.act;
  if (!act) return;
  const v = data.find(x => x.no === +e.target.parentElement.dataset.no);
  if (act === 'view') view(v);
  if (act === 'edit') openForm(v);
  if (act === 'del' && confirm(`Delete INV-${v.no}?`)) { data = data.filter(x => x !== v); save('Invoice deleted'); }
  if (act === 'pay') {
    const f = $('#payForm');
    f.reset(); payingNo = v.no;
    f.amount.max = f.amount.value = balance(v);
    f.date.value = day();
    $('#payInfo').textContent = `INV-${v.no}, ${v.client}. Balance ${money(balance(v))}`;
    $('#payBox').showModal();
  }
};
$('#exportBtn').onclick = () => {
  const rows = [['Invoice', 'Client', 'Date', 'Due', 'Total', 'Paid', 'Balance', 'Status'],
    ...data.map(v => ['INV-' + v.no, v.client, v.date, v.due, total(v), paid(v), balance(v), status(v)])];
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv'}));
  a.download = 'invoices.csv';
  a.click();
};
$('#newBtn').onclick = () => openForm();
$('#addItem').onclick = () => { addItem(); preview(); };
$('#form').oninput = preview;
$('#search').oninput = render;
$('#filters').onclick = e => { if (e.target.dataset.filter) { filter = e.target.dataset.filter; render(); } };
document.querySelectorAll('.close').forEach(b => b.onclick = () => b.closest('dialog').close());
render();
