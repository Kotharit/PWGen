let inputSlider = document.getElementById("inputSlider");
let sliderValue = document.getElementById("sliderValue");
let passBox = document.getElementById("passBox");
let lowercaseCb = document.getElementById("lowercase");
let uppercaseCb = document.getElementById("uppercase");
let numbersCb = document.getElementById("numbers");
let symbolsCb = document.getElementById("symbols");
let genBtn = document.getElementById("genBtn");
let copyIcon = document.getElementById("copyIcon");
let strengthBar = document.getElementById("strengthBar");
let strengthText = document.getElementById("strengthText");

// Character sets
const lowerChars = "abcdefghijklmnopqrstuvwxyz";
const upperChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const allNumbers = "0123456789";
const allSymbols = "!@#$%^&*()_+-=[]{}|;:,.<>/?"; // Extended symbols

// --- Initial Setup and Event Listeners ---

// Set initial slider value and update on input
sliderValue.textContent = inputSlider.value;
inputSlider.addEventListener('input', () => {
    sliderValue.textContent = inputSlider.value;
    updatePasswordStrength();
});

// Generate password on button click
genBtn.addEventListener('click', () => {
    passBox.value = generatePassword();
    updatePasswordStrength();
});

// Update strength when checkbox settings change
const checkboxes = [lowercaseCb, uppercaseCb, numbersCb, symbolsCb];
checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
        updatePasswordStrength();
        // Ensure at least one checkbox is always checked
        if (!checkboxes.some(cb => cb.checked)) {
            // If all are unchecked, re-check the one just unchecked, or default to lowercase
            checkbox.checked = true;
            updatePasswordStrength(); // Recalculate after forcing a check
            // Optionally provide user feedback here that at least one option is required.
        }
    });
});

// FIX: Event listeners for the custom toggle switches (span elements)
document.querySelectorAll('.toggle-switch').forEach(toggleSwitch => {
    toggleSwitch.addEventListener('click', () => {
        // Find the associated hidden checkbox input
        const checkbox = toggleSwitch.previousElementSibling;
        if (checkbox && checkbox.type === 'checkbox') {
            checkbox.checked = !checkbox.checked; // Toggle its checked state
            checkbox.dispatchEvent(new Event('change')); // Manually trigger change event
        }
    });
});


// --- Password Generation Logic ---
function generatePassword() {
    let genPassword = "";
    let allChars = "";

    allChars += lowercaseCb.checked ? lowerChars : "";
    allChars += uppercaseCb.checked ? upperChars : "";
    allChars += numbersCb.checked ? allNumbers : "";
    allChars += symbolsCb.checked ? allSymbols : "";

    const passwordLength = inputSlider.value;

    // Critical: Ensure at least one character type is selected.
    // If allChars is empty, force lowercase and update UI
    if (allChars.length === 0) {
        lowercaseCb.checked = true; // Force-check lowercase
        // Manually dispatch change event to update strength indicator
        lowercaseCb.dispatchEvent(new Event('change'));
        allChars = lowerChars; // Update allChars for generation
    }

    for (let i = 0; i < passwordLength; i++) {
        genPassword += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }

    return genPassword;
}

// --- Password Strength Indicator Logic ---
function updatePasswordStrength() {
    const password = passBox.value;
    const length = password.length;
    let score = 0;

    // Base score on length
    score += length * 4;

    // Add score based on character types included
    let charTypes = 0;
    if (lowercaseCb.checked && /[a-z]/.test(password)) { score += 10; charTypes++; }
    if (uppercaseCb.checked && /[A-Z]/.test(password)) { score += 10; charTypes++; }
    if (numbersCb.checked && /[0-9]/.test(password)) { score += 10; charTypes++; }
    if (symbolsCb.checked && /[!@#$%^&*()_+\-=\[\]{}|;:,.<>/?]/.test(password)) { score += 10; charTypes++; }

    // Bonus for mixing character types
    if (charTypes > 1) score += (charTypes - 1) * 10;
    if (charTypes === 4) score += 20; // Extra bonus for all types

    // Deductions for common weaknesses (simplified)
    // - Repetitive characters (e.g., 'aaaaa')
    // - Sequential characters (e.g., 'abcde', '12345') - more complex to implement fully without a library
    // For simplicity, we'll focus on positive contributions for now.

    let strength = "Very Weak";
    let barWidth = 0;
    let barColor = "#ff4d4f"; // Red

    if (length === 0) {
        strength = "N/A";
        barWidth = 0;
        barColor = "#444"; // Gray for no password
    } else if (score < 40) {
        strength = "Weak";
        barWidth = Math.min(score, 40) * 2; // 0-80% for weak range visually
        barColor = "#ff4d4f"; // Red
    } else if (score < 70) {
        strength = "Medium";
        barWidth = 40 + (score - 40) * 1.5; // 40-85% for medium range
        barColor = "#faad14"; // Orange
    } else if (score < 100) {
        strength = "Strong";
        barWidth = 70 + (score - 70); // 70-100% for strong range
        barColor = "#a0d911"; // Light Green
    } else {
        strength = "Very Strong";
        barWidth = 100;
        barColor = "#52c41a"; // Dark Green
    }

    strengthBar.style.width = `${Math.min(barWidth, 100)}%`; // Cap at 100%
    strengthBar.style.backgroundColor = barColor;
    strengthText.textContent = `Strength: ${strength}`;
    strengthText.style.color = barColor;
}


// --- Copy to Clipboard Logic ---
copyIcon.addEventListener('click', () => {
    if (passBox.value && passBox.value.length >= 1) {
        navigator.clipboard.writeText(passBox.value)
            .then(() => {
                copyIcon.innerHTML = "check"; // Change icon to a checkmark
                copyIcon.title = "Password Copied!";
                passBox.parentElement.classList.add('copied'); // Add class for tooltip and icon color

                setTimeout(() => {
                    copyIcon.innerHTML = "content_copy"; // Revert icon
                    copyIcon.title = "";
                    passBox.parentElement.classList.remove('copied'); // Remove class
                }, 2000); // Shorter timeout for better UX
            })
            .catch(err => {
                console.error('Failed to copy password: ', err);
                // Optionally, alert the user about the failure
            });
    }
});

// --- Initial Generation and Strength Check on Load ---
document.addEventListener('DOMContentLoaded', () => {
    passBox.value = generatePassword();
    updatePasswordStrength();
});