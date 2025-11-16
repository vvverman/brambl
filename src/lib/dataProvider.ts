import { fetchUtils } from 'ra-core';

const apiUrl = '/api/admin';
const httpClient = fetchUtils.fetchJson;

const transformGetOne = (json) => ({
  data: Array.isArray(json.data) ? json.data[0] : json.data,
});

const transformGetList = (json, page, perPage) => ({
  data: json.data,
  total: json.nextCursor ? page * perPage + 1 : page * perPage,
});

export const dataProvider = {
  getList: (resource, params) => {
    const { page, perPage } = params.pagination || { page: 1, perPage: 10 };
    const { field, order } = params.sort || { field: 'id', order: 'ASC' };
    const query = new URLSearchParams({
      _sort: field,
      _order: order,
      _page: String(page),
      _limit: String(perPage),
    });
    const url = `${apiUrl}/${resource}?${query.toString()}`;
    return httpClient(url).then(({ json }) => transformGetList(json, page, perPage));
  },

  getOne: (resource, params) =>
    httpClient(`${apiUrl}/${resource}/${params.id}`).then(({ json }) => transformGetOne(json)),

  getMany: (resource, params) => {
    // форма запроса для getMany (если в API есть такой эндпоинт)
    // пример: ?ids=1,2,3
    const query = new URLSearchParams({
      ids: params.ids.join(','),
    });
    const url = `${apiUrl}/${resource}?${query.toString()}`;
    return httpClient(url).then(({ json }) => ({ data: json.data }));
  },

  create: (resource, params) =>
    httpClient(`${apiUrl}/${resource}`, {
      method: 'POST',
      body: JSON.stringify(params.data),
      headers: new Headers({ 'Content-Type': 'application/json' }),
    }).then(({ json }) => ({ data: json })),

  update: (resource, params) =>
    httpClient(`${apiUrl}/${resource}/${params.id}`, {
      method: 'PUT',
      body: JSON.stringify(params.data),
      headers: new Headers({ 'Content-Type': 'application/json' }),
    }).then(({ json }) => ({ data: json })),

  delete: (resource, params) =>
    httpClient(`${apiUrl}/${resource}/${params.id}`, {
      method: 'DELETE',
    }).then(({ json }) => ({ data: json })),

  // Прочие методы можно добавить по необходимости (updateMany, deleteMany и т.д.)
};

