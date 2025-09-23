import zod from 'zod'

export const expenseSchema = zod.object({
  name: zod
    .string({ message: 'Name is a required field' })
    .min(2, 'Name must have at least 2 letters'),
  date: zod
    .string({ message: 'Please pick a date' })
    .refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid date format',
    }),
  amount: zod
    .string({ message: 'Amount is a required field' })
    .regex(/^\d+(\.\d+)?$/, 'Amount should be a valid positive number')
    .refine((val) => parseFloat(val) > 0, 'Amount should be a positive number'),
  category: zod.string({ message: 'Please pick a category' }),
})

export type ExpenseSchema = zod.infer<typeof expenseSchema>
