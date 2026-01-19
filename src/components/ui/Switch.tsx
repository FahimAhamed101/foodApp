
interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    label?: string;
    size?: 'sm' | 'md' | 'lg';
}

export function Switch({ checked, onChange, disabled = false, label, size = 'md' }: SwitchProps) {
    const sizes = {
        sm: { track: 'w-8 h-4', thumb: 'h-3 w-3', translate: 'translate-x-4' },
        md: { track: 'w-11 h-6', thumb: 'h-5 w-5', translate: 'translate-x-5' },
        lg: { track: 'w-14 h-8', thumb: 'h-7 w-7', translate: 'translate-x-6' }
    };

    const currentSize = sizes[size];

    return (
        <label className={`flex items-center gap-3 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
            <div className="relative">
                <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={(e) => !disabled && onChange(e.target.checked)}
                    disabled={disabled}
                />
                <div className={`
          ${currentSize.track} 
          rounded-full transition-colors duration-200 ease-in-out
          ${checked ? 'bg-primary' : 'bg-gray-200'}
        `}>
                    <div className={`
            ${currentSize.thumb}
            absolute left-0.5 top-0.5
            bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out
            ${checked ? currentSize.translate : 'translate-x-0'}
          `} />
                </div>
            </div>
            {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
        </label>
    );
}
