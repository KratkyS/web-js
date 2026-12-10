const form = document.getElementById('subscription-form');
const emailInput = document.getElementById('mail');
const confirmation = document.getElementById('confirmation');
const results = document.getElementById('vysledky');

form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const action = event.submitter && event.submitter.value === 'unsubscribe'
        ? 'unsubscribe'
        : 'subscribe';
    const buttons = form.querySelectorAll('button');
    buttons.forEach(button => button.disabled = true);
    confirmation.textContent = '';

    try {
        const response = await fetch(`/${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adresa: emailInput.value })
        });
        const data = await response.json();

        if (!response.ok) {
            confirmation.textContent = data.message;
            return;
        }

        confirmation.textContent = data.message;
        const list = document.createElement('ul');
        data.addresses.forEach(address => {
            const item = document.createElement('li');
            item.textContent = address;
            list.appendChild(item);
        });
        results.replaceChildren(list);
    } catch (error) {
        console.error('Požadavek na změnu odběru selhal:', error);
        confirmation.textContent = 'Požadavek se nepodařilo odeslat. Zkuste to znovu.';
    } finally {
        buttons.forEach(button => button.disabled = false);
    }
});
