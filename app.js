let balance = 245800;
let isBalanceHidden = false;
let isCardFrozen = false;
let isCardRevealed = false;
let currentChannel = 'momo';
let selectedOperator = { name: 'MTN MoMo', code: 'mtn' };

const photos = {
    david: 'david.jpg',
    amina: 'amina.jpg',
    koffi: 'koffi.jpg',
    marie: 'marie.jpg',
    boa: 'boa.jpg'
};

let transactions = [
    { title: 'Amina S.', sub: "MTN MoMo • Aujourd'hui, 14:32", amount: -25000, img: photos.amina },
    { title: 'Rechargement VIP', sub: "Dépôt • Aujourd'hui, 10:15", amount: 50000, isVip: true },
    { title: 'Koffi T.', sub: 'Moov Money • Hier, 18:15', amount: -12500, img: photos.koffi },
    { title: 'Marie L.', sub: 'Celtiis • Hier, 09:40', amount: -8000, img: photos.marie },
    { title: 'BOA Sarl', sub: 'Virement • 24 Déc.', amount: -150000, img: photos.boa }
];

function applyAvatars() {
    document.querySelectorAll('img').forEach(img => {
        const alt = (img.alt || '').toLowerCase();
        if (alt.includes('david')) img.src = photos.david;
        else if (alt.includes('amina')) img.src = photos.amina;
        else if (alt.includes('koffi')) img.src = photos.koffi;
        else if (alt.includes('marie')) img.src = photos.marie;
        else if (alt.includes('boa')) img.src = photos.boa;
        else img.src = photos.amina;
    });
}

function formatMoney(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
}

function renderBalance() {
    const el = document.getElementById('display-balance');
    el.innerText = isBalanceHidden ? '•••••••• FCFA' : formatMoney(balance);
}

function toggleBalance() {
    isBalanceHidden = !isBalanceHidden;
    renderBalance();
}

function renderTransactions() {
    const homeList = document.getElementById('home-tx-list');
    const fullList = document.getElementById('full-tx-list');
    homeList.innerHTML = '';
    fullList.innerHTML = '';

    transactions.forEach((tx, index) => {
        const isPos = tx.amount > 0;
        const dot = isPos ? '<span class="dot-in">↙</span>' : '<span class="dot-out">↗</span>';
        const sign = isPos ? '+ ' : '- ';
        const leftIcon = tx.isVip
            ? '<div class="tx-vip-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2 19h20v2H2v-2zm2-8l4 3 4-7 4 7 4-3-2 7H6l-2-7z"/></svg></div>'
            : '<img src="' + (tx.img || photos.amina) + '" class="tx-photo">';

        const html = '<div class="tx-item"><div class="tx-l">' + leftIcon + '<div><h4>' + tx.title + '</h4><p>' + tx.sub + '</p></div></div><div class="tx-r"><span>' + sign + formatMoney(Math.abs(tx.amount)) + '</span>' + dot + '</div></div>';
        if (index < 4) homeList.innerHTML += html;
        fullList.innerHTML += html;
    });
}
function toggleFreeze() {
    isCardFrozen = !isCardFrozen;
    document.getElementById('vip-card').classList.toggle('frozen', isCardFrozen);
    document.getElementById('freeze-circle').classList.toggle('active', isCardFrozen);
    document.getElementById('freeze-lbl').innerText = isCardFrozen ? 'Dégeler' : 'Geler';
    showToast(isCardFrozen ? 'Carte VIP gelée' : 'Carte VIP réactivée');
}

function toggleCardDetails() {
    isCardRevealed = !isCardRevealed;
    document.getElementById('card-num').innerText = isCardRevealed ? '5412 8834 9012 8824' : '**** **** **** 8824';
    document.getElementById('card-iban').innerText = isCardRevealed ? 'IBAN: BJ06 1010 0144 3900 2' : 'IBAN: BJ06 •••• •••• 9002';
    document.getElementById('card-cvv').innerText = isCardRevealed ? '• 492' : '';
    document.getElementById('eye-lbl').innerText = isCardRevealed ? 'Masquer' : 'Afficher';
}

