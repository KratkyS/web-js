const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');

let currentInput = '0';
let previousInput = '';
let operation = null;
let shouldResetScreen = false;

// Nové proměnné pro kontrolu odpovědi
let expectedAnswer = null;
let isCheckingAnswer = false;

// Překreslení displeje a automatické zmenšení písma
function updateDisplay(customColor = '#ffffff') {
    const formatted = currentInput.replace('.', ',');
    display.textContent = formatted;
    display.style.color = customColor;

    if (formatted.length > 15) {
        display.style.fontSize = '22px';
    } else if (formatted.length > 10) {
        display.style.fontSize = '32px';
    } else {
        display.style.fontSize = '46px';
    }
}

// Pomocná funkce: pozná, jestli je na displeji textová zpráva místo čísla
function isMessageOnScreen() {
    return [
        'Nelze dělit nulou',
        'Neplatný vstup',
        'Zadej výsledek:'
    ].includes(currentInput) || currentInput.startsWith('Správně') || currentInput.startsWith('Špatně');
}

// Zapsání číslice
function appendNumber(num) {
    if (shouldResetScreen || isMessageOnScreen()) {
        currentInput = num;
        shouldResetScreen = false;
    } else {
        currentInput = currentInput === '0' ? num : currentInput + num;
    }
    updateDisplay();
}

// Přidání desetinné čárky
function appendDecimal() {
    if (shouldResetScreen || isMessageOnScreen()) {
        currentInput = '0.';
        shouldResetScreen = false;
        updateDisplay();
        return;
    }
    if (!currentInput.includes('.')) {
        currentInput += '.';
        updateDisplay();
    }
}

// Výběr operátoru (+, -, *, /)
function chooseOperation(op) {
    // Pokud uživatel zrovna hádá výsledek nebo je na displeji chyba, nedovolíme zadat operátor
    if (isCheckingAnswer || isMessageOnScreen()) return;

    if (operation !== null && !shouldResetScreen) {
        calculate();
    }
    previousInput = currentInput;
    operation = op;
    shouldResetScreen = true;
}

// Výpočet a kontrola odpovědi (=)
function calculate() {
    // 1. VĚTEV: Uživatel už zadal svůj tip a mačká '=' podruhé pro kontrolu
    if (isCheckingAnswer) {
        if (isMessageOnScreen()) return; // Ještě nenapsal žádné číslo

        const userGuess = parseFloat(currentInput);

        if (userGuess === expectedAnswer) {
            currentInput = 'Správně!';
            updateDisplay('#4ade80'); // Zelená barva
        } else {
            const formattedExpected = String(expectedAnswer).replace('.', ',');
            currentInput = `ŠPATNĚ výsledek je: ${formattedExpected}`;
            updateDisplay('#f87171'); // Červená barva
        }

        // Reset kontrolního režimu pro další příklad
        isCheckingAnswer = false;
        expectedAnswer = null;
        shouldResetScreen = true;
        return;
    }

    // 2. VĚTEV: První stisk '=' po zadání příkladu
    if (operation === null || shouldResetScreen) return;

    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    let result;

    switch (operation) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            if (current === 0) {
                currentInput = 'Nelze dělit nulou';
                operation = null;
                shouldResetScreen = true;
                updateDisplay();
                return;
            }
            result = prev / current;
            break;
    }

    // Uložíme správný výsledek do paměti, ale nevypíšeme ho
    expectedAnswer = Math.round(result * 1e10) / 1e10;
    operation = null;
    isCheckingAnswer = true;
    shouldResetScreen = true;

    // Vyzveme uživatele k zadání odpovědi
    currentInput = 'Zadej výsledek:';
    updateDisplay('#4cc2ff'); // Modrá barva výzvy
}

// Okamžité funkce a mazání
function handleAction(action) {
    const current = parseFloat(currentInput);

    switch (action) {
        case 'clear-all': // C
            currentInput = '0';
            previousInput = '';
            operation = null;
            shouldResetScreen = false;
            expectedAnswer = null;
            isCheckingAnswer = false;
            break;

        case 'clear-entry': // CE
            currentInput = '0';
            shouldResetScreen = false;
            break;

        case 'backspace':
            if (shouldResetScreen || isMessageOnScreen()) {
                currentInput = '0';
                shouldResetScreen = false;
            } else {
                currentInput = currentInput.slice(0, -1) || '0';
                if (currentInput === '-') currentInput = '0';
            }
            break;

        case 'decimal':
            appendDecimal();
            return;

        case 'negate': // +/-
            if (current !== 0 && !isNaN(current)) {
                currentInput = String(current * -1);
            }
            break;

        case 'square': // x²
            if (!isNaN(current)) {
                currentInput = String(Math.round(Math.pow(current, 2) * 1e10) / 1e10);
                shouldResetScreen = true;
            }
            break;

        case 'sqrt': // ²√x
            if (isNaN(current)) return;
            if (current < 0) {
                currentInput = 'Neplatný vstup';
            } else {
                currentInput = String(Math.round(Math.sqrt(current) * 1e10) / 1e10);
            }
            shouldResetScreen = true;
            break;

        case 'reciprocal': // 1/x
            if (isNaN(current)) return;
            if (current === 0) {
                currentInput = 'Nelze dělit nulou';
            } else {
                currentInput = String(Math.round((1 / current) * 1e10) / 1e10);
            }
            shouldResetScreen = true;
            break;

        case 'percent': // %
            if (isNaN(current)) return;
            if (previousInput !== '' && operation !== null) {
                const prev = parseFloat(previousInput);
                currentInput = String(Math.round((prev * (current / 100)) * 1e10) / 1e10);
            } else {
                currentInput = '0';
            }
            shouldResetScreen = true;
            break;

        case 'equals':
            calculate();
            return;
    }
    updateDisplay();
}

// Propojení s klikáním myší
buttons.forEach(button => {
    button.addEventListener('click', () => {
        if (button.dataset.number !== undefined) {
            appendNumber(button.dataset.number);
        } else if (button.dataset.operator !== undefined) {
            chooseOperation(button.dataset.operator);
        } else if (button.dataset.action !== undefined) {
            handleAction(button.dataset.action);
        }
    });
});

// Ovládání z klávesnice
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === ',' || e.key === '.') appendDecimal();
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') chooseOperation(e.key);
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
    }
    if (e.key === 'Backspace') handleAction('backspace');
    if (e.key === 'Escape') handleAction('clear-all');
    if (e.key === 'Delete') handleAction('clear-entry');
});