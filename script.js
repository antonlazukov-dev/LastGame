// Данные игры
let gameData = {
    money: 0,
    clickPower: 1,
    offlineIncome: 0,
    totalPassiveIncome: 0, // Общий пассивный доход
    myStocks: {},
    lastUpdate: Date.now()
};

// Расширенный список акций российских компаний (Московская биржа) с реальной капитализацией в млрд ₽
const STOCK_LIST = [
    { symbol: "SBER", name: "Сбербанк", price: 300, volatility: 0.02, capitalization: 7200, totalShares: 21600000000 }, // 21.6 млрд акций
    { symbol: "GAZP", name: "Газпром", price: 180, volatility: 0.03, capitalization: 5800, totalShares: 23673512900 }, // 23.67 млрд акций
    { symbol: "LKOH", name: "Лукойл", price: 6500, volatility: 0.04, capitalization: 4800, totalShares: 710000000 }, // 710 млн акций
    { symbol: "YNDX", name: "Яндекс", price: 4500, volatility: 0.05, capitalization: 1200, totalShares: 347000000 }, // 347 млн акций
    { symbol: "MTSS", name: "МТС", price: 320, volatility: 0.02, capitalization: 680, totalShares: 1998366075 }, // ~2 млрд акций
    { symbol: "ROSN", name: "Роснефть", price: 520, volatility: 0.035, capitalization: 5500, totalShares: 105981778670 }, // 10.6 трлн акций
    { symbol: "NVTK", name: "Новатэк", price: 1450, volatility: 0.045, capitalization: 3800, totalShares: 3377199000 }, // 337.7 млн акций
    { symbol: "GMKN", name: "Магнит", price: 5300, volatility: 0.025, capitalization: 850, totalShares: 945674000 }, // 945.6 млн акций
    { symbol: "TATN", name: "Татнефть", price: 680, volatility: 0.03, capitalization: 920, totalShares: 2178691000 }, // 2.17 млрд акций
    { symbol: "ALRS", name: "АЛРОСА", price: 85, volatility: 0.035, capitalization: 620, totalShares: 7363948000 } // 7.36 млрд акций
];

// Функция клика
function click() {
    gameData.money += gameData.clickPower;
    updateDisplay();
    autoSaveGame(); // Автосохранение после клика
}

// Покупка улучшения
function buyUpgrade(upgradeType, cost, increment) {
    if (gameData.money >= cost) {
        gameData.money -= cost;
        gameData[upgradeType] += increment;
        updateDisplay();
        autoSaveGame(); // Автосохранение после покупки улучшения
    } else {
        alert('Недостаточно денег для покупки улучшения!');
    }
}

// Расчёт общего капитала (деньги + стоимость всех акций)
function calculateTotalCapital() {
    let totalValue = gameData.money;

    for (const symbol in gameData.myStocks) {
        const stockData = gameData.myStocks[symbol];
        const currentStock = STOCK_LIST.find(s => s.symbol === symbol);

        if (currentStock) {
            totalValue += stockData.quantity * currentStock.price;
        }
    }

    return totalValue;
}

// Обновление отображения всех показателей
function updateDisplay() {
    document.getElementById('money').textContent = gameData.money.toFixed(2);
    document.getElementById('clickPower').textContent = gameData.clickPower;
    document.getElementById('offlineIncome').textContent = gameData.offlineIncome.toFixed(2);
    document.getElementById('totalPassiveIncome').textContent = gameData.totalPassiveIncome.toFixed(2);
    document.getElementById('totalCapital').textContent = calculateTotalCapital().toFixed(2);
}

