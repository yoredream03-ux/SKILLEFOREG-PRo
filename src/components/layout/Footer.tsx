import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { useI18n } from '@/hooks/useI18n'
import { footerGroups } from '@/lib/content'
import { appEnv } from '@/lib/env'
import { externalLinkProps } from '@/lib/utils'

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border-subtle bg-surface">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-lg font-extrabold tracking-tight">{appEnv.name}</p>
          <p className="mt-2 max-w-sm text-sm text-muted">{t('footer.tagline')}</p>
          <p className="mt-4 text-xs text-muted">{t('footer.builtWith')}</p>
        </div>

        {footerGroups.map((group) => (
          <nav key={group.titleKey} aria-label={t(group.titleKey)}>
            <h2 className="text-sm font-bold text-foreground">{t(group.titleKey)}</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {group.links.map((link) => (
                <li key={`${group.titleKey}-${link.href}`}>
                  {link.external ? (
                    <a
                      href={link.href}
                      {...externalLinkProps}
                      className="text-sm text-muted transition-colors hover:text-foreground"
                    >
                      {t(link.labelKey)}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-sm text-muted transition-colors hover:text-foreground"
                    >
                      {t(link.labelKey)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <Container className="border-t border-border-subtle py-6">
        <p className="text-xs text-muted">
          © {year} {appEnv.name}. {t('footer.rights')}
        </p>
      </Container>
    </footer>
  )
}
