     const navToggle = document.querySelector(".nav-toggle");
      const navigation = document.querySelector("#primary-navigation");

      function closeNavigation() {
        navigation.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }

      navToggle.addEventListener("click", () => {
        const isOpen = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!isOpen));
        navigation.classList.toggle("is-open", !isOpen);
      });

      navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNavigation);
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          closeNavigation();
          navToggle.focus();
        }
      });

      window
        .matchMedia("(min-width: 761px)")
        .addEventListener("change", (event) => {
          if (event.matches) closeNavigation();
        });

      const contactForm = document.querySelector("#contact-form");
      const contactFormStatus = document.querySelector("#contact-form-status");

      if (contactForm && contactFormStatus) {
        contactForm.addEventListener("submit", (event) => {
          event.preventDefault();
          contactFormStatus.textContent =
            "Your message wasn't sent because this form isn't connected to a message service yet.";
        });
      }