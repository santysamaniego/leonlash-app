import * as React from "react"

interface RadioGroupProps {
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
}

const RadioGroup = ({ value, onValueChange, children }: RadioGroupProps) => {
  return (
    <div className="grid gap-2">
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<RadioGroupItemProps>, {
            checked: value === (child.props as RadioGroupItemProps).value,
            onChange: () => onValueChange?.((child.props as RadioGroupItemProps).value)
          })
        }
        return child
      })}
    </div>
  )
}

interface RadioGroupItemProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string
  id: string
}

const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ className = '', ...props }, ref) => {
    return (
      <input
        type="radio"
        className={`h-4 w-4 rounded-full border border-gray-300 text-black focus:ring-2 focus:ring-black ${className}`}
        ref={ref}
        {...props}
      />
    )
  }
)
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }