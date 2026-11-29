import { SearchField } from 'heroui-native';

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  accessibilityLabel: string;
};

/** Search input with a leading icon and a clear button. */
export function SearchBar({ value, onChange, placeholder, accessibilityLabel }: SearchBarProps) {
  return (
    <SearchField value={value} onChange={onChange}>
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input
          accessibilityLabel={accessibilityLabel}
          placeholder={placeholder}
          returnKeyType="search"
          className="h-input rounded-button border-border font-ui text-[14px]"
        />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>
  );
}
