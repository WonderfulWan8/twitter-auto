<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { api } from "./api/client";
import type { AppSettings, PostLog, Schedule } from "./types";

const loading = ref(false);
const message = ref("");
const settings = reactive<AppSettings>({
  timezone: "Asia/Shanghai",
  defaultPostStyle: "专业、简洁、偏实战",
  defaultLanguage: "zh-CN",
  targetAudience: "Web3 / AI / 独立开发者",
  avoidTopics: "政治争议、财务承诺、敏感攻击",
  enabled: true
});

const schedules = ref<Schedule[]>([]);
const logs = ref<PostLog[]>([]);

const newSchedule = reactive({
  name: "",
  dailyTime: "10:00",
  topic: "",
  promptHint: "",
  active: true,
  maxLength: 260,
  includeHashtags: true
});

async function loadAll() {
  loading.value = true;
  try {
    const [s, list, history] = await Promise.all([api.getSettings(), api.getSchedules(), api.getLogs(100)]);
    Object.assign(settings, s);
    schedules.value = list;
    logs.value = history;
  } finally {
    loading.value = false;
  }
}

async function saveSettings() {
  await api.saveSettings({ ...settings });
  message.value = "全局设置已保存";
}

async function createSchedule() {
  if (!newSchedule.name || !newSchedule.topic) {
    message.value = "请填写任务名称和主题";
    return;
  }

  await api.createSchedule({ ...newSchedule });
  Object.assign(newSchedule, {
    name: "",
    dailyTime: "10:00",
    topic: "",
    promptHint: "",
    active: true,
    maxLength: 260,
    includeHashtags: true
  });
  await loadAll();
  message.value = "定时任务已创建";
}

async function toggleSchedule(item: Schedule) {
  await api.updateSchedule(item.id, {
    name: item.name,
    dailyTime: item.dailyTime,
    topic: item.topic,
    promptHint: item.promptHint,
    active: !item.active,
    maxLength: item.maxLength,
    includeHashtags: item.includeHashtags
  });
  await loadAll();
}

async function runNow(item: Schedule) {
  await api.runNow(item.id);
  await loadAll();
  message.value = `已触发立即执行: ${item.name}`;
}

async function removeSchedule(item: Schedule) {
  await api.deleteSchedule(item.id);
  await loadAll();
  message.value = `已删除: ${item.name}`;
}

onMounted(loadAll);
</script>

<template>
  <main class="page">
    <header class="hero">
      <h1>Twitter Auto Console</h1>
      <p>账号: @WanWeb3Dev | 目标: 涨粉 / 引流 / 曝光</p>
      <button class="refresh" :disabled="loading" @click="loadAll">{{ loading ? '加载中...' : '刷新数据' }}</button>
    </header>

    <p v-if="message" class="message">{{ message }}</p>

    <section class="card">
      <h2>全局设置</h2>
      <div class="grid">
        <label>时区 <input v-model="settings.timezone" /></label>
        <label>默认语言 <input v-model="settings.defaultLanguage" /></label>
        <label>风格 <input v-model="settings.defaultPostStyle" /></label>
        <label>目标受众 <input v-model="settings.targetAudience" /></label>
        <label>规避话题 <input v-model="settings.avoidTopics" /></label>
        <label class="inline"><input type="checkbox" v-model="settings.enabled" /> 启用自动发帖</label>
      </div>
      <button @click="saveSettings">保存设置</button>
    </section>

    <section class="card">
      <h2>创建定时任务</h2>
      <div class="grid">
        <label>任务名 <input v-model="newSchedule.name" placeholder="例如：午间观点帖" /></label>
        <label>每日时间 <input type="time" v-model="newSchedule.dailyTime" /></label>
        <label>主题 <input v-model="newSchedule.topic" placeholder="例如：AI x Web3 增长" /></label>
        <label>提示词补充 <input v-model="newSchedule.promptHint" placeholder="例如：带一个实战案例" /></label>
        <label>最大字数 <input type="number" min="50" max="280" v-model.number="newSchedule.maxLength" /></label>
        <label class="inline"><input type="checkbox" v-model="newSchedule.includeHashtags" /> 包含 hashtags</label>
      </div>
      <button @click="createSchedule">新增任务</button>
    </section>

    <section class="card">
      <h2>任务列表</h2>
      <table>
        <thead>
          <tr>
            <th>名称</th>
            <th>时间</th>
            <th>主题</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in schedules" :key="item.id">
            <td>{{ item.name }}</td>
            <td>{{ item.dailyTime }}</td>
            <td>{{ item.topic }}</td>
            <td>{{ item.active ? '启用' : '暂停' }}</td>
            <td class="actions">
              <button @click="toggleSchedule(item)">{{ item.active ? '暂停' : '启用' }}</button>
              <button @click="runNow(item)">立即执行</button>
              <button class="danger" @click="removeSchedule(item)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="card">
      <h2>最近日志</h2>
      <table>
        <thead>
          <tr>
            <th>时间</th>
            <th>任务</th>
            <th>状态</th>
            <th>内容/错误</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="log in logs" :key="log.id">
            <td>{{ log.createdAt }}</td>
            <td>{{ log.scheduleId }}</td>
            <td>{{ log.status }}</td>
            <td>{{ log.status === 'posted' ? log.content : log.error }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
