import { Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useI18n } from '@/hooks/useI18n'
import type { Skill } from '@/types/domain'

export interface DeleteSkillModalProps {
  readonly skill: Skill | null
  readonly onCancel: () => void
  readonly onConfirm: () => void
}

export function DeleteSkillModal({ skill, onCancel, onConfirm }: DeleteSkillModalProps) {
  const { t, locale } = useI18n()

  if (!skill) return null

  return (
    <Modal
      open
      size="sm"
      onClose={onCancel}
      title={t('overview.delete.title')}
      closeLabel={t('common.close')}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            {t('overview.delete.cancel')}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            <Trash2 className="size-4" aria-hidden="true" />
            {t('overview.delete.confirm')}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm leading-relaxed text-foreground">
          {t('overview.delete.body', { name: skill.name[locale] })}
        </p>
        <Badge tone="warning" withDot>
          {t('common.demo')}
        </Badge>
      </div>
    </Modal>
  )
}
