const measurementId = 'G-94V3C8Q3ZE'

type AnalyticsEvent =
  | ['chat_opened']
  | ['chat_message_submitted']
  | ['contribution_submitted', { contribution_type: string }]

type GoogleTag = (...command: unknown[]) => void
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: GoogleTag }

let tag: GoogleTag | undefined
let previousPage: string | undefined

function getTag(): GoogleTag | undefined {
  if (!import.meta.env.PROD) return
  if (tag) return tag

  const browser = window as AnalyticsWindow
  const queue = browser.dataLayer ??= []
  // The Google tag expects an arguments object for each queued command.
  tag = browser.gtag ??= function () { queue.push(arguments) }
  tag('js', new Date())
  tag('config', measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  document.head.append(script)
  return tag
}

function cleanReferrer() {
  if (!document.referrer) return ''
  const { origin, pathname } = new URL(document.referrer)
  return origin + pathname
}

export function trackPageView(path: string, title: string) {
  const send = getTag()
  if (!send) return

  const location = window.location.origin + path
  if (location === previousPage) return
  const page = {
    page_title: title,
    page_location: location,
    page_referrer: previousPage ?? cleanReferrer(),
  }
  previousPage = location
  send('set', page)
  send('event', 'page_view', page)
}

export function trackEvent(...[name, parameters]: AnalyticsEvent) {
  getTag()?.('event', name, parameters ?? {})
}
