"use strict";

const contactForm = document.querySelector(".contact-form");
const contactStatus = contactForm.querySelector(".contact-status");
const sendButton = contactForm.querySelector('button[type="submit"]');

contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sendButton.disabled) return;

    sendButton.disabled = true;
    contactStatus.textContent = "Mesaj gönderiliyor…";

    try {
        const response = await fetch(contactForm.action, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: new URLSearchParams(new FormData(contactForm)),
        });
        const result = await response.json();
        if (typeof result.message !== "string") throw new Error("Invalid form response");

        contactStatus.textContent = result.message;
        if (response.ok) contactForm.reset();
    } catch {
        contactStatus.textContent = "Gönderim sonucu doğrulanamadı. İletişim sayfasındaki e-posta adresini kullanabilirsiniz.";
    } finally {
        sendButton.disabled = false;
    }
});