function switchTab(viewName, subMode) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.f-item').forEach(n => n.classList.remove('active'));
    document.getElementById('view-' + viewName).classList.add('active');
    const navEl = document.getElementById('nav-' + viewName);
    if (navEl) navEl.classList.add('active');
    if (viewName === 'transfer' && subMode) selectChannel(subMode);
}

function selectChannel(channel) {
    currentChannel = channel;
    document.getElementById('tab-momo').classList.toggle('selected', channel === 'momo');
    document.getElementById('tab-bank').classList.toggle('selected', channel === 'bank');
    document.getElementById('momo-fields').style.display = channel === 'momo' ? 'block' : 'none';
    document.getElementById('bank-fields').style.display = channel === 'bank' ? 'block' : 'none';
}

function selectOperator(el, name, code) {
    document.querySelectorAll('.op-box').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    selectedOperator = { name: name, code: code.toLowerCase() };
}

function setAmount(val) {
    document.getElementById('send-amount').value = val;
    updateSummary();
}

function updateSummary() {
    const amt = parseInt(document.getElementById('send-amount').value) || 0;
    const fees = Math.round(amt * 0.01);
    document.getElementById('sum-amount').innerText = formatMoney(amt);
    document.getElementById('sum-fees').innerText = formatMoney(fees);
    document.getElementById('sum-total').innerText = formatMoney(amt + fees);
}

function executeTransfer() {
    if (isCardFrozen) { showToast('Carte VIP gelée !', true); return; }
    const amt = parseInt(document.getElementById('send-amount').value) || 0;
    const total = amt + Math.round(amt * 0.01);
    const recipient = document.getElementById('recipient-name').value || 'Bénéficiaire';
    if (amt < 500 || total > balance) { showToast('Montant invalide ou solde insuffisant', true); return; }

    balance -= total;
    renderBalance();

    const isMomo = currentChannel === 'momo';
    const destLabel = isMomo ? selectedOperator.name : 'Virement ' + document.getElementById('bank-name').value;

    transactions.unshift({
        title: recipient,
        sub: destLabel + " • À l'instant",
        amount: -total,
        img: isMomo ? photos.amina : photos.boa
    });

    renderTransactions();
    document.getElementById('rec-amount').innerText = formatMoney(amt);
    document.getElementById('rec-name').innerText = recipient;
    document.getElementById('rec-dest').innerText = destLabel;
    document.getElementById('rec-ref').innerText = '#VIP-' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('receipt-modal').classList.add('show');
}

function closeReceipt() {
    document.getElementById('receipt-modal').classList.remove('show');
    switchTab('home');
}

function shareReceipt() {
    showToast('Reçu VIP copié prêt à partager !');
}

function executeReload() {
    const amt = parseInt(document.getElementById('reload-amount').value) || 0;
    if (amt < 1000) { showToast('Minimum 1 000 FCFA', true); return; }
    balance += amt;
    renderBalance();
    transactions.unshift({
        title: 'Rechargement VIP',
        sub: 'Via ' + document.getElementById('reload-source').value + " • À l'instant",
        amount: amt,
        isVip: true
    });
    renderTransactions();
    showToast('✅ +' + formatMoney(amt) + ' ajoutés');
    switchTab('home');
}

function quickSendTo(name, account, channel) {
    document.getElementById('recipient-name').value = name;
    if (channel === 'momo') document.getElementById('momo-phone').value = account;
    else document.getElementById('bank-iban').value = account;
    switchTab('transfer', channel);
}

function showToast(msg, isError) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.className = 'toast show' + (isError ? ' error' : '');
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

applyAvatars();
renderBalance();
renderTransactions();
updateSummary();
