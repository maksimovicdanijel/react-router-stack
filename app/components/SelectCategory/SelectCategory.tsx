import { type Category } from '@prisma/client'
import { type ComponentProps } from 'react'
import { Button } from '~/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'

export const SelectCategory: React.FC<
  ComponentProps<typeof Select> & {
    categories: Category[]
    placeholder?: string
  }
> = ({ categories, name, defaultValue, placeholder, ...props }) => {
  return (
    <Select {...props} name={name} defaultValue={defaultValue || ''}>
      <Button
        asChild
        variant="outline"
        className="justify-between text-left font-normal"
      >
        <SelectTrigger>
          <SelectValue placeholder={placeholder ?? 'Choose a category'} />
        </SelectTrigger>
      </Button>
      <SelectContent>
        {categories.map((category) => (
          <SelectItem key={category.id} value={category.id}>
            {category.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
