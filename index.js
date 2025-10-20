class Todo {
  selectors = {
    root: "[data-js-movies]",
    newMoviForm: "[data-js-movies-new-movi]",
    newMoviInput: "[data-js-movies-new-movi-input]",
    searchMoviForm: "[data-js-movies-search-movi-form]",
    searchMoviInput: "[data-js-movies-search-movi-input]",
    totalMovi: "[data-js-movies-total-movi]",
    deleteAllButton: "[data-js-movies-delete-all-button]",
    list: "[data-js-movies-list]",
    item: "[data-js-movies-item]",
    itemCheckbox: "[data-js-movies-item-checkbox]",
    itemLabel: "[data-js-movies-item-label]",
    itemDeleteButton: "[data-js-movies-item-delete-button]",
    emptyMessage: "[data-js-movies-empty-message]",
  };

  stateClasses = {
    isVisible: "is-visible",
    isDisappearing: "is-disappearing",
  };

  localStorageKey = "movies-items";

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);
    this.newMoviFormElement = this.rootElement.querySelector(
      this.selectors.newMoviForm
    );
    this.newMoviInputElement = this.rootElement.querySelector(
      this.selectors.newMoviInput
    );
    this.searchMoviFormElement = this.rootElement.querySelector(
      this.selectors.searchMoviForm
    );
    this.searchMoviInputElement = this.rootElement.querySelector(
      this.selectors.searchMoviInput
    );
    this.totalMoviElement = this.rootElement.querySelector(
      this.selectors.totalMovi
    );
    this.deleteAllButtonElement = this.rootElement.querySelector(
      this.selectors.deleteAllButton
    );
    this.listElement = this.rootElement.querySelector(this.selectors.list);

    this.emptyMessageElement = this.rootElement.querySelector(
      this.selectors.emptyMessage
    );

    this.state = {
      items: this.getItemsFromLocalStorage(),
      filteredItems: null,
      searchQuery: "",
    };
    this.render();
    this.bindEvents();
  }

  getItemsFromLocalStorage() {
    const rawData = localStorage.getItem(this.localStorageKey);

    if (!rawData) {
      return [];
    }

    try {
      const parsedData = JSON.parse(rawData);

      return Array.isArray(parsedData) ? parsedData : [];
    } catch {
      console.error("Todo Items parse error");
      return [];
    }
  }

  saveItemsToLocalStorage() {
    localStorage.setItem(
      this.localStorageKey,
      JSON.stringify(this.state.items)
    );
  }

  render() {
    this.totalMoviElement.textContent = this.state.items.length;

    // Проверяем существование элемента перед работой с ним
    if (this.deleteAllButtonElement) {
      this.deleteAllButtonElement.classList.toggle(
        this.stateClasses.isVisible,
        this.state.items.length > 0
      );
    }

    const items = this.state.filteredItems ?? this.state.items;

    this.listElement.innerHTML = items
      .map(
        ({ id, title, isChecked }) => `
        <li class="movies__item movies-item" data-js-movies-item>
            <input class="movies-item__checkbox" id="${id}" type="checkbox" ${
          isChecked ? "checked" : ""
        } data-js-movies-item-checkbox>
              <label  class="movies-item__label" for="${id}" data-js-movies-item-label>
                  ${title}
              </label>
                <button class="movies-item__delete-btn" type="button" aria-label="Delete" title="Delete"
                data-js-movies-item-delete-button>
                    <svg width="23" height="23" viewBox="0 0 23 23" fill="#F3F6F9"
                    xmlns="http://www.w3.org/2000/svg">
                        <path
                        d="M22.3575 3.74463L14.6021 11.5L22.3575 19.2554C22.7689 19.6667 23 20.2247 23 20.8064C23 21.3882 22.7689 21.9462 22.3575 22.3575C21.9462 22.7689 21.3882 23 20.8064 23C20.2247 23 19.6667 22.7689 19.2554 22.3575L11.5 14.6022L3.74463 22.3575C3.33326 22.7689 2.77532 23 2.19355 23C1.61179 23 1.05385 22.7689 0.642476 22.3575C0.231106 21.9462 7.3961e-07 21.3882 7.3961e-07 20.8064C7.3961e-07 20.2247 0.231106 19.6667 0.642476 19.2554L8.39785 11.5L0.642476 3.74463C0.231106 3.33326 0 2.77532 0 2.19355C0 1.61179 0.231106 1.05385 0.642476 0.642477C1.05385 0.231106 1.61178 7.3961e-07 2.19355 7.3961e-07C2.77532 7.3961e-07 3.33326 0.231106 3.74463 0.642477L11.5 8.39785L19.2554 0.642477C19.6667 0.231106 20.2247 0 20.8064 0C21.3882 0 21.9462 0.231106 22.3575 0.642477C22.7689 1.05385 23 1.61178 23 2.19355C23 2.77532 22.7689 3.33326 22.3575 3.74463Z"
                        fill="#F3F6F9" />
                    </svg>
                </button>
          </li>
    `
      )
      .join("");

    const isEmptyFilteredItems = this.state.filteredItems?.length === 0;
    const isEmptyItems = this.state.items.length === 0;

    // Проверяем существование элемента перед работой с ним
    if (this.emptyMessageElement) {
      this.emptyMessageElement.textContent = isEmptyFilteredItems
        ? "Tasks not found"
        : isEmptyItems
        ? "There are no tasks yet"
        : "";
    }
  }

  addItem(title) {
    this.state.items.push({
      id: crypto?.randomUUID() ?? Date.now().toString(),
      title,
      isChecked: false,
    });

    this.saveItemsToLocalStorage();
    this.render();
  }

  deleteItem(id) {
    this.state.items = this.state.items.filter((item) => item.id !== id);
    this.saveItemsToLocalStorage();
    this.render();
  }

  toggleCheckedState(id) {
    this.state.items = this.state.items.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          isChecked: !item.isChecked,
        };
      }

      return item;
    });
    this.saveItemsToLocalStorage();
    this.render();
  }

  filter() {
    const queryFormatted = this.state.searchQuery.toLowerCase();

    this.state.filteredItems = this.state.items.filter(({ title }) => {
      const titleFormatted = title.toLowerCase();

      return titleFormatted.includes(queryFormatted);
    });
    this.render();
  }

  resetFilter() {
    this.state.filteredItems = null;
    this.state.searchQuery = "";
    this.render();
  }

  onNewTaskFormSubmit = (event) => {
    event.preventDefault();

    const newMoviItemTitle = this.newMoviInputElement.value;

    if (newMoviItemTitle.trim().length > 0) {
      this.addItem(newMoviItemTitle);
      this.resetFilter();
      this.newMoviInputElement.value = "";

      this.newMoviInputElement.focus();
    }
  };

  onSearchTaskFormSubmit = (event) => {
    event.preventDefault();
  };

  onSearchTaskInputChange = (event) => {
    const value = event.target.value.trim();

    if (value.length > 0) {
      this.state.searchQuery = value;
      this.filter();
    } else {
      this.resetFilter();
    }
  };

  onDeleteAllButtonClick = () => {
    const isConfirmed = confirm("Are you sure you want to delete all?");

    if (isConfirmed) {
      this.state.items = [];
      this.saveItemsToLocalStorage();
      this.render();
    }
  };

  onClick = (event) => {
    if (event.target.matches(this.selectors.itemDeleteButton)) {
      const itemElement = event.target.closest(this.selectors.item);
      const itemCheckboxElement = itemElement.querySelector(
        this.selectors.itemCheckbox
      );

      itemElement.classList.add(this.stateClasses.isDisappearing);

      setTimeout(() => {
        this.deleteItem(itemCheckboxElement.id);
      }, 400);
    }
  };

  onChange = (event) => {
    if (event.target.matches(this.selectors.itemCheckbox)) {
      this.toggleCheckedState(event.target.id);
    }
  };

  bindEvents() {
    this.newMoviFormElement.addEventListener(
      "submit",
      this.onNewTaskFormSubmit
    );

    this.searchMoviFormElement.addEventListener(
      "submit",
      this.onSearchTaskFormSubmit
    );

    this.searchMoviInputElement.addEventListener(
      "input",
      this.onSearchTaskInputChange
    );

    this.deleteAllButtonElement.addEventListener(
      "click",
      this.onDeleteAllButtonClick
    );

    this.listElement.addEventListener("click", this.onClick);

    this.listElement.addEventListener("change", this.onChange);
  }
}

new Todo();
