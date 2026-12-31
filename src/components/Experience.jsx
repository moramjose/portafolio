import AnimateIn from './AnimateIn'
import { useLang } from '../i18n/LanguageContext'
import works from '../works'

const experienceTags = [
  ['Next.js', 'TypeScript', 'Supabase', 'Gemini', 'Microsoft 365'],
  ['Next.js', 'Supabase', 'Webflow', 'Shopify', 'Astro', 'n8n'],
  ['SAP HANA', 'Power BI', 'DAX', 'Power Query (M)', 'Power Automate'],
  ['React Native', 'Expo', 'Ionic', 'NMI'],
  ['Laravel', 'WordPress', 'Moodle', 'MySQL'],
  ['Angular', 'Laravel', 'MS Graph API', 'Power BI'],
  ['Laravel', 'Ionic', 'Angular', 'AWS'],
  ['Ionic', 'Angular', 'Capacitor', 'MySQL'],
  ['Ionic', 'IoT', 'SCSS'],
  ['Ionic', 'Angular'],
]

export default function Experience() {
  const { t } = useLang()

  return (
    <section id="experiencia" className="py-16 sm:py-24 px-4 sm:px-6 bg-bg-card/30">
      <div className="max-w-5xl mx-auto">
        <AnimateIn>
          <div className="flex items-center gap-3 mb-10 sm:mb-12">
            <span className="text-primary font-mono text-sm">{t.experience.sectionNumber}</span>
            <h2 className="text-2xl sm:text-3xl font-bold">{t.experience.title}</h2>
            <div className="flex-1 h-px bg-border ml-4"></div>
          </div>
        </AnimateIn>

        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-px bg-border"></div>

          <div className="space-y-8">
            {t.experience.items.map((exp, i) => (
              <AnimateIn key={i} delay={i * 0.08}>
                <div className="relative pl-8">
                  <div className="absolute left-0 top-6 w-3 h-3 -translate-x-1.5 rounded-full bg-primary border-2 border-bg-dark"></div>

                  <div className="bg-bg-card border border-border rounded-lg p-4 sm:p-6 hover:border-primary/30 transition-colors">
                    <h3 className="text-lg font-semibold text-text-primary">{exp.role}</h3>
                    <p className="text-primary font-medium text-sm">
                      {works[exp.company]?.site
                        ? <a href={works[exp.company].site} target="_blank" rel="noopener noreferrer" className="hover:underline">{exp.company}</a>
                        : exp.company}
                    </p>
                    {exp.location && <p className="text-text-muted text-xs mb-3">{exp.location}</p>}
                    <ul className="list-disc pl-4 space-y-1.5 text-text-secondary text-sm leading-relaxed mb-4 marker:text-primary">
                      {exp.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                    <div className="flex flex-wrap items-center gap-2">
                      {experienceTags[i].map((tag) => (
                        <span key={tag} className="text-xs font-mono px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                    {works[exp.company]?.links && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 pt-3 border-t border-border text-sm">
                        <span className="text-text-muted text-xs font-mono">{t.experience.works}</span>
                        {works[exp.company].links.map(([label, url]) => (
                          <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="py-1 text-text-secondary hover:text-primary hover:underline transition-colors">
                            {label} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </AnimateIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
