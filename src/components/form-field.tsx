import {
  cn,
  Description,
  FieldError,
  Input,
  InputGroup,
  Label,
  TextArea,
  TextField,
  type InputProps,
} from 'heroui-native';
import type { LucideIcon } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

const ICON_SIZE = 18;

type FormFieldProps = InputProps & {
  label: string;
  helper?: string;
  /** Explanation between the label and the input. */
  hint?: string;
  error?: string;
  /** Leading icon, for single-line fields. */
  icon?: LucideIcon;
  /** Applies to the wrapper, e.g. `flex-1` for side-by-side fields. */
  containerClassName?: string;
};

/** Labelled text input (or text area when `multiline`) with optional icon, hint, helper and error. */
export function FormField({
  label,
  helper,
  hint,
  error,
  icon: Icon,
  multiline = false,
  className,
  containerClassName,
  ...props
}: FormFieldProps) {
  const Control = multiline ? TextArea : Icon ? InputGroup.Input : Input;
  const iconColor = useCSSVariable('--color-muted') as string;
  const control = (
    <Control
      accessibilityLabel={label}
      accessibilityHint={hint}
      className={cn(
        // A line height pushes single-line text off centre on iOS, so only the area has one.
        'font-ui font-normal',
        multiline ? 'h-22 py-2.5 text-body' : 'h-input text-[15px]',
        className,
      )}
      {...props}
    />
  );

  return (
    <TextField isInvalid={Boolean(error)} className={cn('gap-1.5', containerClassName)}>
      <Label>
        <Label.Text className="font-ui text-label font-semibold text-ink-secondary">
          {label}
        </Label.Text>
      </Label>
      {hint ? (
        <Description className="font-ui text-small text-muted">{hint}</Description>
      ) : null}
      {Icon ? (
        <InputGroup>
          <InputGroup.Prefix isDecorative>
            <Icon size={ICON_SIZE} color={iconColor} />
          </InputGroup.Prefix>
          {control}
        </InputGroup>
      ) : (
        control
      )}
      {error ? <FieldError>{error}</FieldError> : null}
      {helper && !error ? (
        <Description className="font-ui text-small text-muted">{helper}</Description>
      ) : null}
    </TextField>
  );
}
