import { createApp, watch } from 'vue'
import App from './web/App.vue'
import * as I18n from './web/i18n'
import * as Data from './assets/data'
import { initConfig, AppConfig } from './web/Config'
import { Host } from './web/background/IPC'
import { useLeagues } from './web/background/Leagues'

;(async function () {
  await initConfig()
  const [i18nPlugin] = await Promise.all([
    I18n.init(AppConfig().language),
    Data.init(AppConfig().language, AppConfig().game),
    Host.init()
  ])

  watch(() => AppConfig().language, async () => {
    await Data.loadForLang(AppConfig().language, AppConfig().game)
    await I18n.loadLang(AppConfig().language)
  })

  watch(() => AppConfig().game, async () => {
    await Data.loadForLang(AppConfig().language, AppConfig().game)
    await useLeagues().load()
  })

  createApp(App)
    .use(i18nPlugin)
    .mount('#app')
})()