// Рендеринг списка акций с возможностью выбора количества
function renderStockList() {
    const stockList = document.getElementById('stockList');
    stockList.innerHTML = '';

    STOCK_LIST.forEach(stock => {
        // Рассчитываем, сколько акций компании уже куплено игроком
        const myStockData = gameData.myStocks[stock.symbol];
        const ownedShares = myStockData ? myStockData.quantity : 0;
        // Доля владения в процентах
        const ownershipPercentage = (ownedShares / stock.totalShares) * 100;

        const stockElement = document.createElement('div');
        stockElement.className = 'stock-item';
        stockElement.innerHTML = `
            <h3>${stock.name} (${stock.symbol})</h3>
            <p>Цена: ${stock.price.toFixed(2)} ₽</p>
            <p>Капитализация: ${stock.capitalization} млрд ₽</p>
            <p>Волатильность: ${(stock.volatility * 100).toFixed(1)}%</p>
            <p>Куплено акций: ${ownedShares} (${ownershipPercentage.toFixed(4)}%)</p>
            <div>
                <input type="number" class="quantity-input" id="qty-${stock.symbol}" min="1" max="${Math.floor((gameData.money / stock.price))}" value="1">
                <span class="cost-display" id="cost-${stock.symbol}">Стоимость: ${stock.price.toFixed(2)} ₽</span>
            </div>
            <button onclick="buyStock('${stock.symbol}')"
                ${ownershipPercentage >= 100 ? 'disabled title="Компания уже полностью куплена!"' : ''}>
                Купить
            </button>
        `;
        stockList.appendChild(stockElement);

        // Добавляем обработчик для обновления стоимости при изменении количества
        document.getElementById(`qty-${stock.symbol}`).addEventListener('input', function() {
            const quantity = parseInt(this.value) || 1;
            const totalCost = quantity * stock.price;
            document.getElementById(`cost-${stock.symbol}`).textContent = `Стоимость: ${totalCost.toFixed(2)} ₽`;
        });
    });
}

// Покупка акций в выбранном количестве
function buyStock(symbol) {
    const stock = STOCK_LIST.find(s => s.symbol === symbol);
    if (!stock) return;

    // Получаем выбранное количество акций
    const quantityInput = document.getElementById(`qty-${symbol}`);
    const quantity = parseInt(quantityInput.value) || 1;
    const totalCost = quantity * stock.price;

    // Проверяем, не владеет ли игрок уже 100 % компании
    const myStockData = gameData.myStocks[symbol];
    const ownedShares = myStockData ? myStockData.quantity : 0;
    const ownershipPercentage = (ownedShares / stock.totalShares) * 100;

    if (ownershipPercentage >= 100) {
        alert('Вы уже владеете 100 % этой компании!');
        return;
    }

    // Проверяем, достаточно ли денег
    if (gameData.money >= totalCost) {
        gameData.money -= totalCost;

        if (!gameData.myStocks[symbol]) {
            gameData.myStocks[symbol] = {
                quantity: 0,
                totalCost: 0
            };
        }

        gameData.myStocks[symbol].quantity += quantity;
        gameData.myStocks[symbol].totalCost += totalCost;

        autoSaveGame(); // Автосохранение после покупки акций
        renderStockList();
        renderMyStocks();
        updateDisplay();
    } else {
        alert(`Недостаточно денег для покупки ${quantity} акций! Требуется ${totalCost.toFixed(2)} ₽, а у вас есть только ${gameData.money.toFixed(2)} ₽.`);
    }
}

// Продажа акций
function sellStock(symbol) {
    const stock = STOCK_LIST.find(s => s.symbol === symbol);
    if (!stock) return;

    const myStockData = gameData.myStocks[symbol];
    if (!myStockData || myStockData.quantity === 0) {
        alert('У вас нет акций этой компании для продажи!');
        return;
    }

    // Получаем количество для продажи
    const quantityInput = document.getElementById(`sell-qty-${symbol}`);
    const quantity = parseInt(quantityInput.value) || 1;

    if (quantity > myStockData.quantity) {
        alert(`Нельзя продать больше акций, чем у вас есть! Максимум: ${myStockData.quantity}`);
        return;
    }

    const saleValue = quantity * stock.price;
    gameData.money += saleValue;

    // Обновляем данные по акциям
    myStockData.quantity -= quantity;
    myStockData.totalCost -= (myStockData.totalCost / myStockData.quantity) * quantity;

    // Если акций не осталось — удаляем запись
    if (myStockData.quantity === 0) {
        delete gameData.myStocks[symbol];
    }

    autoSaveGame(); // Автосохранение после продажи акций
    renderStockList();
    renderMyStocks();
    updateDisplay();
}

