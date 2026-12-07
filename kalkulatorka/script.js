const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');

let currentInput = '0';
let previousInput = '';
let operation = null;
let shouldResetScreen = false;

// Překreslení displeje a automatické zmenšení písma u dlouhých čísel
function updateDisplay() {
    const formatted = currentInput.replace('.', ',');
    display.textContent = formatted;

    if (formatted.length > 13) {
        display.style.fontSize = '26px';
    } else if (formatted.length > 10) {
        display.style.fontSize = '34px';
    } else {
        display.style.fontSize = '46px';
    }
}

// Zapsání číslice
function appendNumber(num) {
    if (shouldResetScreen || currentInput === 'Nelze dělit nulou' || currentInput === 'Neplatný vstup') {
        currentInput = num;
        shouldResetScreen = false;
    } else {
        currentInput = currentInput === '0' ? num : currentInput + num;
    }
    updateDisplay();
}

// Přidání desetinné čárky
function appendDecimal() {
    if (shouldResetScreen || currentInput === 'Nelze dělit nulou' || currentInput === 'Neplatný vstup') {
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
    if (currentInput === 'Nelze dělit nulou' || currentInput === 'Neplatný vstup') return;

    if (operation !== null && !shouldResetScreen) {
        calculate();
    }
    previousInput = currentInput;
    operation = op;
    shouldResetScreen = true;
}

// Výpočet výsledku (=)
function calculate() {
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

    // Zaokrouhlení proti chybám plovoucí řádové čárky v JS (např. 0.1 + 0.2)
    currentInput = String(Math.round(result * 1e10) / 1e10);
    operation = null;
    shouldResetScreen = true;
    updateDisplay();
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
            break;

        case 'clear-entry': // CE
            currentInput = '0';
            shouldResetScreen = false;
            break;

        case 'backspace':
            if (shouldResetScreen || currentInput === 'Nelze dělit nulou' || currentInput === 'Neplatný vstup') {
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

        case 'percent': // % (funguje stejně jako ve Windows kalkulačce)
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

// Bonus: ovládání z klávesnice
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