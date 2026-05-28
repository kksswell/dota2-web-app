// Инициализация Telegram WebApp API

const tg = window.Telegram.WebApp;

tg.expand();



let currentTab = 'boost';



// Элементы UI

const currentMmrInput = document.getElementById('currentMmr');

const targetMmrInput = document.getElementById('targetMmr');

const currentMmrSlider = document.getElementById('currentMmrSlider');

const targetMmrSlider = document.getElementById('targetMmrSlider');

const gamesCountInput = document.getElementById('gamesCount');

const gamesSlider = document.getElementById('gamesSlider');

const etaText = document.getElementById('etaText');

const priceText = document.getElementById('totalPrice');

const checkoutBtn = document.getElementById('checkoutBtn');



const optDuo = document.getElementById('optDuo');

const optDoubleRating = document.getElementById('optDoubleRating');

const optPriority = document.getElementById('optPriority');

const optHeroes = document.getElementById('optHeroes');

const optOffline = document.getElementById('optOffline');

const promoInput = document.getElementById('promoInput');

const promoInfo = document.getElementById('promoInfo');



const PROMO_CODES = { 'DOTA2026': 0.10, 'BOOST30': 0.30 };



// Функция переключения вкладок с принудительным сбросом данных

function switchTab(tabName) {

    currentTab = tabName;

   

    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    event.currentTarget.classList.add('active');



    // --- ПРИНУДИТЕЛЬНЫЙ СБРОС ---

    if (tabName === 'boost') {

        gamesCountInput.value = '1';

        if (gamesSlider) gamesSlider.value = 1;

        document.getElementById('mmrBlock').style.display = 'flex';

        document.getElementById('gamesBlock').style.display = 'none';

    } else {

        currentMmrInput.value = '';

        targetMmrInput.value = '';

        if (currentMmrSlider) currentMmrSlider.value = 0;

        if (targetMmrSlider) targetMmrSlider.value = 0;

       

        document.getElementById('mmrBlock').style.display = 'none';

        document.getElementById('gamesBlock').style.display = 'block';

       

        const label = document.getElementById('gamesLabel');

        if (tabName === 'calibration') label.textContent = "КОЛИЧЕСТВО ИГР КАЛИБРОВКИ";

        else if (tabName === 'lp') label.textContent = "КОЛИЧЕСТВО МАТЧЕЙ (LOW PRIORITY)";

        else if (tabName === 'allpick') label.textContent = "КОЛИЧЕСТВО ИГР (ALL PICK)";

    }

    calculateOrder();

}



function calculateOrder() {

    let basePrice = 0;

    let etaDays = 0;



    if (currentTab === 'boost') {

        const currentMmr = parseInt(currentMmrInput.value) || 0;

        const targetMmr = parseInt(targetMmrInput.value) || 0;

       

        if (targetMmr <= currentMmr || targetMmr === 0) {

            priceText.textContent = "0 руб.";

            checkoutBtn.disabled = true;

            etaText.textContent = "0 дн.";

            return;

        }

       

        checkoutBtn.disabled = false;

        const mmrDiff = targetMmr - currentMmr;

        basePrice = mmrDiff * 2.6;

        etaDays = Math.ceil(mmrDiff / 250);

    } else {

        const gamesCount = parseInt(gamesCountInput.value) || 1;

        checkoutBtn.disabled = false;



        if (currentTab === 'calibration') {

            basePrice = gamesCount * 150;

            etaDays = Math.ceil(gamesCount / 5);

        } else if (currentTab === 'lp') {

            basePrice = gamesCount * 100;

            etaDays = Math.ceil(gamesCount / 4);

        } else if (currentTab === 'allpick') {

            basePrice = gamesCount * 80;

            etaDays = Math.ceil(gamesCount / 6);

        }

    }



    let totalPrice = basePrice;

    if (optDuo?.checked) totalPrice += basePrice * 0.50;

    if (optDoubleRating?.checked) totalPrice += basePrice * 0.50;

    if (optPriority?.checked) totalPrice += basePrice * 0.20;

    if (optHeroes?.checked) totalPrice += basePrice * 0.10;



    if (optPriority?.checked) etaDays = Math.max(1, Math.round(etaDays * 0.7));

    if (currentTab === 'boost' && optDoubleRating?.checked) etaDays = Math.max(1, Math.round(etaDays * 0.5));



    etaText.textContent = `~ ${etaDays} дн.`;



    // Промокод

    if (promoInput && promoInfo) {

        const userPromo = promoInput.value.trim().toUpperCase();

        if (userPromo === "") {

            promoInfo.textContent = "";

        } else if (PROMO_CODES[userPromo]) {

            totalPrice *= (1 - PROMO_CODES[userPromo]);

            promoInfo.textContent = `АКТИВИРОВАНО: -${PROMO_CODES[userPromo] * 100}%`;

            promoInfo.style.color = "#2ecc71";

        } else {

            promoInfo.textContent = "НЕВЕРНЫЙ КОД";

            promoInfo.style.color = "#ff1a1a";

        }

    }



    priceText.textContent = `${Math.round(totalPrice)} руб.`;

}



// Слушатели событий

[currentMmrInput, targetMmrInput, gamesCountInput].forEach(input => {

    input?.addEventListener('input', calculateOrder);

});



// Отправка данных

checkoutBtn?.addEventListener('click', () => {

    const optionsSelected = [

        optDuo?.checked ? "Duo Queue" : null,

        optDoubleRating?.checked ? "Двойной рейтинг" : null,

        optPriority?.checked ? "Приоритет" : null,

        optHeroes?.checked ? "Выбор героев" : null,

        optOffline?.checked ? "Офлайн" : null

    ].filter(Boolean);



    const orderData = {

        serviceType: currentTab.toUpperCase(),

        currentMmr: (currentTab === 'boost') ? currentMmrInput.value : null,

        targetMmr: (currentTab === 'boost') ? targetMmrInput.value : null,

        matchesCount: (currentTab !== 'boost') ? gamesCountInput.value : null,

        options: optionsSelected,

        finalPrice: priceText.textContent

    };

   

    tg.sendData(JSON.stringify(orderData));

    tg.close();

});



calculateOrder();