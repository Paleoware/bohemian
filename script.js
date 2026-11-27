const menuData = window.territorioBohemianMenu;
    const menuPages = [
      { title: "Desayunos", categories: ["DESAYUNOS Y MERIENDAS", "PEQUEÑAS MERIENDAS", "BRUNCH"] },
      { title: "Café y bebidas", categories: ["INFUSIONES- CAFE", "Limonada/smoothie/licuados", "TRAGOS", "Gaseosas / Aguas", "Cerveza Artesanal"] },
      { title: "Pastelería y pan", categories: ["CAKE POSTRES", "COOKIES y MAS", "ROLL Y MAS", "ALFAJORES", "BUDINES", "Para Regalar", "Opciones Dulces Vegan"] },
      { title: "Comidas", categories: ["ENSALADAS", "SANDWICH", "BRUSCHETTAS", "OTROS PLATOS", "PICADAS"] },
      { title: "Sin TACC", categories: ["SIN TACC- By Territorio"] }
    ];
    const categorizedNames = menuPages.flatMap((page) => page.categories);
    const menuTabs = document.getElementById("menu-tabs");
    const pageTitle = document.getElementById("menu-page-title");
    const pageCount = document.getElementById("menu-page-count");
    const pageContent = document.getElementById("menu-page-content");
    const previousButton = document.getElementById("menu-previous");
    const nextButton = document.getElementById("menu-next");

    if (!Array.isArray(menuData)) {
      throw new Error("No se pudo cargar la carta de Territorio Bohemian.");
    }

    const categoryByName = new Map(menuData.map((category) => [category.category, category]));
    if (
      categorizedNames.length !== menuData.length ||
      new Set(categorizedNames).size !== menuData.length ||
      menuData.some((category) => !categorizedNames.includes(category.category))
    ) {
      throw new Error("La carta contiene categorías sin asignar a una página.");
    }

    function renderCategory(category) {
      const section = document.createElement("section");
      section.className = "menu-category";
      const heading = document.createElement("h4");
      heading.textContent = category.category;
      section.appendChild(heading);
      const items = document.createElement("ul");
      items.className = "menu-items";

      category.items.filter((item) => item.name).forEach((item) => {
        if (!item.price) {
          throw new Error("Hay un producto de la carta sin precio publicado.");
        }

        const row = document.createElement("li");
        row.className = "menu-item";

        const copy = document.createElement("div");
        copy.className = "menu-item-copy";

        const name = document.createElement("strong");
        name.textContent = item.name;
        copy.appendChild(name);

        const description = item.description || "";
        if (description) {
          const note = document.createElement("p");
          note.textContent = description;
          copy.appendChild(note);
        }

        const price = document.createElement("span");
        price.className = "menu-price";
        price.textContent = item.price;

        row.append(copy, price);
        items.appendChild(row);
      });

      section.appendChild(items);
      return section;
    }

    const tabButtons = menuPages.map((page, index) => {
      const button = document.createElement("button");
      button.className = "menu-tab";
      button.type = "button";
      button.id = `menu-tab-${index + 1}`;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", "menu-page-content");
      button.setAttribute("aria-selected", "false");
      button.tabIndex = -1;
      button.textContent = page.title;
      button.addEventListener("click", () => renderPage(index));
      button.addEventListener("keydown", (event) => {
        let nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % menuPages.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + menuPages.length) % menuPages.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = menuPages.length - 1;
        else return;
        event.preventDefault();
        tabButtons[nextIndex].focus();
        renderPage(nextIndex);
      });
      menuTabs.appendChild(button);
      return button;
    });

    function renderPage(index) {
      const page = menuPages[index];
      pageTitle.textContent = page.title;
      pageCount.textContent = `${index + 1} / ${menuPages.length} páginas`;
      pageContent.setAttribute("aria-labelledby", `menu-tab-${index + 1}`);
      pageContent.replaceChildren(...page.categories.map((name) => {
        const category = categoryByName.get(name);
        if (!category) {
          throw new Error(`No se encontró la categoría "${name}" en la carta.`);
        }
        return renderCategory(category);
      }));

      tabButtons.forEach((button, buttonIndex) => {
        const selected = buttonIndex === index;
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      previousButton.disabled = index === 0;
      nextButton.disabled = index === menuPages.length - 1;
      previousButton.setAttribute(
        "aria-label",
        index === 0 ? "Ya estás en la primera página" : `Ir a la página ${index} de ${menuPages.length}`
      );
      nextButton.setAttribute(
        "aria-label",
        index === menuPages.length - 1 ? "Ya estás en la última página" : `Ir a la página ${index + 2} de ${menuPages.length}`
      );
    }

    previousButton.addEventListener("click", () => {
      const currentIndex = tabButtons.findIndex((button) => button.getAttribute("aria-selected") === "true");
      if (currentIndex > 0) renderPage(currentIndex - 1);
    });
    nextButton.addEventListener("click", () => {
      const currentIndex = tabButtons.findIndex((button) => button.getAttribute("aria-selected") === "true");
      if (currentIndex < menuPages.length - 1) renderPage(currentIndex + 1);
    });
    renderPage(0);
