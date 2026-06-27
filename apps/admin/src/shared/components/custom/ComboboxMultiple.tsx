import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/shared/components/ui/combobox'

export type ComboboxMultipleOption = {
  label: string
  value: string
}

type ComboboxMultipleProps = {
  emptyText?: string
  onChange: (value: string[]) => void
  options: ComboboxMultipleOption[]
  placeholder?: string
  value: string[]
}

export function ComboboxMultiple({
  emptyText = 'No items found.',
  onChange,
  options,
  placeholder = 'Select items',
  value,
}: ComboboxMultipleProps) {
  const anchor = useComboboxAnchor()
  const selectedOptions = options.filter((option) => value.includes(option.value))

  return (
    <Combobox
      autoHighlight
      itemToStringValue={(option: ComboboxMultipleOption) => option.label}
      items={options}
      multiple
      onValueChange={(nextOptions: ComboboxMultipleOption[]) => {
        onChange(nextOptions.map((option) => option.value))
      }}
      value={selectedOptions}
    >
      <ComboboxChips ref={anchor} className="w-full">
        <ComboboxValue>
          {(selectedItems: ComboboxMultipleOption[]) => (
            <>
              {selectedItems.map((option) => (
                <ComboboxChip key={option.value}>{option.label}</ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder={selectedItems.length ? '' : placeholder} />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(option: ComboboxMultipleOption) => (
            <ComboboxItem key={option.value} value={option}>
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
