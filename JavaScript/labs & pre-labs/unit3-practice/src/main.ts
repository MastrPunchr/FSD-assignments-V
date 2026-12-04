// The Product Manager page. You do not need to change this file.
// It shows the records, and calls the functions in lesson1/shop-api.ts when you click.

import { API_ORIGIN } from './config.ts';
import { listProducts, createProduct, updatePrice, deleteProduct } from '../lesson1/shop-api.ts';
import type { ProductRecord } from './products.ts';

const status = document.querySelector<HTMLParagraphElement>('#status');
const tbody = document.querySelector<HTMLTableSectionElement>('#products');
const form = document.querySelector<HTMLFormElement>('#add-form');
const categorySelect = document.querySelector<HTMLSelectElement>('#category');
if (!status || !tbody || !form || !categorySelect) {
  throw new Error('The page is missing an element. Did index.html change?');
}

function showStatus(text: string, isError = false): void {
  status!.textContent = text;
  status!.className = isError ? 'error' : '';
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function cell(text: string): HTMLTableCellElement {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

function renderRow(record: ProductRecord): HTMLTableRowElement {
  const row = document.createElement('tr');
  row.append(
    cell(String(record.data.name)),
    cell('$' + record.data.price),
    cell(String(record.data.category)),
    cell(record.data.in_stock === undefined ? 'undefined' : record.data.in_stock ? 'Yes' : 'No'),
  );

  const actions = document.createElement('td');
  const priceInput = document.createElement('input');
  priceInput.type = 'number';
  priceInput.step = '0.01';
  priceInput.value = String(record.data.price);
  const priceButton = document.createElement('button');
  priceButton.textContent = 'Set price';
  priceButton.addEventListener('click', async () => {
    try {
      await updatePrice(record.id, Number(priceInput.value));
      showStatus(`Updated ${record.data.name}.`);
      await loadProducts();
    } catch (error) {
      showStatus(`Could not update the price. ${errorText(error)}`, true);
    }
  });
  const deleteButton = document.createElement('button');
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', async () => {
    try {
      await deleteProduct(record.id);
      showStatus(`Deleted ${record.data.name}.`);
      await loadProducts();
    } catch (error) {
      showStatus(`Could not delete the product. ${errorText(error)}`, true);
    }
  });
  actions.append(priceInput, priceButton, deleteButton);
  row.append(actions);
  return row;
}

async function loadProducts(): Promise<void> {
  try {
    const records = await listProducts();
    tbody!.replaceChildren(...records.map(renderRow));
  } catch (error) {
    tbody!.replaceChildren();
    showStatus(`Could not load the products. ${errorText(error)}`, true);
  }
}

async function loadCategories(): Promise<void> {
  try {
    const response = await fetch(`${API_ORIGIN}/api/categories`);
    const body = await response.json();
    for (const name of body.data) {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      categorySelect!.append(option);
    }
  } catch (error) {
    showStatus(`Could not load the categories. ${errorText(error)}`, true);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(form);
  try {
    const record = await createProduct({
      name: String(data.get('name')),
      price: Number(data.get('price')),
      category: String(data.get('category')),
      in_stock: data.get('in_stock') === 'on',
    });
    showStatus(`Added ${record.data.name}.`);
    form.reset();
    await loadProducts();
  } catch (error) {
    showStatus(`Could not add the product. ${errorText(error)}`, true);
  }
});

showStatus('Loading...');
await loadCategories();
await loadProducts();
if (!status.classList.contains('error')) showStatus('');
