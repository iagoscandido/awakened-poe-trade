import { createApp, watch } from 'vue'
import App from './web/App.vue'
import * as I18n from './web/i18n'
import * as Data from './assets/data'
import { initConfig, AppConfig } from './web/Config'
import { Host } from './web/background/IPC'

;(async function () {
  await initConfig()
  const i18nPlugin = await I18n.init(AppConfig().language)
  await Data.init(AppConfig().language, AppConfig().game)
  await Host.init()
  Host.log('info', `[App] Renderer ready ${JSON.stringify({
    game: AppConfig().game,
    language: AppConfig().language
  })}`)

  watch(
    () => [AppConfig().language, AppConfig().game] as const,
    async ([language, game], [previousLanguage]) => {
      Host.log('info', `[App] Loading game/language change ${JSON.stringify({ game, language })}`)
      try {
        await Data.loadForLang(language, game)
        if (language !== previousLanguage) {
          await I18n.loadLang(language)
        }
        Host.log('info', `[App] Game/language change ready ${JSON.stringify({ game, language })}`)
      } catch (error) {
        Host.log('error', `[App] Could not apply game or language change ${JSON.stringify({
          game,
          language,
          error: error instanceof Error ? { name: error.name, message: error.message } : String(error)
        })}`)
      }
    }
  )

  createApp(App)
    .use(i18nPlugin)
    .mount('#app')
})()
