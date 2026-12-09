const message = document.querySelector("#message");
const buttons = document.querySelectorAll("[data-action]");

const requestForm = document.querySelector("#request-form");
const formMessage = document.querySelector("#form-message");
const categorySelect = document.querySelector("#category");
const description = document.querySelector("#description");

const providerButton = document.querySelector('[data-action="provider"]');
const providerSection = document.querySelector("#oferta-wykonawcy");
const providerForm = document.querySelector("#provider-form");
const providerFormMessage = document.querySelector("#provider-form-message");
const closeProviderFormButton = document.querySelector("#close-provider-form");
const providerCategorySelect = document.querySelector("#provider-category");
const providerDescription = document.querySelector("#provider-description");

const descriptionPlaceholders = {
  "Naprawy samochodow":
    "Np. Samochód nie odpala. Potrzebuję diagnostyki i naprawy.",
  "Naprawy rowerow":
    "Np. Przerzutki przeskakują podczas jazdy. Potrzebuję regulacji lub wymiany linki.",
  "Naprawy AGD i RTV":
    "Np. Pralka nie odprowadza wody. Potrzebuję diagnozy i naprawy.",
  Sprzatanie:
    "Np. Potrzebuję sprzątania mieszkania po remoncie.",
  "Prace ogrodowe":
    "Np. Potrzebuję skoszenia trawy i przycięcia żywopłotu.",
  Przeprowadzki:
    "Np. Potrzebuję transportu mebli z Mokotowa na Pragę.",
  "Opieka nad zwierzetami":
    "Np. Potrzebuję opieki nad psem w weekend.",
  "Inna usluga":
    "Np. Opisz dokładnie, jakiej pomocy potrzebujesz."
};

const defaultDescriptionPlaceholder =
  "Np. Opisz problem, miejsce wykonania usługi i oczekiwany termin.";
const providerDescriptionPlaceholders = {
  "Naprawy samochodow":
    "Np. Oferuję diagnostykę, naprawy silnika, hamulców i zawieszenia.",
  "Naprawy rowerow":
    "Np. Oferuję regulację przerzutek, hamulców i podstawowe naprawy rowerów.",
  "Naprawy AGD i RTV":
    "Np. Oferuję diagnozę i naprawy pralek, lodówek oraz drobnego AGD.",
  Sprzatanie:
    "Np. Oferuję sprzątanie mieszkań po remoncie, generalne porządki i regularne sprzątanie.",
  "Prace ogrodowe":
    "Np. Oferuję koszenie trawy, pielęgnację ogrodu i przycinanie żywopłotów.",
  Przeprowadzki:
    "Np. Oferuję transport mebli, noszenie rzeczy i pomoc przy przeprowadzkach.",
  "Opieka nad zwierzetami":
    "Np. Oferuję spacery z psami, opiekę podczas wyjazdów i karmienie zwierząt.",
  "Inna usluga":
    "Np. Opisz konkretnie, jakie usługi oferujesz i dla kogo."
};

const defaultProviderDescriptionPlaceholder =
  "Np. Opisz zakres usług, doświadczenie i obszar działania.";


function updateDescriptionPlaceholder() {
  if (!categorySelect || !description) {
    return;
  }

  description.placeholder =
    descriptionPlaceholders[categorySelect.value] ||
    defaultDescriptionPlaceholder;
}

if (categorySelect && description) {
  updateDescriptionPlaceholder();
  categorySelect.addEventListener("change", updateDescriptionPlaceholder);
}

function updateProviderDescriptionPlaceholder() {
  if (!providerCategorySelect || !providerDescription) {
    return;
  }

  const selectedService = window.FIX_TAXONOMY?.services?.find(
    service => service.path === providerCategorySelect.value
  );
  providerDescription.placeholder = selectedService
    ? selectedService.exampleOffer
    : providerDescriptionPlaceholders[providerCategorySelect.value] ||
      defaultProviderDescriptionPlaceholder;
}

if (providerCategorySelect && providerDescription) {
  updateProviderDescriptionPlaceholder();
  providerCategorySelect.addEventListener(
    "change",
    updateProviderDescriptionPlaceholder
  );
}

