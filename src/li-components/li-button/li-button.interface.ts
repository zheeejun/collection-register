export interface LiButtonProps {
  variant?: 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'help' | 'danger' | 'contrast' | 'quiet' | 'plain'
  appearance?: 'filled' | 'text' | 'outlined' | 'link'
  size?: 'sm' | 'md' | 'lg'
  rounded?: boolean
  raised?: boolean
  iconOnly?: boolean
  /** Indicates the second click will confirm a destructive action. */
  armed?: boolean
}
