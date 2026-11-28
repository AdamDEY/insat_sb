import {
  cn,
  Description,
  FieldError,
  Input,
  Label,
  TextArea,
  TextField,
  type InputProps,
} from 'heroui-native';

type FormFieldProps = InputProps & {
  label: string;
  helper?: string;
  error?: string;
  /** Applies to the wrapper, e.g. `flex-1` for side-by-side fields. */
  containerClassName?: string;
};

/** Labelled text input (or text area when `multiline`) with optional helper and error text. */
export function FormField({
  label,
  helper,
  error,
  multiline = false,
  className,
  containerClassName,
  ...props
}: FormFieldProps) {
  const Control = multiline ? TextArea : Input;

  return (
    <TextField isInvalid={Boolean(error)} className={cn('gap-1.5', containerClassName)}>
      <Label>
        <Label.Text className="font-ui text-label font-semibold text-ink-secondary">
          {label}
        </Label.Text>
      </Label>
      <Control
        accessibilityLabel={label}
        className={cn(
          // A line height pushes single-line text off centre on iOS, so only the area has one.
          'font-ui font-normal',
          multiline ? 'h-22 py-2.5 text-body' : 'h-input text-[15px]',
          className,
        )}
        {...props}
      />
      {error ? <FieldError>{error}</FieldError> : null}
      {helper && !error ? (
        <Description className="font-ui text-small text-muted">{helper}</Description>
      ) : null}
    </TextField>
  );
}
