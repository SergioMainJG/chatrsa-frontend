<template>
  <RouterView />
</template>
<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}
h2 {
  color: #333;
  margin-bottom: 30px;
  font-size: 24px;
  font-weight: 600;
}
label {
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-weight: 600;
  font-size: 14px;
}

input[type='text'],
input[type='password'] {
  width: 100%;
  padding: 15px;
  border: 2px solid #e1e5ee;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: #f8f9fa;
}

input[type='text']:focus,
input[type='password']:focus {
  border-color: #667eea;
  background: white;
  outline: none;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

@media (max-width: 768px) {
  h2 {
    font-size: 22px;
    margin-bottom: 25px;
  }

  input[type='text'],
  input[type='password'] {
    padding: 14px;
    font-size: 15px;
  }
}

@media (max-width: 480px) {
  body {
    padding: 15px;
  }
  h2 {
    font-size: 20px;
    margin-bottom: 20px;
  }
  label {
    font-size: 13px;
    margin-bottom: 6px;
  }

  input[type='text'],
  input[type='password'] {
    padding: 12px;
    font-size: 14px;
    border-radius: 8px;
  }
}

@media (max-width: 320px) {
  h2 {
    font-size: 18px;
  }
  input[type='text'],
  input[type='password'] {
    padding: 10px;
    font-size: 13px;
  }
}
</style>
<script setup lang="ts"></script>
