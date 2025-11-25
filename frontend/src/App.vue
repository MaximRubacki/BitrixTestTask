<template>
  <div style="max-width:1000px;margin:20px auto;font-family:Arial,Helvetica,sans-serif">
    <h1>Bitrix Companies Fetcher</h1>
    <div style="margin-bottom:10px;">
      <label>Limit: <input type="number" v-model.number="limit" min="1" /></label>
      <button @click="load" :disabled="loading" style="margin-left:8px">Load</button>
      <button @click="clear" style="margin-left:8px">Clear</button>
    </div>

    <div v-if="error" style="color:red;margin-bottom:10px">Error: {{ error }}</div>
    <div v-if="loading">Loading... please wait (fetches pages from Bitrix)</div>

    <div v-if="companies.length">
      <div style="margin-bottom:8px">Total: {{ companies.length }}</div>
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr>
            <th style="border:1px solid #ddd;padding:6px">ID</th>
            <th style="border:1px solid #ddd;padding:6px">Title</th>
            <th style="border:1px solid #ddd;padding:6px">Phones</th>
            <th style="border:1px solid #ddd;padding:6px">Emails</th>
            <th style="border:1px solid #ddd;padding:6px">Address</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in visible" :key="c.ID">
            <td style="border:1px solid #eee;padding:6px">{{c.ID}}</td>
            <td style="border:1px solid #eee;padding:6px">{{c.TITLE}}</td>
            <td style="border:1px solid #eee;padding:6px">{{formatPhones(c.PHONE)}}</td>
            <td style="border:1px solid #eee;padding:6px">{{formatEmails(c.EMAIL)}}</td>
            <td style="border:1px solid #eee;padding:6px">{{c.ADDRESS}}</td>
          </tr>
        </tbody>
      </table>

      <div style="margin-top:10px">
        <button @click="prev" :disabled="page===1">Prev</button>
        <span style="margin:0 8px">Page {{page}} / {{pages}}</span>
        <button @click="next" :disabled="page===pages">Next</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue';
export default {
  setup() {
    const companies = ref([]);
    const loading = ref(false);
    const error = ref(null);
    const limit = ref(10000);
    const page = ref(1);
    const perPage = 100;

    const pages = computed(() => Math.max(1, Math.ceil(companies.value.length / perPage)));
    const visible = computed(() => {
      const s = (page.value-1)*perPage;
      return companies.value.slice(s, s+perPage);
    });

    async function load() {
      loading.value = true;
      error.value = null;
      companies.value = [];
      try {
        const res = await fetch(`/api/companies?limit=${limit.value}`);
        const j = await res.json();
        if (!j.ok) throw new Error(j.error || 'Unknown error');
        companies.value = j.data || [];
        page.value = 1;
      } catch (e) {
        error.value = e.message;
      } finally {
        loading.value = false;
      }
    }

    function clear() { companies.value = []; page.value = 1; error.value = null; }

    function prev(){ if(page.value>1) page.value--; }
    function next(){ if(page.value<pages.value) page.value++; }

    function formatPhones(p){
      if(!p) return '';
      if(Array.isArray(p)) return p.map(x=>x.VALUE).join(', ');
      return (p.VALUE||p).toString();
    }
    function formatEmails(e){
      if(!e) return '';
      if(Array.isArray(e)) return e.map(x=>x.VALUE).join(', ');
      return (e.VALUE||e).toString();
    }

    return { companies, loading, error, limit, load, page, pages, visible, prev, next, clear, formatPhones, formatEmails };
  }
}
</script>
