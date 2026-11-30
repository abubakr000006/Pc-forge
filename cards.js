/* PC FORGE — удобный каталог комплектующих */
(() => {
    "use strict";

    const parts = document.getElementById("parts");
    if (!parts) return;

    const icons = {
        "Процессор": "⚡",
        "Видеокарта": "🎮",
        "Материнская плата": "🧩",
        "Оперативная память": "💾",
        "SSD": "💿",
        "Блок питания": "🔋",
        "Корпус": "🖥️"
    };
    const labels = {
        "Процессор": "ПРОЦЕССОР",
        "Видеокарта": "ВИДЕОКАРТА",
        "Материнская плата": "МАТЕРИНСКАЯ ПЛАТА",
        "Оперативная память": "ОПЕРАТИВНАЯ ПАМЯТЬ",
        "SSD": "НАКОПИТЕЛЬ",
        "Блок питания": "БЛОК ПИТАНИЯ",
        "Корпус": "КОРПУС ПК"
    };

    function getData(option) {
        const text = option.textContent.trim();
        const separator = text.lastIndexOf("—");
        return {
            title: separator >= 0 ? text.slice(0, separator).trim() : text,
            price: separator >= 0 ? text.slice(separator + 1).trim() : "Цена не указана"
        };
    }

    function createCatalog(part) {
        if (part.dataset.catalogReady === "true") return;
        const select = part.querySelector("select");
        if (!select) return;

        const name = select.dataset.name || part.querySelector("label")?.textContent.trim() || "Комплектующее";
        part.dataset.catalogReady = "true";

        const toolbar = document.createElement("div");
        toolbar.className = "product-toolbar";
        const count = document.createElement("span");
        count.className = "product-count";
        const selected = document.createElement("span");
        selected.className = "product-selected";
        toolbar.append(count, selected);

        const search = document.createElement("input");
        search.className = "product-search";
        search.type = "search";
        search.placeholder = "⌕ Найти комплектующее...";
        search.setAttribute("aria-label", "Поиск: " + name);

        const grid = document.createElement("div");
        grid.className = "product-grid";

        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "catalog-toggle";
        let expanded = false;

        select.classList.add("product-native-select");
        select.insertAdjacentElement("afterend", toolbar);
        toolbar.insertAdjacentElement("afterend", search);
        search.insertAdjacentElement("afterend", grid);
        grid.insertAdjacentElement("afterend", toggle);

        function render() {
            const query = search.value.toLocaleLowerCase("ru-RU").trim();
            const options = [...select.options].filter(option =>
                getData(option).title.toLocaleLowerCase("ru-RU").includes(query)
            );
            const shown = (expanded || query) ? options : options.slice(0, 6);
            grid.replaceChildren();

            shown.forEach(option => {
                const data = getData(option);
                const active = option.value === select.value;
                const card = document.createElement("button");
                card.type = "button";
                card.className = "product-card" + (active ? " active" : "");
                card.setAttribute("aria-pressed", String(active));

                const icon = document.createElement("span");
                icon.className = "product-icon";
                icon.textContent = icons[name] || "⚙️";
                const category = document.createElement("span");
                category.className = "product-category";
                category.textContent = labels[name] || "КОМПЛЕКТУЮЩЕЕ";
                const title = document.createElement("span");
                title.className = "product-title";
                title.textContent = data.title;
                const footer = document.createElement("span");
                footer.className = "product-card-footer";
                const price = document.createElement("strong");
                price.className = "product-price";
                price.textContent = data.price;
                const badge = document.createElement("span");
                badge.className = "product-check";
                badge.textContent = active ? "✓" : "+";
                footer.append(price, badge);
                card.append(icon, category, title, footer);
                card.addEventListener("click", () => {
                    select.value = option.value;
                    select.dispatchEvent(new Event("change", { bubbles: true }));
                    render();
                });
                grid.append(card);
            });

            count.textContent = `Показано ${shown.length} из ${options.length}`;
            const current = select.options[select.selectedIndex];
            selected.textContent = current ? "Выбрано: " + getData(current).title : "Не выбрано";
            toggle.hidden = Boolean(query) || options.length <= 6;
            toggle.textContent = expanded ? "Свернуть каталог" : `Показать все модели (${options.length})`;
        }

        search.addEventListener("input", () => { expanded = false; render(); });
        toggle.addEventListener("click", () => { expanded = !expanded; render(); });
        select.addEventListener("change", render);
        new MutationObserver(render).observe(select, { childList: true, subtree: true });
        render();
    }

    function initialize() {
        parts.querySelectorAll(".part").forEach(createCatalog);
    }
    initialize();
    new MutationObserver(initialize).observe(parts, { childList: true, subtree: true });
})();