// Рендеринг моих акций с возможностью продажи
function renderMyStocks() {
    const myStockList = document.getElementById('myStockList');
    myStockList.innerHTML = '';

    // Общая стоимость всех акций игрока
    let totalPortfolioValue = 0;

    // Сначала считаем общую стоимость всех акций для расчёта долей в портфеле
    for (const symbol in gameData.myStocks) {
        const stockData = gameData.myStocks[symbol];
        const currentStock = STOCK_LIST.find(s => s.symbol === symbol);
        if (currentStock) {
            totalPortfolioValue += stockData.quantity * currentStock.price;
        }
    }

    for (const symbol in gameData.myStocks) {
        const stockData = gameData.myStocks[symbol];
        const currentStock = STOCK_LIST.find(s => s.symbol === symbol);

        if (!currentStock) continue;

        // Расчёт средней цены покупки
        const averagePrice = stockData.totalCost / stockData.quantity;
        // Текущая стоимость пакета
        const currentValue = stockData.quantity * currentStock.price;
        // Прибыль/убыток
        const profitLoss = currentValue - stockData.totalCost;
        // Процент от общей стоимости портфеля игрока
        const percentageOfPortfolio = totalPortfolioValue > 0 ? (currentValue / totalPortfolioValue * 100) : 0;
        // Доля владения компанией
        const ownershipPercentage = (stockData.quantity / currentStock.totalShares) * 100;
        // Дивидендный доход (0.1–0.5 % в день от текущей стоимости пакета)
        const dividendYield = (Math.random() * 0.4 + 0.1) / 100; // от 0.1 до 0.5 %
        const dailyDividend = currentValue * dividendYield;
        // Доходность акции в процентах (относительно средней цены покупки)
        const returnPercentage = ((currentStock.price - averagePrice) / averagePrice * 100);

        const myStockElement = document.createElement('div');
        myStockElement.className = 'my-stock-item';
        myStockElement.innerHTML = `
            <h3>${currentStock.name} (${symbol})</h3>
            <p>Количество: <strong>${stockData.quantity}</strong></p>
            <p>Доля владения компанией: <strong>${ownershipPercentage.toFixed(4)}%</strong></p>
            <p>Средняя цена покупки: <strong>${averagePrice.toFixed(2)} ₽</strong></p>
            <p>Текущая цена: <strong>${currentStock.price.toFixed(2)} ₽</strong></p>
            <p>Стоимость пакета: <strong>${currentValue.toFixed(2)} ₽</strong></p>
            <p>Прибыль/убыток: <span class="${profitLoss >= 0 ? 'profit' : 'loss'}">
                ${profitLoss.toFixed(2)} ₽ (${returnPercentage.toFixed(2)}%)
            </span></p>
            <p>Доля в портфеле: <strong>${percentageOfPortfolio.toFixed(2)}%</strong></p>
            <p>Дневные дивиденды: <strong>${dailyDividend.toFixed(2)} ₽</strong></p>
            <div>
                <input type="number" class="quantity-input" id="sell-qty-${symbol}" min="1" max="${stockData.quantity}" value="1">
                <span class="cost-display" id="sell-cost-${symbol}">
                    Продажа: ${currentStock.price.toFixed(2)} ₽/акция, всего: ${(currentStock.price * 1).toFixed(2)} ₽
                </span>
            </div>
            <button onclick="sellStock('${symbol}')">Продать</button>
        `;
        myStockList.appendChild(myStockElement);

        // Добавляем обработчик для обновления стоимости при изменении количества для продажи
        document.getElementById(`sell-qty-${symbol}`).addEventListener('input', function() {
            const sellQuantity = parseInt(this.value) || 1;
            const totalSaleValue = sellQuantity * currentStock.price;
            document.getElementById(`sell-cost-${symbol}`).textContent =
                `Продажа: ${currentStock.price.toFixed(2)} ₽/акция, всего: ${totalSaleValue.toFixed(2)} ₽`;
        });
    }
}

// Расчёт офлайн‑дохода (включая дивиденды)
function calculateOfflineIncome() {
    const now = Date.now();
    const timePassed = (now - gameData.lastUpdate) / 60000; // минуты

    // Базовый офлайн‑доход (деньги за клик * время)
    const baseOfflineIncome = gameData.clickPower * timePassed;

    // Дивидендный доход от акций
    let dailyDividendIncome = 0;
    for (const symbol in gameData.myStocks) {
        const stockData = gameData.myStocks[symbol];
        const currentStock = STOCK_LIST.find(s => s.symbol === symbol);
        if (currentStock) {
            const currentValue = stockData.quantity * currentStock.price;
            // Дивиденды: 0.1–0.5 % в день
            const dividendYield = (Math.random() * 0.4 + 0.1) / 100;
            dailyDividendIncome += currentValue * dividendYield;
        }
    }

    // Переводим дневной дивидендный доход в минутный
    const dividendPerMinute = dailyDividendIncome / (24 * 60);
    const offlineEarnings = baseOfflineIncome + (dividendPerMinute * timePassed);

    gameData.money += offlineEarnings;
    gameData.offlineIncome = offlineEarnings;
    gameData.totalPassiveIncome = dailyDividendIncome; // Обновляем общий пассивный доход
    gameData.lastUpdate = now;

    updateDisplay();
    autoSaveGame(); // Автосохранение офлайн‑дохода
}

