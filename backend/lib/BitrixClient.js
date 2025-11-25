const axios = require('axios');

class BitrixClient {
  /**
   * @param {string} baseUrl - базовый URL вебхука Bitrix24 (например https://domain.bitrix24.ru/rest/1/XXXXXXXX)
   * @param {object} options
   */
  constructor(baseUrl, options = {}) {
    if (!baseUrl) throw new Error('BITRIX webhook base URL required');
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.axios = axios.create({ timeout: options.timeout || 20000 });
    this.requestDelay = options.requestDelay || 120;
    this.pageSize = options.pageSize || 50;
  }

  methodUrl(method) {
    return `${this.baseUrl}/${method}.json`;
  }

  async callMethod(method, params = {}) {
    const url = this.methodUrl(method);
    try {
      const res = await this.axios.get(url, { params });
      if (res.data && res.data.error) {
        throw new Error(res.data.error_description || res.data.error);
      }
      return res.data;
    } catch (err) {
      throw new Error(`Bitrix call failed (${method}): ${err.message}`);
    }
  }

  async getCompanies(limit = 10000) {
    const all = [];
    let start = 0;
    while (all.length < limit) {
      const params = {
        start,
        order: { ID: 'ASC' },
        select: ['ID', 'TITLE', 'PHONE', 'EMAIL', 'ADDRESS']
      };
      const data = await this.callMethod('crm.company.list', params);
      const items = Array.isArray(data.result) ? data.result : [];
      if (!items.length) break;
      all.push(...items);
      start += items.length;
      if (items.length < this.pageSize) break;
      await this.sleep(this.requestDelay);
      if (start > 200000) break;
    }
    return all.slice(0, limit);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = BitrixClient;
