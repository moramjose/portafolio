import AnimateIn from './AnimateIn'
import { useLang } from '../i18n/LanguageContext'

const tags = ['Docker', 'Portainer', 'Ubuntu Server', 'Nginx', 'Cloudflare', 'WireGuard', 'MySQL', 'SQL Server']
const postUrl = 'https://www.linkedin.com/posts/devmoramjose_me-alegra-compartir-que-he-trabajado-en-este-activity-7398036256879767552-dJNs'

export default function Projects() {
  const { t } = useLang()
  const { title, description, link } = t.projects.homelab

  return (
    <section id="proyectos" className="py-16 sm:py-24 px-4 sm:px-6 bg-bg-card/30">
      <div className="max-w-5xl mx-auto">
        <AnimateIn>
          <div className="flex items-center gap-3 mb-10 sm:mb-12">
            <span className="text-primary font-mono text-sm">{t.projects.sectionNumber}</span>
            <h2 className="text-2xl sm:text-3xl font-bold">{t.projects.title}</h2>
            <div className="flex-1 h-px bg-border ml-4"></div>
          </div>
        </AnimateIn>

        <AnimateIn delay={0.1}>
          <div className="bg-bg-card border border-border rounded-lg p-5 sm:p-6 hover:border-primary/30 transition-colors">
            <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
            <p className="text-text-secondary text-sm leading-relaxed mb-4">{description}</p>
            <div className="flex flex-wrap gap-2 mb-5">
              {tags.map((tag) => (
                <span key={tag} className="text-xs font-mono px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {tag}
                </span>
              ))}
            </div>
            <a
              href={postUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="project-homelab"
              className="text-primary hover:text-primary/80 font-mono text-xs sm:text-sm transition-colors"
            >
              {link} →
            </a>
          </div>
        </AnimateIn>
      </div>
    </section>
  )
}
