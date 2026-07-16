// ===== CONTACT FORM HANDLER =====
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const message = document.getElementById('contact-message').value.trim();

        if (!name || !email || !message) {
            alert('Please fill in all fields.');
            return;
        }

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, message })
            });

            const data = await response.json();

            if (data.success) {
                alert(data.message);
                contactForm.reset();
            } else {
                alert(data.error || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            alert('Could not send message. Please check your connection and try again.');
            console.error('Contact form error:', error);
        }
    });
}

// ===== DONATION FORM HANDLER =====
let selectedAmount = null;
let selectedFrequency = null;
let selectedPayment = null;

// Amount buttons
document.querySelectorAll('.amount-buttons button').forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove selected class from all amount buttons
        document.querySelectorAll('.amount-buttons button').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedAmount = parseInt(btn.textContent.replace('$', ''));
        // Clear custom amount input
        const customInput = document.getElementById('custom-amount');
        if (customInput) customInput.value = '';
    });
});

// Custom amount input
const customAmountInput = document.getElementById('custom-amount');
if (customAmountInput) {
    customAmountInput.addEventListener('input', () => {
        // Deselect preset buttons when user types custom amount
        document.querySelectorAll('.amount-buttons button').forEach(b => b.classList.remove('selected'));
        selectedAmount = parseFloat(customAmountInput.value) || null;
    });
}

// Frequency buttons
document.querySelectorAll('.frequency button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.frequency button').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedFrequency = btn.textContent.trim();
    });
});

// Payment method buttons
document.querySelectorAll('.payment-methods button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.payment-methods button').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedPayment = btn.textContent.trim();
    });
});

// Donate button
const donateBtn = document.getElementById('donate-btn');
if (donateBtn) {
    donateBtn.addEventListener('click', async () => {
        // Get amount from custom input if no preset selected
        const customAmount = document.getElementById('custom-amount');
        const amount = selectedAmount || (customAmount ? parseFloat(customAmount.value) : null);

        if (!amount || amount <= 0) {
            alert('Please select or enter a donation amount.');
            return;
        }
        if (!selectedFrequency) {
            alert('Please select a donation frequency.');
            return;
        }
        if (!selectedPayment) {
            alert('Please select a payment method.');
            return;
        }

        try {
            const response = await fetch('/api/donate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount,
                    frequency: selectedFrequency,
                    paymentMethod: selectedPayment
                })
            });

            const data = await response.json();

            if (data.success) {
                alert(data.message);
                // Reset selections
                selectedAmount = null;
                selectedFrequency = null;
                selectedPayment = null;
                document.querySelectorAll('.amount-buttons button, .frequency button, .payment-methods button')
                    .forEach(b => b.classList.remove('selected'));
                if (customAmount) customAmount.value = '';
            } else {
                alert(data.error || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            alert('Could not process donation. Please check your connection and try again.');
            console.error('Donation error:', error);
        }
    });
}
