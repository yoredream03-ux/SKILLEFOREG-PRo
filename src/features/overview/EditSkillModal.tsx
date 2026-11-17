import { useEffect, useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useI18n } from '@/hooks/useI18n'
import { categoryMeta, categoryOrder, levelKeys } from '@/lib/taxonomy'
import type { CategoryId, Skill, SkillLevel } from '@/types/domain'
import type { SkillPatch } from '@/store/appData'

export interface EditSkillModalProps {
  readonly skill: Skill | null
  readonly onClose: () => void
  readonly onSave: (patch: SkillPatch) => void
}

interface FormErrors {
  name?: string
  tagline?: string
  description?: string
}

export function EditSkillModal({ skill, onClose, onSave }: EditSkillModalProps) {
  const { t, locale } = useI18n()
  const formId = useId()
  const [name, setName] = useState('')
  const [tagline, setTagline] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<CategoryId>('prompt')
  const [level, setLevel] = useState<SkillLevel>('beginner')
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    if (!skill) return
    setName(skill.name[locale])
    setTagline(skill.tagline[locale])
    setDescription(skill.description[locale])
    setCategory(skill.category)
    setLevel(skill.level)
    setErrors({})
  }, [skill, locale])

  if (!skill) return null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!skill) return

    const nextErrors: FormErrors = {}
    if (name.trim().length < 3) nextErrors.name = t('overview.edit.nameError')
    if (tagline.trim().length < 10) nextErrors.tagline = t('overview.edit.taglineError')
    if (description.trim().length < 20) nextErrors.description = t('overview.edit.summaryError')
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave({
      name: { [locale]: name.trim() },
      tagline: { [locale]: tagline.trim() },
      description: { [locale]: description.trim() },
      category,
      level,
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t('overview.edit.title')}
      description={t('overview.edit.description')}
      closeLabel={t('common.close')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t('overview.edit.cancel')}
          </Button>
          <Button type="submit" form={formId}>
            {t('overview.edit.save')}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          label={t('overview.edit.name')}
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
          maxLength={80}
        />
        <Input
          label={t('overview.edit.tagline')}
          value={tagline}
          onChange={(event) => setTagline(event.target.value)}
          error={errors.tagline}
          maxLength={160}
        />
        <Textarea
          label={t('overview.edit.summary')}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          error={errors.description}
          maxLength={800}
          rows={4}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label={t('overview.edit.category')}
            value={category}
            onChange={(event) => setCategory(event.target.value as CategoryId)}
            options={categoryOrder.map((id) => ({ value: id, label: t(categoryMeta[id].labelKey) }))}
          />
          <Select
            label={t('overview.edit.level')}
            value={level}
            onChange={(event) => setLevel(event.target.value as SkillLevel)}
            options={(Object.keys(levelKeys) as SkillLevel[]).map((id) => ({
              value: id,
              label: t(levelKeys[id]),
            }))}
          />
        </div>
      </form>
    </Modal>
  )
}
