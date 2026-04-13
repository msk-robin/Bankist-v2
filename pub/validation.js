// validation.js
// Client-side structural parsing module

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".modal__form");
  const modal = document.querySelector(".modal");
  
  if (!form || !modal) return;

  const fnameInput = document.getElementById("fname");
  const lnameInput = document.getElementById("lname");
  const emailInput = document.getElementById("signup-email");

  const nameFields = document.getElementById("nameFields");
  const validationBox = document.getElementById("validationBox");
  const valCodeInput = document.getElementById("val-code");
  const countdownText = document.getElementById("countdownText");
  const resendLink = document.getElementById("resendLink");
  const formBtn = document.getElementById("formBtn");

  let phase = 0; // 0 = send email, 1 = verify code
  let countdownTimer;
  let timeRemaining = 120;
  let activeEmail = ""; 
  let isFlashingError = false;

  const nameErrorText = "Please enter a valid, real name.";
  const emailErrorText = "Please provide an active, valid email address so we can reach you.";

  // -------- Custom Integrated Error Flasher --------
  const showError = (message) => {
    isFlashingError = true;
    
    if (phase === 1 && countdownText.style.display !== "none") {
      const originalColor = countdownText.style.color;
      countdownText.innerText = message;
      countdownText.style.color = "#ff585f";
      
      setTimeout(() => {
        isFlashingError = false;
        countdownText.style.color = originalColor;
      }, 3000);
    } else {
      // Fallback for Phase 0 network errors -> flashes the submit button
      const oldText = formBtn.innerText;
      formBtn.innerText = message;
      formBtn.style.backgroundColor = "#ff585f";
      setTimeout(() => {
        isFlashingError = false;
        formBtn.innerText = oldText;
        formBtn.style.backgroundColor = "";
      }, 4000);
    }
  };

  // -------- Complete UI Reset Logic --------
  const resetFormFull = () => {
    phase = 0;
    clearInterval(countdownTimer);
    isFlashingError = false;
    
    // Reset structural styling
    nameFields.style.display = "contents";
    validationBox.style.display = "none";
    formBtn.innerHTML = "Next step &rarr;";
    valCodeInput.required = false; 
    valCodeInput.value = "";
    countdownText.style.display = "block";
    resendLink.style.display = "none";
    form.style.display = 'grid'; // bring back the physical form
    
    // Reset specific input values but retain memory of structure
    if (fnameInput) fnameInput.value = "";
    if (lnameInput) lnameInput.value = "";
    if (emailInput) emailInput.value = "";
    
    // Reset Header HTML
    const header = modal.querySelector('.modal__header');
    if (header) {
      header.innerHTML = `Open your bank account <br /> in just <span class="highlight">5 minutes</span>`;
    }
  };

  // Aggressively bind to DOM close mechanisms to prevent stuck UI loops
  document.querySelectorAll('.btn--close-modal, .overlay').forEach(btn => {
    btn.addEventListener('click', resetFormFull);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') resetFormFull();
  });

  // -------- Native Binding Mechanics --------
  const bindCustomValidity = (inputElement, errorPhrase) => {
    inputElement.addEventListener("invalid", (e) => {
      e.target.setCustomValidity(errorPhrase);
    });
    inputElement.addEventListener("input", (e) => {
      e.target.setCustomValidity("");
      if (phase === 1 && inputElement.id === "signup-email") {
        if (emailInput.value !== activeEmail) revertToEmailPhase();
      }
    });
  };

  if (fnameInput) bindCustomValidity(fnameInput, nameErrorText);
  if (lnameInput) bindCustomValidity(lnameInput, nameErrorText);
  if (emailInput) bindCustomValidity(emailInput, emailErrorText);

  // -------- Formatted Clock & Countdown --------
  function startCountdown() {
    clearInterval(countdownTimer);
    timeRemaining = 120; 
    isFlashingError = false;
    
    countdownText.style.display = "block";
    countdownText.style.color = "#ffb003";
    resendLink.style.display = "none";
    valCodeInput.value = ""; 

    const updateText = () => {
      const minutes = Math.floor(timeRemaining / 60);
      const seconds = timeRemaining % 60;
      countdownText.innerText = `Time until resend: 0${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };
    
    updateText();

    countdownTimer = setInterval(() => {
      timeRemaining--;
      if (timeRemaining <= 0) {
        clearInterval(countdownTimer);
        countdownText.style.display = "none";
        resendLink.style.display = "block"; 
      } else {
        if (!isFlashingError) updateText();
      }
    }, 1000);
  }

  function revertToEmailPhase() {
    phase = 0;
    clearInterval(countdownTimer);
    nameFields.style.display = "contents";
    validationBox.style.display = "none";
    formBtn.innerHTML = "Next step &rarr;";
    valCodeInput.required = false; 
    
    countdownText.style.display = "block";
    resendLink.style.display = "none";
  }

  // Hook into Resend mechanism directly
  resendLink.addEventListener("click", async () => {
    resendLink.style.display = "none";
    formBtn.innerText = "Verify Code"; // Lock button text — never changes during resend
    activeEmail = emailInput.value.trim();
    const firstName = fnameInput ? fnameInput.value.trim() : "there";

    // Step 1: "Resending..." for 1 second
    countdownText.style.display = "block";
    countdownText.style.color = "#5ec576";
    countdownText.innerText = "Resending...";

    try {
      const res = await fetch("/api/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: activeEmail, firstName })
      });
      const data = await res.json();

      if (data.success) {
        // Step 2: After 1s show "Fresh code sent!" for 2s, then hand off to timer
        setTimeout(() => {
          countdownText.innerText = "Fresh code sent!";
          setTimeout(() => {
            startCountdown(); // Timer takes over completely
          }, 2000);
        }, 1000);
      } else {
        countdownText.style.color = "#ff585f";
        countdownText.innerText = data.error;
        resendLink.style.display = "block";
      }
    } catch(err) {
      countdownText.style.color = "#ff585f";
      countdownText.innerText = "Server failure during resend.";
      resendLink.style.display = "block";
    }
  });


  // -------- Form Submission Handling --------
  form.addEventListener("submit", async function (e) {
    e.preventDefault(); 
    
    const email = emailInput.value.trim();
    const firstName = fnameInput ? fnameInput.value.trim() : "there";
    
    if (phase === 0) {
      formBtn.disabled = true;
      formBtn.innerText = "Sending...";
      try {
        const res = await fetch("/api/request-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, firstName })
        });
        const data = await res.json();
        
        if (data.success) {
          phase = 1;
          activeEmail = email;
          nameFields.style.display = "none";
          validationBox.style.display = "block";
          formBtn.innerText = "Verify Code";
          valCodeInput.required = true;
          startCountdown();
        } else {
          showError(data.error);
        }
      } catch (err) {
        showError("Network Error: Failed to reach server.");
      }
      formBtn.disabled = false;
    } 
    else if (phase === 1) {
      const code = valCodeInput.value.trim();
      formBtn.disabled = true;
      formBtn.innerText = "Verifying...";
      
      try {
        const res = await fetch("/api/verify-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code })
        });
        const data = await res.json();
        
        if (data.success) {
          clearInterval(countdownTimer); 
          
          const header = modal.querySelector('.modal__header');
          if (header) {
            header.innerHTML = `Welcome aboard, <span class="highlight">${firstName}!</span> <br /> Your account is set up.`;
          }
          form.style.display = 'none';

          if (typeof confetti === "function") {
            confetti({
              particleCount: 150,
              spread: 80,
              origin: { y: 0.6 },
              colors: ["#5ec576", "#ffb003", "#ff585f"]
            });
          }
        } else {
          showError(data.error);
        }
      } catch (err) {
        showError("Secure connection verification failed.");
      }
      
      formBtn.innerText = "Verify Code";
      formBtn.disabled = false;
    }
  });
});
