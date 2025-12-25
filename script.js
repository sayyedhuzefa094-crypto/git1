const dayInput = document.getElementById("day");
const monthInput = document.getElementById("month");
const yearInput = document.getElementById("year");
const result = document.getElementById("result");
const birthdayDiv = document.getElementById("birthday");
const errorDiv = document.getElementById("error");
const copyBtn = document.getElementById("copyBtn");
const darkToggle = document.getElementById("darkToggle");

const clickSound = document.getElementById("clickSound");
const successSound = document.getElementById("successSound");
const toggleSound = document.getElementById("toggleSound");

let countInterval = null; // fix: single interval reference

/* DARK MODE */
darkToggle.addEventListener("click", () => {
    toggleSound.currentTime = 0;
    toggleSound.play();
    document.body.classList.toggle("dark");
});

/* PARALLAX */
document.addEventListener("mousemove", e => {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    document.body.style.backgroundPosition = `${50 + x}% ${50 + y}%`;
});

/* INPUT HANDLING */
[dayInput, monthInput, yearInput].forEach(i => {
    i.addEventListener("input", () => {
        clickSound.currentTime = 0;
        clickSound.play();
        calculateAge();
    });
});

/* COPY */
copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(result.innerText);
    copyBtn.innerText = "✅ Copied!";
    setTimeout(() => copyBtn.innerText = "📋 Copy Age", 1500);
});

/* AGE CALCULATION */
function calculateAge() {
    errorDiv.classList.add("hidden");

    const d = +dayInput.value;
    const m = +monthInput.value - 1;
    const y = +yearInput.value;

    const dob = new Date(y, m, d);
    const today = new Date();

    if (!d || !monthInput.value || !y || dob > today ||
        dob.getDate() !== d || dob.getMonth() !== m) {
        errorDiv.innerText = "❌ Please enter a valid date";
        errorDiv.classList.remove("hidden");
        return;
    }

    let years = today.getFullYear() - y;
    let months = today.getMonth() - m;
    let days = today.getDate() - d;

    if (days < 0) {
        months--;
        days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }
    if (months < 0) {
        years--;
        months += 12;
    }

    animateCount(years, months, days);
    successSound.play();
    copyBtn.classList.remove("hidden");

    birthdayCheck(dob, today);
}

/* SMOOTH COUNTER FIXED */
function animateCount(ty, tm, td) {
    clearInterval(countInterval); // stop previous interval

    let y = 0, m = 0, d = 0;
    result.classList.remove("hidden");
    result.classList.add("show");

    countInterval = setInterval(() => {
        if (y < ty) y++;
        if (m < tm) m++;
        if (d < td) d++;

        result.innerText = `${y} Years, ${m} Months, ${d} Days`;

        if (y === ty && m === tm && d === td) clearInterval(countInterval);
    }, 30);
}

/* BIRTHDAY + CONFETTI */
function birthdayCheck(dob, today) {
    let next = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
    if (next < today) next.setFullYear(today.getFullYear() + 1);

    const daysLeft = Math.ceil((next - today) / 86400000);

    birthdayDiv.classList.remove("hidden");
    birthdayDiv.classList.add("show");

    if (daysLeft === 0) {
        birthdayDiv.innerText = "🎉 Happy Birthday!";
        startConfetti();
    } else {
        birthdayDiv.innerText = `🎂 ${daysLeft} days left`;
    }
}

/* CONFETTI EFFECT */
function startConfetti() {
    const canvas = document.getElementById("confetti");
    const ctx = canvas.getContext("2d");
    canvas.width = innerWidth;
    canvas.height = innerHeight;

    const pieces = Array.from({ length: 150 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 6 + 2,
        c: `hsl(${Math.random() * 360},100%,50%)`,
        s: Math.random() * 3 + 2
    }));

    let frame = 0;
    (function animate() {
        ctx.clearRect(0,0,canvas.width,canvas.height);
        pieces.forEach(p => {
            ctx.fillStyle = p.c;
            ctx.beginPath();
            ctx.arc(p.x, p.y += p.s, p.r, 0, Math.PI*2);
            ctx.fill();
            if (p.y > canvas.height) p.y = 0;
        });
        if (frame++ < 150) requestAnimationFrame(animate);
    })();
}
