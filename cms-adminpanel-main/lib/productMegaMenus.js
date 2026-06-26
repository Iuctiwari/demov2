import API from './api';

export async function listProductMegaMenus() {
  const response = await API.get('/admin/product-mega-menus');
  return response.data;
}

export async function getProductMegaMenu(id) {
  const response = await API.get(`/admin/product-mega-menus/${id}`);
  return response.data;
}

export async function getProductMegaMenuOptions() {
  const response = await API.get('/admin/product-mega-menus/options/all');
  return response.data;
}

export async function createProductMegaMenu(payload) {
  const response = await API.post('/admin/product-mega-menus', payload);
  return response.data;
}

export async function updateProductMegaMenu(id, payload) {
  const response = await API.put(`/admin/product-mega-menus/${id}`, payload);
  return response.data;
}

export async function saveProductMegaMenuSection(id, section, payload) {
  const response = await API.put(`/admin/product-mega-menus/${id}/${section}`, payload);
  return response.data;
}

export async function bindProductMegaMenu(id, payload) {
  const response = await API.put(`/admin/product-mega-menus/${id}/bind-menu-item`, payload);
  return response.data;
}

export async function duplicateProductMegaMenu(id, payload) {
  const response = await API.post(`/admin/product-mega-menus/${id}/duplicate`, payload);
  return response.data;
}

export async function publishProductMegaMenu(id) {
  const response = await API.post(`/admin/product-mega-menus/${id}/publish`);
  return response.data;
}

export async function unpublishProductMegaMenu(id) {
  const response = await API.post(`/admin/product-mega-menus/${id}/unpublish`);
  return response.data;
}

export async function deleteProductMegaMenu(id) {
  const response = await API.delete(`/admin/product-mega-menus/${id}`);
  return response.data;
}

export async function resolveProductMegaMenuPreview(payload) {
  const response = await API.post('/product-mega-menus/preview-resolve', payload);
  return response.data;
}