// Автосохранение прогресса игры
function autoSaveGame() {
    try {
        localStorage.setItem('clickerInvestmentGame', JSON.stringify(gameData));
    } catch (e) {
        console.error('Ошибка автосохранения в LocalStorage:', e);
    }
}

// Сохранение игры вручную
function saveGame() {
    autoSaveGame();
    alert('Игра сохранена!');
}

// Загрузка игры из LocalStorage
function loadGame() {
    const savedGame = localStorage.getItem('clickerInvestmentGame');
    if (savedGame) {
        try {
            const loadedData = JSON.parse(savedGame);
            // Восстанавливаем все данные игры
            gameData.money = loadedData.money || 0;
            gameData.clickPower = loadedData.clickPower || 1;
            gameData.offlineIncome = loadedData.offlineIncome || 0;
            gameData.totalPassiveIncome = loadedData.totalPassiveIncome || 0;
            gameData.myStocks = loadedData.myStocks || {};
            gameData.lastUpdate = loadedData.lastUpdate || Date.now();
        } catch (e) {
            console.error('Ошибка загрузки сохранённой игры:', e);
            // Если загрузка не удалась, начинаем новую игру
            resetGame();
        }
    } else {
        // Если сохранения нет, начинаем новую игру
        resetGame();
    }
    updateDisplay();
    renderStockList();
    renderMyStocks();
}

// Сброс прогресса игры
function resetGame() {
    if (confirm('Вы уверены, что хотите сбросить прогресс? Это действие нельзя отменить!')) {
        localStorage.removeItem('clickerInvestmentGame');
        gameData = {
            money: 0,
            clickPower: 1,
            offlineIncome: 0,
            totalPassiveIncome: 0,
            myStocks: {},
            lastUpdate: Date.now()
        };
        updateDisplay();
        renderStockList();
        renderMyStocks();
    }
}

// Функция для периодического обновления цен акций (имитация рынка)
function updateStockPrices() {
    STOCK_LIST.forEach(stock => {
        // Случайное изменение цены в пределах ±5 % волатильности
        const priceChangeFactor = 1 + (Math.random() - 0.5) * 2 * stock.volatility * 5;
        stock.price = Math.max(1, stock.price * priceChangeFactor); // Минимальная цена — 1 ₽
    });
    renderStockList();
    renderMyStocks();
    autoSaveGame(); // Автосохранение после обновления цен
}

// Обновляем цены акций каждые 5 минут
setInterval(updateStockPrices, 300000);

// Автосохранение при закрытии/обновлении страницы
window.addEventListener('beforeunload', function(e) {
    autoSaveGame();
    // Стандартное предупреждение браузера о закрытии страницы
    e.preventDefault();
    e.returnValue = ''; // Стандартное поведение для большинства браузеров
});

// Инициализация игры
function initGame() {
    loadGame(); // Загружаем сохранение, если есть
    renderStockList();
    renderMyStocks();

    // Запускаем расчёт офлайн‑дохода каждые 60 секунд
    setInterval(calculateOfflineIncome, 60000);

    // Принудительное обновление цен при перезагрузке (чтобы не было одинаковых цен)
    updateStockPrices();
}

// Обработчик клика по кнопке
document.getElementById('clickButton').addEventListener('click', click);

// Инициализация игры при загрузке страницы
window.onload = initGame;

// Дополнительные функции для улучшения UX на мобильных устройствах
function setupMobileOptimizations() {
    // Убираем выделение при тапе на мобильных
    document.querySelectorAll('button').forEach(btn => {
        btn.style.webkitTapHighlightColor = 'transparent';
    });

    // Оптимизация скролла для iOS
    document.body.style.webkitOverflowScrolling = 'touch';
}

// Вызываем оптимизацию для мобильных устройств
setupMobileOptimizations();
