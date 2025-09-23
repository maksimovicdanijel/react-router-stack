import { type PropsWithChildren, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useFetcher } from 'react-router'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'

export const AddCategoryModal: React.FC<PropsWithChildren> = ({ children }) => {
  const fetcher = useFetcher()
  const { t } = useTranslation('components')

  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (fetcher.data?.ok) {
      setOpen(false)
    }
  }, [fetcher.data])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>{children ?? 'Open'}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('add-category-modal.title')}</DialogTitle>
          <DialogDescription>
            {t('add-category-modal.description')}
          </DialogDescription>

          <fetcher.Form
            method="post"
            action="/category/new"
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="name">{t('add-category-modal.name-label')}</Label>
              <Input
                type="text"
                id="name"
                name="name"
                placeholder={t('add-category-modal.name-placeholder')}
              />
            </div>

            <div className="flex justify-between">
              <DialogClose asChild>
                <Button variant="secondary">
                  {t('add-category-modal.cancel-button')}
                </Button>
              </DialogClose>
              <Button type="submit">
                {t('add-category-modal.add-button')}
              </Button>
            </div>
          </fetcher.Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
