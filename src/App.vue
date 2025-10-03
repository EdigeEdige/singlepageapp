<template>
  <div id="app">
    <div class="container-fluid py-4">
      <div class="row">
        <div class="col">
          <h1 class="text-center mb-4">Система управления деталями автомобиля</h1>
          <CarPartsTable />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CarPartsTable from './components/CarPartsTable.vue'
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}

body {
  background-color: #f8f9fa;
}
</style>
