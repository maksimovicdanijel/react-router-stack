import { useForm, useInputControl } from '@conform-to/react'
import { parseWithZod } from '@conform-to/zod'
import { type Category, type Expense } from '@prisma/client'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Form, useNavigation } from 'react-router'
import { AddCategoryModal } from '../AddCategoryModal/AddCategoryModal'
import { Button } from '../ui/button'
import { DatePicker } from '../ui/date-picker'
import { FieldError } from '../ui/field-error'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { LoadingButton } from '~/components/ui/loading-button'
import { type ExpenseSchema, expenseSchema } from '~/schemas/expense'

type Props = {
  expense?: Omit<Expense, 'createdAt' | 'updatedAt'>
  categories: Pick<Category, 'id' | 'name'>[]
}

export const ExpenseForm: React.FC<Props> = ({ expense, categories }) => {
  const { state } = useNavigation()
  const { t } = useTranslation('components')

  const [form, fields] = useForm<ExpenseSchema>({
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: expenseSchema }),
    defaultValue: {
      name: expense?.name,
      amount: expense?.amount.toString(),
      category: expense?.categoryId,
      date: expense?.date.toISOString(),
    },
    shouldValidate: 'onBlur',
    shouldRevalidate: 'onInput',
  })

  const loading = state === 'loading' || state === 'submitting'

  const dateControl = useInputControl({
    ...fields.date,
    formId: form.id,
  })

  return (
    <Form
      method="post"
      id={form.id}
      onSubmit={form.onSubmit}
      noValidate
      className="mt-8 space-y-5"
    >
      <div className="space-y-5">
        <div className="">
          <Label htmlFor="name">{t('expense-form.name-label')}</Label>
          <Input
            type="text"
            id="name"
            name={fields.name.name}
            key={fields.name.key}
            defaultValue={fields.name.initialValue}
            placeholder="What did you spend money on?"
            className={fields.name.errors ? 'border-error' : ''}
          />
          {fields.name.errors && <FieldError>{fields.name.errors}</FieldError>}
        </div>

        <div className="">
          <Label htmlFor="amount">{t('expense-form.amount-label')}</Label>
          <Input
            id="amount"
            name={fields.amount.name}
            key={fields.amount.key}
            defaultValue={fields.amount.initialValue}
            placeholder={t('expense-form.amount-placeholder')}
            className={fields.amount.errors ? 'border-error' : ''}
          />
          {fields.amount.errors && (
            <FieldError>{fields.amount.errors}</FieldError>
          )}
        </div>

        <div className="">
          <Label htmlFor="category">{t('expense-form.category-label')}</Label>
          <Select
            name={fields.category.name}
            key={fields.category.key}
            defaultValue={fields.category.initialValue}
          >
            <SelectTrigger
              className={fields.category.errors ? 'border-error' : ''}
            >
              <SelectValue
                placeholder={t('expense-form.category-placeholder')}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <AddCategoryModal>
                  <Button variant="ghost" size="sm" className="w-full">
                    <Plus className="mr-2 h-3 w-3" />
                    {t('expense-form.add-category-button')}
                  </Button>
                </AddCategoryModal>
                {categories.length ? (
                  <>
                    <SelectLabel>
                      {t('expense-form.category-select-label')}
                    </SelectLabel>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </>
                ) : (
                  <SelectGroup>
                    <AddCategoryModal>
                      <Button variant="ghost" size="sm">
                        <Plus className="mr-2 h-3 w-3" />
                        {t('expense-form.empty-categories-button')}
                      </Button>
                    </AddCategoryModal>
                  </SelectGroup>
                )}
              </SelectGroup>
            </SelectContent>
          </Select>
          {fields.category.errors && (
            <FieldError>{fields.category.errors}</FieldError>
          )}
        </div>

        <div className="">
          <Label htmlFor="date">{t('expense-form.date-label')}</Label>
          <DatePicker
            name={fields.date.name}
            key={fields.date.key}
            onChange={(date) => dateControl.change(date?.toISOString())}
            className={fields.date.errors ? 'border-error' : ''}
            initialDate={expense?.date ?? undefined}
          />
          {fields.date.errors && <FieldError>{fields.date.errors}</FieldError>}
        </div>
      </div>
      <div className="flex justify-end">
        <LoadingButton type="submit" loading={loading}>
          {expense
            ? t('expense-form.edit-expense-button')
            : t('expense-form.add-expense-button')}
        </LoadingButton>
      </div>
    </Form>
  )
}
