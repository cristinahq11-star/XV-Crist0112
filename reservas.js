(function () {
  const firebaseConfig = {
    apiKey: "AIzaSyD2ZNBOGwla06Ih9PawGcupcafsNLDwrqM",
    authDomain: "xv-crist.firebaseapp.com",
    databaseURL: "https://xv-crist-default-rtdb.firebaseio.com",
    projectId: "xv-crist",
    storageBucket: "xv-crist.firebasestorage.app",
    messagingSenderId: "509943299130",
    appId: "1:509943299130:web:ab065698a0975a7cfa8903"
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function start() {
    await loadScript(
      "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"
    );
    await loadScript(
      "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"
    );

    firebase.initializeApp(firebaseConfig);
    const db = firebase.database();
    const reservations = db.ref("reservas");

    const cards = Array.from(document.querySelectorAll(".card"));
    const modal = document.getElementById("reserveModal");
    const cancel = document.getElementById("cancelReserve");
    const confirm = document.getElementById("confirmReserve");
    const message = document.getElementById("confirmText");

    let selectedCard = null;
    let previousFocus = null;

    // Sustituye los botones anteriores para quitar su comportamiento local.
    cards.forEach((card, index) => {
      const oldButton = card.querySelector(".reserve-btn");
      const button = oldButton.cloneNode(true);
      oldButton.replaceWith(button);

      button.disabled = false;
      button.textContent = "Reservar este regalo";

      button.addEventListener("click", () => {
        if (card.classList.contains("is-reserved")) return;

        selectedCard = card;
        previousFocus = button;
        modal.classList.add("is-open");
        cancel.focus();
      });

      card.dataset.giftId = String(index + 1).padStart(2, "0");
    });

    function closeModal() {
      modal.classList.remove("is-open");
      selectedCard = null;
      if (previousFocus) previousFocus.focus();
    }

    cancel.addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    confirm.addEventListener("click", async () => {
      if (!selectedCard) return;

      const card = selectedCard;
      const id = card.dataset.giftId;
      confirm.disabled = true;
      confirm.textContent = "GUARDANDO...";

      try {
        const result = await reservations.child(id).transaction(
          current => current === null ? true : undefined
        );

        if (!result.committed) {
          alert("Este regalo ya fue reservado por otra persona.");
        }

        closeModal();
      } catch (error) {
        alert("No se pudo guardar la reserva. Comprueba tu conexión e inténtalo otra vez.");
        console.error(error);
      } finally {
        confirm.disabled = false;
        confirm.textContent = "SÍ, reservar";
      }
    });

    function updateCards(data) {
      cards.forEach(card => {
        const id = card.dataset.giftId;
        const reserved = data && data[id] === true;
        const button = card.querySelector(".reserve-btn");

        card.classList.toggle("is-reserved", Boolean(reserved));
        button.textContent = reserved ? "RESERVADO" : "Reservar este regalo";
        button.disabled = Boolean(reserved);
      });
    }

    reservations.on("value", snapshot => {
      updateCards(snapshot.val());
    });

    message.textContent =
      "Estás a punto de reservar este regalo. Una vez confirmado, aparecerá como reservado para los demás invitados.";
  }

  start().catch(error => {
    console.error("Error al conectar las reservas:", error);
    alert("No se pudo conectar con la lista de reservas. Recarga la página e inténtalo de nuevo.");
  });
})();
