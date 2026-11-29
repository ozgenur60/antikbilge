"use strict";

const contactForm = document.querySelector(".contact-form");
const contactStatus = contactForm.querySelector(".contact-status");
const sendButton = contactForm.querySelector('button[type="submit"]');
const endpoint = "/contact-send.php";

async function sendContactMessage(event) {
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
}

fetch(endpoint, { cache: "no-store", headers: { Accept: "application/json" } })
    .then(async (response) => {
        if (!response.ok) return;
        const serverStatus = await response.json();
        if (serverStatus.ready !== true) return;

        contactForm.action = endpoint;
        contactForm.enctype = "application/x-www-form-urlencoded";
        contactForm.elements.website.disabled = false;
        contactForm.querySelector(".contact-mode").textContent = "Mesajınızı buradan doğrudan gönderebilirsiniz.";
        sendButton.textContent = "Gönder";
        contactForm.addEventListener("submit", sendContactMessage);
    })
    .catch(() => {
        // The email draft form remains available if the server cannot be reached.
    });