if (providerButton && providerSection) {
  providerButton.addEventListener("click", () => {
    providerSection.hidden = false;
    providerSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

if (closeProviderFormButton && providerSection) {
  closeProviderFormButton.addEventListener("click", () => {
    if (providerForm) {
      providerForm.reset();
    updateProviderDescriptionPlaceholder();
    }

    if (providerFormMessage) {
      providerFormMessage.textContent = "";
    }

    updateProviderDescriptionPlaceholder();
    providerSection.hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if (requestForm) {
  let savingJob = false;

  requestForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (savingJob || !requestForm.reportValidity()) {
      return;
    }

    const f = requestForm.elements;

    const category = f.category.value.trim();
    const text = f.description.value.trim();
    const location = f.location.value.trim();

    const separator = location.indexOf(",");

    const city = (
      separator < 0
        ? location
        : location.slice(0, separator)
    ).trim();

    const district = separator < 0
      ? null
      : location.slice(separator + 1).trim() || null;

    if (!category || text.length < 20 || !city) {
      formMessage.textContent =
        "Wybierz kategorię, wpisz opis minimum 20 znaków i miejscowość.";
      return;
    }

    const amount = f.budget.value
      .trim()
      .replace(/\s*PLN$/i, "")
      .trim();

    let budget = null;

    if (amount) {
      if (!/^\d+(?:[.,]\d{1,2})?$/.test(amount)) {
        formMessage.textContent =
          "Wpisz jedną kwotę, np. 20, 50, 100 lub 20,50.";
        f.budget.focus();
        return;
      }

      budget = Number(amount.replace(",", "."));

      if (!Number.isFinite(budget) || budget < 0) {
        formMessage.textContent =
          "Wpisz poprawną kwotę budżetu.";
        return;
      }
    }

    const submit =
      requestForm.querySelector('[type="submit"]');

    savingJob = true;

    if (submit) {
      submit.disabled = true;
    }

    formMessage.textContent = "Zapisywanie zlecenia...";

    try {
      const client = await window.fixSupabaseReady;

      if (!client) {
        formMessage.textContent =
          "Supabase nie jest gotowy. Odśwież stronę i sprawdź połączenie.";
        return;
      }

      const {
        data: authData,
        error: authError
      } = await client.auth.getUser();

      if (authError || !authData.user) {
        formMessage.textContent =
          "Zaloguj się w zakładce Konto przed dodaniem zlecenia.";
        return;
      }

      const { data, error } = await client
        .from("jobs")
        .insert({
          category,
          description: text,
          city,
          district,
          budget
        })
        .select("id")
        .single();

      if (error) {
        formMessage.textContent =
          "Zapis nie został potwierdzony. Kod błędu: " +
          (error.code || "brak") +
          ". Zachowano wpisane dane.";
        return;
      }

      requestForm.reset();
      updateDescriptionPlaceholder();

      formMessage.textContent =
        "Zlecenie zapisane w bazie. ID: " + data.id;
    } catch (error) {
      formMessage.textContent =
        "Zapis nie został potwierdzony. Sprawdź połączenie. " +
        "Zachowano wpisane dane; przed ponowieniem sprawdź bazę.";
    } finally {
      savingJob = false;

      if (submit) {
        submit.disabled = false;
      }
    }
  });
}

if (providerForm) {
  providerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!providerForm.checkValidity()) {
      providerForm.reportValidity();
      return;
    }

    const providerName = providerForm.elements.providerName.value;
    const preview = document.querySelector("#provider-preview");
    const f = providerForm.elements;

    if (preview) {
      preview.replaceChildren();
      const title = document.createElement("h3");
      title.textContent = "Podgląd testowej oferty";
      preview.append(title);

      const fields = [
        ["Wykonawca", providerName],
        ["Kategoria", f.providerCategory.value],
        ["Lokalizacja", f.providerLocation.value],
        ["Dojazd", f.providerArea.selectedOptions[0].textContent],
        ["Opis", f.providerDescription.value]
      ];

      fields.forEach(([label, value]) => {
        const row = document.createElement("p");
        row.textContent = label + ": " + value;
        row.style.whiteSpace = "pre-wrap";
        row.style.overflowWrap = "anywhere";
        preview.append(row);
      });
      preview.hidden = false;
    }

    providerFormMessage.textContent =
      `Dziękujemy. Testowa oferta wykonawcy "${providerName}" została przygotowana. ` +
      "Oferta nie jest jeszcze zapisywana w bazie.";

    providerForm.reset();
    updateProviderDescriptionPlaceholder();
  });
}


/* Wspólny katalog usług — źródło dla kart i obu formularzy. */
(function renderSharedServiceCatalog() {
  const catalog = window.FIX_TAXONOMY;
  if (!catalog) return;

  const requestSelect = document.querySelector("#category");
  const providerSelect = document.querySelector("#provider-category");
  const grid = document.querySelector("#uslugi .service-grid");
  if (!requestSelect || !providerSelect || !grid) return;

  function fillSelect(select, firstLabel) {
    select.replaceChildren(new Option(firstLabel, ""));
    catalog.groups.forEach(group => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.name;
      group.categories.forEach(category => {
        category.services.forEach(([serviceName]) => {
          const value = [group.name, category.name, serviceName].join(" / ");
          optgroup.append(new Option(category.name + " — " + serviceName, value));
        });
      });
      select.append(optgroup);
    });
  }
  fillSelect(requestSelect, "Wybierz usługę");
  fillSelect(providerSelect, "Wybierz usługę");

  grid.replaceChildren();
  catalog.groups.forEach(group => {
    const article = document.createElement("article");
    article.className = "service-card";
    const details = document.createElement("details");
    details.className = "service-details";
    const summary = document.createElement("summary");
    const heading = document.createElement("h3");
    heading.textContent = group.name;
    summary.append(heading);
    details.append(summary);

    group.categories.forEach(category => {
      const subcategory = document.createElement("details");
      subcategory.className = "service-subcategory";
      const subheading = document.createElement("summary");
      subheading.textContent = category.name;
      subcategory.append(subheading);
      if (category.note) {
        const note = document.createElement("p");
        note.className = "service-hint";
        note.textContent = category.note;
        subcategory.append(note);
      }
      const options = document.createElement("div");
      options.className = "service-options";
      category.services.forEach(([serviceName]) => {
        const link = document.createElement("a");
        link.className = "service-option";
        link.href = "#dodaj-zlecenie";
        link.dataset.serviceCategory = [group.name, category.name, serviceName].join(" / ");
        link.dataset.serviceName = serviceName;
        link.textContent = serviceName;
        options.append(link);
      });
      subcategory.append(options);
      details.append(subcategory);
    });
    article.append(details);
    grid.append(article);
  });

  document.querySelectorAll(".service-details").forEach(panel => {
    panel.addEventListener("toggle", () => {
      if (!panel.open) return;
      document.querySelectorAll(".service-details").forEach(other => {
        if (other !== panel) other.open = false;
      });
    });
  });

  function setPlaceholder(select, textarea, fallback) {
    if (!select || !textarea) return;
    const selected = catalog.services.find(service => service.path === select.value);
    textarea.placeholder = selected
      ? (select === requestSelect ? selected.exampleRequest : selected.exampleOffer)
      : fallback;
  }
  requestSelect.addEventListener("change", () =>
    setPlaceholder(requestSelect, description, defaultDescriptionPlaceholder));
  providerSelect.addEventListener("change", () =>
    setPlaceholder(providerSelect, providerDescription, defaultProviderDescriptionPlaceholder));
})();

