/*CELULAR */
document.addEventListener("DOMContentLoaded", () => {
  const container = document.querySelector(".container");
  const userItems = document.querySelectorAll(".user-item");
  const backBtn = document.querySelector(".back-btn");

  // Cuando se hace clic en un amigo, se muestra el chat (solo en móvil)
  userItems.forEach(item => {
    item.addEventListener("click", () => {
      if (window.innerWidth <= 768) {
        container.classList.add("chat-active");
      }
    });
  });

  // Cuando se presiona el botón atrás, vuelve a la lista
  backBtn.addEventListener("click", () => {
    container.classList.remove("chat-active");
  });

  // Si se cambia el tamaño de la ventana (por ejemplo, de móvil a PC)
  // se asegura de mostrar ambos paneles correctamente
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      container.classList.remove("chat-active");
    }
  });
});
/*user */
document.addEventListener("DOMContentLoaded", () => {
  const username = document.getElementById("username");
  const userIcon = document.getElementById("userIcon");
  const copyBtn = document.querySelector(".copy-btn");

  //Mostrar la inicial del nombre
  const nameText = username.textContent.trim();
  const firstLetter = nameText.charAt(0).toUpperCase();
  userIcon.textContent = firstLetter;

  //Copiar el nombre al portapapeles
  copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(nameText)
      .then(() => {
        copyBtn.innerHTML = ""; // feedback visual
        setTimeout(() => (copyBtn.innerHTML = ""), 1500);
      })
      .catch(err => console.error("Error al copiar:", err));
  });
});
/*chat */
document.addEventListener("DOMContentLoaded", () => {
    const userItems = document.querySelectorAll(".user-item");

    userItems.forEach(item => {
        const label = item.querySelector(".user-label");
        const name = label.textContent.trim();

        const badge = document.createElement("span");
        badge.classList.add("user-badge");
        badge.textContent = name[0].toUpperCase();

        item.insertBefore(badge, label);
    });
});

/*CHAT */
document.addEventListener("DOMContentLoaded", () => {
  const userItems = document.querySelectorAll(".user-item");
  const chatHeader = document.querySelector(".chat-header h1");
  const chatMessages = document.getElementById("chatMessages");
  const emptyChat = document.getElementById("emptyChat");
  const container = document.querySelector(".container");
  const backBtn = document.querySelector(".back-btn");

  // Cuando elijo un usuario
  userItems.forEach(item => {
    item.addEventListener("click", () => {
      const userName = item.textContent.trim();

      // Cambia el encabezado
      chatHeader.textContent = "Chat with " + userName;

      // Limpia los mensajes anteriores
      chatMessages.innerHTML = "";

      // Carga los mensajes del usuario
      if (messagesData[userName]) {
        messagesData[userName].forEach(msg => {
          const message = document.createElement("article");
          message.classList.add("message");
          message.classList.add(msg.sender === "local" ? "message-local" : "message-foreign");
          message.innerHTML = `<p>${msg.text}</p>`;
          chatMessages.appendChild(message);
        });
      } else {
        chatMessages.innerHTML = `<p>No hay mensajes con ${userName} aún.</p>`;
      }

      // Oculta el texto inicial
      if (emptyChat) emptyChat.style.display = "none";

      // En móvil, muestra solo el chat
      if (window.innerWidth <= 768) {
        container.classList.add("chat-active");
      }
    });
  });

  // Botón atrás
  backBtn.addEventListener("click", () => {
    container.classList.remove("chat-active");
  });
});