// Wyszukiwanie kategorii
const searchForm = document.querySelector("#service-search-form");
const searchInput = document.querySelector("#service-search");
const searchClear = document.querySelector("#clear-service-search");
const searchSection = document.querySelector("#uslugi");
const searchCards = [...document.querySelectorAll("#uslugi .service-card")];

if (searchForm && searchInput && searchClear && searchSection) {
  const status = document.createElement("p");
  status.className = "message";
  status.setAttribute("role", "status");
  searchSection.append(status);

  const normalize = text => text.toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/ł/g, "l").trim();

  function filterCategories() {
    const query = normalize(searchInput.value);
    const words = query.split(/\s+/).filter(Boolean);
    let count = 0;

    searchCards.forEach(card => {
      const text = normalize(card.textContent);
      card.hidden = !words.every(word => text.includes(word));
      if (!card.hidden) count++;
    });

    searchClear.hidden = searchInput.value.length === 0;
    status.textContent = !query ? "" : count
      ? `Pasujące kategorie: ${count}.`
      : "Brak pasujących kategorii.";
  }

  searchInput.addEventListener("input", filterCategories);
  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    filterCategories();
    searchInput.focus();
  });

  searchForm.addEventListener("submit", event => {
    event.preventDefault();
    filterCategories();
    searchInput.blur();
    searchSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  filterCategories();
}

// Rozwijane kategorie i wybór usługi
const categoryPanels = document.querySelectorAll(".service-details");

categoryPanels.forEach(panel => {
  panel.addEventListener("toggle", () => {
    if (!panel.open) return;
    categoryPanels.forEach(other => {
      if (other !== panel && other.open) other.open = false;
    });
  });
});

const chosenServiceNote = document.createElement("p");
chosenServiceNote.className = "field-help";
chosenServiceNote.setAttribute("role", "status");
if (categorySelect) categorySelect.after(chosenServiceNote);

document.querySelectorAll(".service-option").forEach(link => {
  link.addEventListener("click", () => {
    const selectedPath = link.dataset.serviceCategory;
    if (categorySelect) {
      categorySelect.value = selectedPath;
      categorySelect.dispatchEvent(new Event("change"));
    }
    if (providerCategorySelect) {
      providerCategorySelect.value = selectedPath;
      providerCategorySelect.dispatchEvent(new Event("change"));
    }
    chosenServiceNote.textContent =
      "Wybrana usługa: " + link.dataset.serviceName;
  });
});

if (categorySelect) {
  categorySelect.addEventListener("change", () => {
    chosenServiceNote.textContent = "";
  });
}

if (requestForm) {
  requestForm.addEventListener("reset", () => {
    chosenServiceNote.textContent = "";
  });
}
